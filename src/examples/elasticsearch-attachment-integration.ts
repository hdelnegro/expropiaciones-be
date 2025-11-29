/**
 * Ejemplo de integración del procesamiento de documentos con Elasticsearch Attachment Processor
 * 
 * Este archivo muestra cómo integrar la funcionalidad de uploadDocumentToAttachmentProcess
 * con el sistema existente de carga de documentos.
 */

import { uploadDocumentToAttachmentProcess, searchProcessedDocuments, getAttachmentProcessStats } from '../http/routes/documentos/elasticsearch';
import { prisma } from '@/lib/prisma';
import { minioClient, BUCKET_NAME } from '@/utils/minio-utils';

/**
 * Función mejorada para procesar archivos que incluye indexación en Elasticsearch
 * con attachment processing para extraer contenido de documentos
 */
export async function processFileWithElasticsearchAttachment(
  part: any,
  carpetaId: number,
  metadata: any[],
  reemplazarMode: boolean,
  fileIndex: number
): Promise<any> {
  const fileStartTime = Date.now();
  const fileName = part.filename;
  
  try {
    console.log(`🔄 [STREAM] Processing ${fileName} with Elasticsearch attachment processing...`);

    // Get file metadata by index
    const fileMetadata = metadata[fileIndex] || {};

    // Parallel database queries
    const [carpeta, existingDocument] = await Promise.all([
      (prisma as any).carpetas.findFirst({
        where: { id: carpetaId },
        include: { proyecto: { select: { id: true } } },
      }),
      reemplazarMode ? (prisma as any).documentos.findFirst({
        where: {
          nombre_archivo: fileName,
          carpeta_id: carpetaId,
          eliminado: false,
        },
      }) : null,
    ]);

    if (!carpeta) {
      throw new Error('Folder not found');
    }

    // Handle duplicate validation without consuming stream
    if (existingDocument && !reemplazarMode) {
      // Consume stream without processing
      for await (const chunk of part.file) {
        // Just consume the stream
      }
      throw new Error(`File '${fileName}' already exists. Use reemplazar=1 to replace it.`);
    }

    // Calculate version number in parallel
    let numeroVersion = 1;
    if (reemplazarMode && existingDocument) {
      const lastVersion = await (prisma as any).documento_versiones.findFirst({
        where: { documento_id: existingDocument.id },
        orderBy: { numero_version: 'desc' },
      });
      numeroVersion = lastVersion ? lastVersion.numero_version + 1 : 1;
    }

    // Process file stream and collect data
    const chunks: Buffer[] = [];
    let fileSize = 0;
    const hashIntegridad = createHash('sha256');

    // Collect file data for both MinIO and Elasticsearch
    for await (const chunk of part.file) {
      chunks.push(chunk);
      fileSize += chunk.length;
      hashIntegridad.update(chunk);
    }

    const fileBuffer = Buffer.concat(chunks);
    const hashIntegridadHex = hashIntegridad.digest('hex');

    // Generate S3 path
    const s3Path = `documentos/${carpeta.proyecto.id}/${carpetaId}/${fileName}`;

    // Upload to MinIO
    await minioClient.putObject(BUCKET_NAME, s3Path, fileBuffer, {
      'Content-Type': part.mimetype,
      'x-amz-meta-filename': fileName,
      'x-amz-meta-hash': hashIntegridadHex,
    });

    // Create or update document in database
    let documento;
    if (reemplazarMode && existingDocument) {
      // Update existing document and create new version
      const [updatedDoc] = await Promise.all([
        (prisma as any).documentos.update({
          where: { id: existingDocument.id },
          data: {
            extension: fileName?.split('.').pop() || null,
            tipo_mime: part.mimetype,
            descripcion: fileMetadata.descripcion || null,
            categoria: fileMetadata.categoria || null,
            fecha_ultima_actualizacion: new Date(),
            tipo_documento_id: parseInt(fileMetadata.tipo_documento_id),
          },
        }),
        // Deactivate previous versions
        (prisma as any).documento_versiones.updateMany({
          where: {
            documento_id: existingDocument.id,
            activa: true,
          },
          data: { activa: false },
        }),
      ]);
      documento = updatedDoc;
    } else {
      // Create new document
      documento = await (prisma as any).documentos.create({
        data: {
          nombre_archivo: fileName,
          extension: fileName?.split('.').pop() || null,
          tipo_mime: part.mimetype,
          tamano: fileSize,
          hash_integridad: hashIntegridadHex,
          descripcion: fileMetadata.descripcion || null,
          categoria: fileMetadata.categoria || null,
          fecha_creacion: new Date(),
          fecha_ultima_actualizacion: new Date(),
          eliminado: false,
          carpeta_id: carpetaId,
          proyecto_id: carpeta.proyecto.id,
          tipo_documento_id: parseInt(fileMetadata.tipo_documento_id),
        },
      });
    }

    // Create document version
    await (prisma as any).documento_versiones.create({
      data: {
        documento_id: documento.id,
        numero_version: numeroVersion,
        tamano: fileSize,
        hash_integridad: hashIntegridadHex,
        s3_path: s3Path,
        fecha_creacion: new Date(),
        activa: true,
      },
    });

    // 🆕 NUEVA FUNCIONALIDAD: Indexar en Elasticsearch con attachment processing
    try {
      console.log(`🔍 [ELASTICSEARCH] Indexing ${fileName} with attachment processing...`);
      
      const elasticsearchMetadata = {
        documento_id: documento.id,
        carpeta_id: carpetaId,
        proyecto_id: carpeta.proyecto.id,
        tipo_documento_id: parseInt(fileMetadata.tipo_documento_id),
        descripcion: fileMetadata.descripcion || null,
        categoria: fileMetadata.categoria || null,
        fecha_creacion: new Date().toISOString(),
        fecha_ultima_actualizacion: new Date().toISOString(),
      };

      const elasticsearchResponse = await uploadDocumentToAttachmentProcess(
        fileBuffer,
        fileName,
        part.mimetype,
        elasticsearchMetadata
      );

      console.log(`✅ [ELASTICSEARCH] Document indexed successfully: ${elasticsearchResponse._id}`);
      
      // Opcional: Guardar el ID de Elasticsearch en la base de datos para referencia
      await (prisma as any).documentos.update({
        where: { id: documento.id },
        data: {
          elasticsearch_id: elasticsearchResponse._id,
        },
      });

    } catch (elasticsearchError) {
      // No fallar el proceso completo si Elasticsearch falla
      console.error(`⚠️ [ELASTICSEARCH] Warning: Failed to index document in Elasticsearch:`, elasticsearchError);
      console.log(`📝 [INFO] Document uploaded to MinIO successfully, but Elasticsearch indexing failed`);
    }

    const processingTime = Date.now() - fileStartTime;
    console.log(`✅ [SUCCESS] File processed in ${processingTime}ms: ${fileName}`);

    return {
      id: documento.id,
      nombre_archivo: fileName,
      tamano: fileSize,
      hash_integridad: hashIntegridadHex,
      s3_path: s3Path,
      numero_version: numeroVersion,
      processing_time_ms: processingTime,
    };

  } catch (error) {
    console.error(`❌ [ERROR] Failed to process file ${fileName}:`, error);
    throw error;
  }
}

