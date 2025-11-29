import { OllamaEmbeddings } from '@langchain/ollama';

export interface DocumentChunk {
  text: string;
  index: number;
  startPosition: number;
  endPosition: number;
}

export class EmbeddingService {
  private embeddingModel: OllamaEmbeddings;
  private readonly CHUNK_SIZE = 1000; // caracteres por chunk
  private readonly OVERLAP_SIZE = 200; // caracteres de overlap

  constructor() {
    // Initialize OllamaEmbeddings with the specified configuration
    this.embeddingModel = new OllamaEmbeddings({
      model: "znbang/bge:small-en-v1.5-q8_0",
      baseUrl: "http://100.24.10.118:11434", // Your IP and port
    });
  }

  /**
   * Generate embedding for a given text
   * @param text - The text to generate embedding for
   * @returns Promise<number[]> - The embedding vector
   */
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      console.log(`🔄 [EMBEDDING] Generating embedding for text: ${text.substring(0, 100)}...`);
      
      const embedding = await this.embeddingModel.embedQuery(text);
      
      console.log(`✅ [EMBEDDING] Generated embedding with ${embedding.length} dimensions`);
      return embedding;
    } catch (error) {
      console.error('❌ [EMBEDDING] Error generating embedding:', error);
      throw new Error(`Failed to generate embedding: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate embeddings for multiple texts
   * @param texts - Array of texts to generate embeddings for
   * @returns Promise<number[][]> - Array of embedding vectors
   */
  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      console.log(`🔄 [EMBEDDING] Generating embeddings for ${texts.length} texts...`);
      
      const embeddings = await this.embeddingModel.embedDocuments(texts);
      
      console.log(`✅ [EMBEDDING] Generated ${embeddings.length} embeddings`);
      return embeddings;
    } catch (error) {
      console.error('❌ [EMBEDDING] Error generating embeddings:', error);
      throw new Error(`Failed to generate embeddings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract text content from document metadata for embedding
   * @param document - Document object with metadata
   * @returns string - Combined text for embedding
   */
  extractTextForEmbedding(document: {
    nombre_archivo: string;
    descripcion?: string | null;
    categoria?: string | null;
    etiquetas?: string[];
    tipo_documento?: { nombre: string; descripcion?: string | null } | null;
  }): string {
    const parts: string[] = [];

    // Add filename
    parts.push(document.nombre_archivo);

    // Add description if available
    if (document.descripcion) {
      parts.push(document.descripcion);
    }

    // Add category if available
    if (document.categoria) {
      parts.push(document.categoria);
    }

    // Add tags if available
    if (document.etiquetas && document.etiquetas.length > 0) {
      parts.push(document.etiquetas.join(' '));
    }

    // Add document type information if available
    if (document.tipo_documento) {
      parts.push(document.tipo_documento.nombre);
      if (document.tipo_documento.descripcion) {
        parts.push(document.tipo_documento.descripcion);
      }
    }

    return parts.join(' ').trim();
  }

  /**
   * Split text into chunks with overlap for better semantic search
   * @param text - The text to split into chunks
   * @returns DocumentChunk[] - Array of text chunks with metadata
   */
  splitTextIntoChunks(text: string): DocumentChunk[] {
    if (!text || text.trim().length === 0) {
      return [];
    }

    const chunks: DocumentChunk[] = [];
    const textLength = text.length;
    let currentPosition = 0;
    let chunkIndex = 0;

    while (currentPosition < textLength) {
      const endPosition = Math.min(currentPosition + this.CHUNK_SIZE, textLength);
      
      // Try to break at word boundary if possible
      let actualEndPosition = endPosition;
      if (endPosition < textLength) {
        const lastSpaceIndex = text.lastIndexOf(' ', endPosition);
        if (lastSpaceIndex > currentPosition + this.CHUNK_SIZE * 0.7) {
          actualEndPosition = lastSpaceIndex;
        }
      }

      const chunkText = text.substring(currentPosition, actualEndPosition).trim();
      
      if (chunkText.length > 0) {
        chunks.push({
          text: chunkText,
          index: chunkIndex,
          startPosition: currentPosition,
          endPosition: actualEndPosition,
        });
        chunkIndex++;
      }

      // Move to next chunk with overlap, but ensure we make progress
      const nextStartPosition = actualEndPosition - this.OVERLAP_SIZE;
      currentPosition = Math.max(nextStartPosition, currentPosition + this.CHUNK_SIZE - this.OVERLAP_SIZE);
      
      // Prevent infinite loop - ensure we always move forward
      if (currentPosition >= actualEndPosition) {
        currentPosition = actualEndPosition;
      }
      
      // If we've reached the end, break
      if (currentPosition >= textLength) {
        break;
      }
    }

    console.log(`📄 [CHUNKING] Split text into ${chunks.length} chunks`);
    return chunks;
  }

  /**
   * Generate embeddings for document chunks and save to database
   * @param documentoId - ID of the document
   * @param text - The text to chunk and embed
   * @param metadata - Additional metadata for embedding context
   * @returns Promise<number> - Number of chunks created
   */
  async generateAndSaveChunkEmbeddings(
    documentoId: number, 
    text: string, 
    metadata?: {
      nombre_archivo?: string;
      descripcion?: string | null;
      categoria?: string | null;
      etiquetas?: string[];
      tipo_documento?: string | null;
    }
  ): Promise<number> {
    try {
      console.log(`🔄 [CHUNKS] Generating chunks for document ${documentoId}...`);
      
      // Combine text with metadata for better context
      const fullText = this.combineTextWithMetadata(text, metadata);
      
      // Split into chunks
      const chunks = this.splitTextIntoChunks(fullText);
      
      if (chunks.length === 0) {
        console.log(`⚠️ [CHUNKS] No chunks created for document ${documentoId}`);
        return 0;
      }

      // Generate embeddings for all chunks in parallel
      console.log(`🔄 [EMBEDDING] Generating embeddings for ${chunks.length} chunks...`);
      const chunkTexts = chunks.map(chunk => chunk.text);
      const embeddings = await this.generateEmbeddings(chunkTexts);

      // Save chunks to database
      try {
        const { prisma } = await import('../lib/prisma');
        
        const chunkData = chunks.map((chunk, index) => ({
          documento_id: documentoId,
          chunk_text: chunk.text,
          chunk_index: chunk.index,
          start_position: chunk.startPosition,
          end_position: chunk.endPosition,
          embedding: embeddings[index],
        }));

        // Use raw SQL query since Prisma client doesn't recognize the new table yet
        console.log(`⚠️ [CHUNKS] Using raw SQL query for documento_chunks table...`);
        
        // Insert chunks using raw SQL
        for (const chunk of chunkData) {
          await prisma.$executeRaw`
            INSERT INTO documento_chunks (documento_id, chunk_text, chunk_index, start_position, end_position, embedding, created_at, updated_at)
            VALUES (${chunk.documento_id}, ${chunk.chunk_text}, ${chunk.chunk_index}, ${chunk.start_position}, ${chunk.end_position}, ${chunk.embedding}, NOW(), NOW())
          `;
        }
      } catch (importError) {
        console.error(`❌ [CHUNKS] Failed to import Prisma client:`, importError);
        throw new Error('Database connection failed');
      }

      console.log(`✅ [CHUNKS] Created ${chunks.length} chunks with embeddings for document ${documentoId}`);
      return chunks.length;

    } catch (error) {
      console.error(`❌ [CHUNKS] Error generating chunks for document ${documentoId}:`, error);
      throw new Error(`Failed to generate chunks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Combine document text with metadata for better embedding context
   * @param text - Main document text
   * @param metadata - Document metadata
   * @returns string - Combined text
   */
  private combineTextWithMetadata(
    text: string, 
    metadata?: {
      nombre_archivo?: string;
      descripcion?: string | null;
      categoria?: string | null;
      etiquetas?: string[];
      tipo_documento?: string | null;
    }
  ): string {
    const parts: string[] = [];

    // Add metadata first for context
    if (metadata?.nombre_archivo) {
      parts.push(`Archivo: ${metadata.nombre_archivo}`);
    }
    
    if (metadata?.descripcion) {
      parts.push(`Descripción: ${metadata.descripcion}`);
    }
    
    if (metadata?.categoria) {
      parts.push(`Categoría: ${metadata.categoria}`);
    }
    
    if (metadata?.etiquetas && metadata.etiquetas.length > 0) {
      parts.push(`Etiquetas: ${metadata.etiquetas.join(', ')}`);
    }
    
    if (metadata?.tipo_documento) {
      parts.push(`Tipo: ${metadata.tipo_documento}`);
    }

    // Add main text
    if (text.trim()) {
      parts.push(text);
    }

    return parts.join('\n\n').trim();
  }

  /**
   * Test the embedding service connection
   * @returns Promise<boolean> - True if connection is successful
   */
  async testConnection(): Promise<boolean> {
    try {
      console.log('🔄 [EMBEDDING] Testing connection to Ollama...');
      const testEmbedding = await this.generateEmbedding("test connection");
      console.log('✅ [EMBEDDING] Connection test successful');
      return testEmbedding.length > 0;
    } catch (error) {
      console.error('❌ [EMBEDDING] Connection test failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const embeddingService = new EmbeddingService();

