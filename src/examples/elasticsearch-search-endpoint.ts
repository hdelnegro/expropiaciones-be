/**
 * Ejemplo de endpoint para búsqueda de documentos usando Elasticsearch Attachment Processing
 * 
 * Este archivo muestra cómo crear endpoints que utilicen la funcionalidad
 * de búsqueda de documentos con contenido extraído.
 */

import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { searchDocumentsWithAttachment, getAttachmentProcessingStats, searchDocumentsByContent } from './elasticsearch-attachment-integration';

/**
 * Registrar rutas de búsqueda con Elasticsearch
 */
export async function elasticsearchSearchRoutes(app: FastifyInstance) {
  
  // Endpoint para búsqueda general de documentos
  app
    .withTypeProvider<ZodTypeProvider>()
    .get('/search/documents', {
      schema: {
        querystring: z.object({
          q: z.string().min(1, 'Query string is required'),
          carpeta_id: z.string().optional().transform(val => val ? parseInt(val) : undefined),
          proyecto_id: z.string().optional().transform(val => val ? parseInt(val) : undefined),
          tipo_documento_id: z.string().optional().transform(val => val ? parseInt(val) : undefined),
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            total: z.number(),
            documents: z.array(z.object({
              id: z.string(),
              score: z.number(),
              filename: z.string(),
              content_type: z.string(),
              metadata: z.object({
                documento_id: z.number().optional(),
                carpeta_id: z.number().optional(),
                proyecto_id: z.number().optional(),
                tipo_documento_id: z.number().optional(),
                descripcion: z.string().optional(),
                categoria: z.string().optional(),
                fecha_creacion: z.string().optional(),
                fecha_ultima_actualizacion: z.string().optional(),
              }),
              highlights: z.record(z.array(z.string())).optional(),
            })),
          }),
        },
      },
    }, async (request, reply) => {
      try {
        const { q, carpeta_id, proyecto_id, tipo_documento_id } = request.query;
        
        const results = await searchDocumentsWithAttachment(q, {
          carpeta_id,
          proyecto_id,
          tipo_documento_id,
        });
        
        return {
          success: true,
          total: results.total,
          documents: results.documents,
        };
        
      } catch (error) {
        console.error('Error in document search:', error);
        return reply.status(500).send({
          success: false,
          error: 'Internal server error during search',
        });
      }
    });

  // Endpoint para búsqueda por contenido específico
  app
    .withTypeProvider<ZodTypeProvider>()
    .get('/search/documents/content', {
      schema: {
        querystring: z.object({
          content: z.string().min(1, 'Content query is required'),
          carpeta_id: z.string().optional().transform(val => val ? parseInt(val) : undefined),
          proyecto_id: z.string().optional().transform(val => val ? parseInt(val) : undefined),
          tipo_documento_id: z.string().optional().transform(val => val ? parseInt(val) : undefined),
          limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            total: z.number(),
            documents: z.array(z.object({
              id: z.string(),
              score: z.number(),
              filename: z.string(),
              content_type: z.string(),
              extracted_content: z.string(),
              extracted_title: z.string(),
              extracted_author: z.string(),
              extracted_keywords: z.array(z.string()),
              metadata: z.object({
                documento_id: z.number().optional(),
                carpeta_id: z.number().optional(),
                proyecto_id: z.number().optional(),
                tipo_documento_id: z.number().optional(),
                descripcion: z.string().optional(),
                categoria: z.string().optional(),
                fecha_creacion: z.string().optional(),
                fecha_ultima_actualizacion: z.string().optional(),
              }),
              highlights: z.record(z.array(z.string())).optional(),
            })),
          }),
        },
      },
    }, async (request, reply) => {
      try {
        const { content, carpeta_id, proyecto_id, tipo_documento_id, limit } = request.query;
        
        const results = await searchDocumentsByContent(content, {
          carpeta_id,
          proyecto_id,
          tipo_documento_id,
          limit,
        });
        
        return {
          success: true,
          total: results.total,
          documents: results.documents,
        };
        
      } catch (error) {
        console.error('Error in content search:', error);
        return reply.status(500).send({
          success: false,
          error: 'Internal server error during content search',
        });
      }
    });

  // Endpoint para obtener estadísticas del sistema de attachment processing
  app
    .withTypeProvider<ZodTypeProvider>()
    .get('/search/stats', {
      schema: {
        response: {
          200: z.object({
            success: z.boolean(),
            stats: z.object({
              total_documents: z.number(),
              index_size_bytes: z.number(),
              index_size_mb: z.number(),
              health: z.object({
                status: z.string(),
                number_of_nodes: z.number(),
                number_of_data_nodes: z.number(),
                active_primary_shards: z.number(),
                active_shards: z.number(),
                relocating_shards: z.number(),
                initializing_shards: z.number(),
                unassigned_shards: z.number(),
              }),
            }),
          }),
        },
      },
    }, async (request, reply) => {
      try {
        const stats = await getAttachmentProcessingStats();
        
        return {
          success: true,
          stats,
        };
        
      } catch (error) {
        console.error('Error getting stats:', error);
        return reply.status(500).send({
          success: false,
          error: 'Internal server error getting statistics',
        });
      }
    });

  // Endpoint para búsqueda avanzada con múltiples criterios
  app
    .withTypeProvider<ZodTypeProvider>()
    .post('/search/documents/advanced', {
      schema: {
        body: z.object({
          query: z.string().min(1, 'Query is required'),
          filters: z.object({
            carpeta_id: z.number().optional(),
            proyecto_id: z.number().optional(),
            tipo_documento_id: z.number().optional(),
            content_types: z.array(z.string()).optional(),
            date_range: z.object({
              from: z.string().optional(),
              to: z.string().optional(),
            }).optional(),
          }).optional(),
          pagination: z.object({
            page: z.number().min(1).default(1),
            size: z.number().min(1).max(100).default(10),
          }).optional(),
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            total: z.number(),
            page: z.number(),
            size: z.number(),
            total_pages: z.number(),
            documents: z.array(z.object({
              id: z.string(),
              score: z.number(),
              filename: z.string(),
              content_type: z.string(),
              metadata: z.object({
                documento_id: z.number().optional(),
                carpeta_id: z.number().optional(),
                proyecto_id: z.number().optional(),
                tipo_documento_id: z.number().optional(),
                descripcion: z.string().optional(),
                categoria: z.string().optional(),
                fecha_creacion: z.string().optional(),
                fecha_ultima_actualizacion: z.string().optional(),
              }),
              highlights: z.record(z.array(z.string())).optional(),
            })),
          }),
        },
      },
    }, async (request, reply) => {
      try {
        const { query, filters, pagination } = request.body;
        const { page = 1, size = 10 } = pagination || {};
        
        const results = await searchDocumentsWithAttachment(query, filters);
        
        // Aplicar paginación
        const startIndex = (page - 1) * size;
        const endIndex = startIndex + size;
        const paginatedDocuments = results.documents.slice(startIndex, endIndex);
        const totalPages = Math.ceil(results.total / size);
        
        return {
          success: true,
          total: results.total,
          page,
          size,
          total_pages: totalPages,
          documents: paginatedDocuments,
        };
        
      } catch (error) {
        console.error('Error in advanced search:', error);
        return reply.status(500).send({
          success: false,
          error: 'Internal server error during advanced search',
        });
      }
    });
}