/**
 * Función para buscar documentos usando Elasticsearch con attachment processing
 */
export async function searchDocumentsWithAttachment(
  query: string,
  filters?: {
    carpeta_id?: number;
    proyecto_id?: number;
    tipo_documento_id?: number;
  }
) {
  try {
    console.log(`🔍 [SEARCH] Searching documents with query: "${query}"`);
    
    const searchResults = await searchProcessedDocuments(query, filters);
    
    console.log(`✅ [SEARCH] Found ${searchResults.hits.total.value} documents`);
    
    return {
      total: searchResults.hits.total.value,
      documents: searchResults.hits.hits.map((hit: any) => ({
        id: hit._id,
        score: hit._score,
        filename: hit._source.filename,
        content_type: hit._source.content_type,
        metadata: hit._source.metadata,
        attachment: hit._source.attachment,
        highlights: hit.highlight,
      })),
    };
    
  } catch (error) {
    console.error('❌ [SEARCH] Error searching documents:', error);
    throw error;
  }
}

/**
 * Función para obtener estadísticas del sistema de attachment processing
 */
export async function getAttachmentProcessingStats() {
  try {
    console.log(`📊 [STATS] Getting attachment processing statistics...`);
    
    const stats = await getAttachmentProcessStats();
    
    console.log(`✅ [STATS] Retrieved statistics successfully`);
    
    return {
      total_documents: stats.total_documents,
      index_size_bytes: stats.index_size,
      index_size_mb: Math.round(stats.index_size / 1024 / 1024 * 100) / 100,
      health: stats.health,
    };
    
  } catch (error) {
    console.error('❌ [STATS] Error getting statistics:', error);
    throw error;
  }
}

/**
 * Función para buscar documentos por contenido extraído
 * Útil para encontrar documentos que contengan texto específico
 */
export async function searchDocumentsByContent(
  contentQuery: string,
  options?: {
    carpeta_id?: number;
    proyecto_id?: number;
    tipo_documento_id?: number;
    limit?: number;
  }
) {
  try {
    console.log(`🔍 [CONTENT_SEARCH] Searching by content: "${contentQuery}"`);
    
    const searchResults = await searchProcessedDocuments(contentQuery, {
      carpeta_id: options?.carpeta_id,
      proyecto_id: options?.proyecto_id,
      tipo_documento_id: options?.tipo_documento_id,
    });
    
    // Limitar resultados si se especifica
    const documents = searchResults.hits.hits.slice(0, options?.limit || 10);
    
    console.log(`✅ [CONTENT_SEARCH] Found ${documents.length} relevant documents`);
    
    return {
      total: searchResults.hits.total.value,
      documents: documents.map((hit: any) => ({
        id: hit._id,
        score: hit._score,
        filename: hit._source.filename,
        content_type: hit._source.content_type,
        extracted_content: hit._source.attachment?.content || '',
        extracted_title: hit._source.attachment?.title || '',
        extracted_author: hit._source.attachment?.author || '',
        extracted_keywords: hit._source.attachment?.keywords || [],
        metadata: hit._source.metadata,
        highlights: hit.highlight,
      })),
    };
    
  } catch (error) {
    console.error('❌ [CONTENT_SEARCH] Error searching by content:', error);
    throw error;
  }
}

// Importar createHash para el ejemplo
import { createHash } from 'crypto';

