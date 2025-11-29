import { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { prisma } from '@/lib/prisma';

export async function auditRoutes(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>()
    // GET /auditoria - Obtener historial de auditoría
    .get('/auditoria', {
      preHandler: [app.authorize.require('read', 'auditorias')],
      schema: {
        tags: ['Auditoría'],
        summary: 'Obtener historial de auditoría',
        description: 'Retorna el historial de auditoría con filtros opcionales por entidad, acción, fechas, etc.',
        querystring: z.object({
          entidad: z.string().optional(),
          entidad_id: z.string().optional(),
          accion: z.string().optional(),
          fecha_desde: z.string().optional(),
          fecha_hasta: z.string().optional(),
          usuario_id: z.string().optional(),
          page: z.string().optional().default('1'),
          limit: z.string().optional().default('10')
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.array(z.object({
              id: z.number(),
              accion: z.string(),
              entidad: z.string(),
              entidad_id: z.number(),
              descripcion: z.string().nullable(),
              fecha: z.date(),
              usuario: z.object({
                id: z.number(),
                nombre_completo: z.string().nullable(),
                correo_electronico: z.string().nullable()
              })
            })),
            pagination: z.object({
              page: z.number(),
              limit: z.number(),
              total: z.number(),
              total_pages: z.number()
            })
          })
        }
      }
    }, async (request, reply) => {
      const { 
        entidad, 
        entidad_id, 
        accion, 
        fecha_desde, 
        fecha_hasta, 
        usuario_id,
        page, 
        limit 
      } = request.query;
      
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;

      // Construir condiciones de filtrado
      const where: any = {};
      
      if (entidad) where.entidad = entidad;
      if (entidad_id) where.entidad_id = parseInt(entidad_id);
      if (accion) where.accion = { contains: accion, mode: 'insensitive' };
      if (usuario_id) where.usuario_id = parseInt(usuario_id);
      
      if (fecha_desde || fecha_hasta) {
        where.fecha = {};
        if (fecha_desde) where.fecha.gte = new Date(fecha_desde);
        if (fecha_hasta) where.fecha.lte = new Date(fecha_hasta);
      }

      try {
        const [auditorias, total] = await Promise.all([
          prisma.auditorias.findMany({
            where,
            skip: offset,
            take: limitNum,
            orderBy: { fecha: 'desc' },
            include: {
              usuario: {
                select: { 
                  id: true, 
                  nombre_completo: true, 
                  correo_electronico: true 
                }
              }
            }
          }),
          prisma.auditorias.count({ where })
        ]);

        return reply.status(200).send({
          success: true,
          message: 'Historial de auditoría obtenido exitosamente',
          data: auditorias,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            total_pages: Math.ceil(total / limitNum)
          }
        });
      } catch (error) {
        console.error('Error obteniendo auditoría:', error);
        return reply.status(500).send({
          success: false,
          message: 'Error interno del servidor'
        });
      }
    })

    // GET /auditoria/usuarios/:id - Obtener auditoría específica de un usuario
   /* .get('/auditoria/usuarios/:id', {
      preHandler: [app.authorize.require('read', 'auditorias')],
      schema: {
        tags: ['Auditoría'],
        summary: 'Obtener auditoría de un usuario específico',
        description: 'Retorna el historial de auditoría para un usuario específico.',
        params: z.object({
          id: z.string().transform(val => parseInt(val))
        }),
        querystring: z.object({
          page: z.string().optional().default('1'),
          limit: z.string().optional().default('10'),
          accion: z.string().optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.array(z.object({
              id: z.number(),
              accion: z.string(),
              entidad: z.string(),
              entidad_id: z.number(),
              descripcion: z.string().nullable(),
              fecha: z.date(),
              usuario: z.object({
                id: z.number(),
                nombre_completo: z.string().nullable(),
                correo_electronico: z.string().nullable()
              })
            })),
            pagination: z.object({
              page: z.number(),
              limit: z.number(),
              total: z.number(),
              total_pages: z.number()
            })
          }),
          404: z.object({
            success: z.boolean(),
            message: z.string()
          })
        }
      }
    }, async (request, reply) => {
      const { id } = request.params;
      const { page, limit, accion } = request.query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;

      // Verificar que el usuario existe
      const usuario = await prisma.usuarios.findUnique({
        where: { id },
        select: { id: true, nombre_completo: true, correo_electronico: true }
      });

      if (!usuario) {
        return reply.status(404).send({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      const where: any = { entidad_id: id };
      if (accion) where.accion = { contains: accion, mode: 'insensitive' };

      try {
        const [auditorias, total] = await Promise.all([
          prisma.auditorias.findMany({
            where,
            skip: offset,
            take: limitNum,
            orderBy: { fecha: 'desc' },
            include: {
              usuario: {
                select: { 
                  id: true, 
                  nombre_completo: true, 
                  correo_electronico: true 
                }
              }
            }
          }),
          prisma.auditorias.count({ where })
        ]);

        return reply.status(200).send({
          success: true,
          message: `Historial de auditoría para ${usuario.nombre_completo || usuario.correo_electronico} obtenido exitosamente`,
          data: auditorias,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            total_pages: Math.ceil(total / limitNum)
          }
        });
      } catch (error) {
        console.error('Error obteniendo auditoría de usuario:', error);
        return reply.status(500).send({
          success: false,
          message: 'Error interno del servidor'
        });
      }
    })

    // GET /auditoria/organizaciones/:id - Obtener auditoría específica de una organización
    .get('/auditoria/organizaciones/:id', {
      preHandler: [app.authorize.require('read', 'auditorias')],
      schema: {
        tags: ['Auditoría'],
        summary: 'Obtener auditoría de una organización específica',
        description: 'Retorna el historial de auditoría para una organización específica.',
        params: z.object({
          id: z.string().transform(val => parseInt(val))
        }),
        querystring: z.object({
          page: z.string().optional().default('1'),
          limit: z.string().optional().default('10'),
          accion: z.string().optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.array(z.object({
              id: z.number(),
              accion: z.string(),
              entidad: z.string(),
              entidad_id: z.number(),
              descripcion: z.string().nullable(),
              fecha: z.date(),
              usuario: z.object({
                id: z.number(),
                nombre_completo: z.string().nullable(),
                correo_electronico: z.string().nullable()
              })
            })),
            pagination: z.object({
              page: z.number(),
              limit: z.number(),
              total: z.number(),
              total_pages: z.number()
            })
          }),
          404: z.object({
            success: z.boolean(),
            message: z.string()
          })
        }
      }
    }, async (request, reply) => {
      const { id } = request.params;
      const { page, limit, accion } = request.query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;

      // Verificar que la organización existe
      const organizacion = await prisma.organizaciones.findUnique({
        where: { id },
        select: { id: true, nombre: true }
      });

      if (!organizacion) {
        return reply.status(404).send({
          success: false,
          message: 'Organización no encontrada'
        });
      }

      const where: any = { entidad_id: id };
      if (accion) where.accion = { contains: accion, mode: 'insensitive' };

      try {
        const [auditorias, total] = await Promise.all([
          prisma.auditorias.findMany({
            where,
            skip: offset,
            take: limitNum,
            orderBy: { fecha: 'desc' },
            include: {
              usuario: {
                select: { 
                  id: true, 
                  nombre_completo: true, 
                  correo_electronico: true 
                }
              }
            }
          }),
          prisma.auditorias.count({ where })
        ]);

        return reply.status(200).send({
          success: true,
          message: `Historial de auditoría para ${organizacion.nombre} obtenido exitosamente`,
          data: auditorias,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            total_pages: Math.ceil(total / limitNum)
          }
        });
      } catch (error) {
        console.error('Error obteniendo auditoría de organización:', error);
        return reply.status(500).send({
          success: false,
          message: 'Error interno del servidor'
        });
      }
    })

    // GET /auditoria/estadisticas - Obtener estadísticas de auditoría
    .get('/auditoria/estadisticas', {
      preHandler: [app.authorize.require('read', 'auditorias')],
      schema: {
        tags: ['Auditoría'],
        summary: 'Obtener estadísticas de auditoría',
        description: 'Retorna estadísticas generales del sistema de auditoría.',
        querystring: z.object({
          fecha_desde: z.string().optional(),
          fecha_hasta: z.string().optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              total_auditorias: z.number(),
              auditorias_por_entidad: z.array(z.object({
                entidad: z.string(),
                cantidad: z.number()
              })),
              auditorias_por_accion: z.array(z.object({
                accion: z.string(),
                cantidad: z.number()
              })),
              auditorias_por_usuario: z.array(z.object({
                usuario_id: z.number(),
                nombre_completo: z.string().nullable(),
                cantidad: z.number()
              })),
              auditorias_recientes: z.number()
            })
          })
        }
      }
    }, async (request, reply) => {
      const { fecha_desde, fecha_hasta } = request.query;

      const where: any = {};
      if (fecha_desde || fecha_hasta) {
        where.fecha = {};
        if (fecha_desde) where.fecha.gte = new Date(fecha_desde);
        if (fecha_hasta) where.fecha.lte = new Date(fecha_hasta);
      }

      try {
        const [
          totalAuditorias,
          auditoriasPorEntidad,
          auditoriasPorAccion,
          auditoriasPorUsuario,
          auditoriasRecientes
        ] = await Promise.all([
          // Total de auditorías
          prisma.auditorias.count({ where }),
          
          // Auditorías por entidad
          prisma.auditorias.groupBy({
            by: ['entidad'],
            where,
            _count: { entidad: true },
            orderBy: { _count: { entidad: 'desc' } }
          }),
          
          // Auditorías por acción
          prisma.auditorias.groupBy({
            by: ['accion'],
            where,
            _count: { accion: true },
            orderBy: { _count: { accion: 'desc' } }
          }),
          
          // Auditorías por usuario
          prisma.auditorias.groupBy({
            by: ['usuario_id'],
            where,
            _count: { usuario_id: true },
            orderBy: { _count: { usuario_id: 'desc' } },
            take: 10
          }),
          
          // Auditorías de los últimos 7 días
          prisma.auditorias.count({
            where: {
              ...where,
              fecha: {
                gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
              }
            }
          })
        ]);

        // Obtener nombres de usuarios para las estadísticas
        const usuariosIds = auditoriasPorUsuario.map(a => a.usuario_id);
        const usuarios = await prisma.usuarios.findMany({
          where: { id: { in: usuariosIds } },
          select: { id: true, nombre_completo: true }
        });

        const auditoriasPorUsuarioConNombres = auditoriasPorUsuario.map(audit => ({
          usuario_id: audit.usuario_id,
          nombre_completo: usuarios.find(u => u.id === audit.usuario_id)?.nombre_completo || null,
          cantidad: audit._count.usuario_id
        }));

        return reply.status(200).send({
          success: true,
          message: 'Estadísticas de auditoría obtenidas exitosamente',
          data: {
            total_auditorias: totalAuditorias,
            auditorias_por_entidad: auditoriasPorEntidad.map(a => ({
              entidad: a.entidad,
              cantidad: a._count.entidad
            })),
            auditorias_por_accion: auditoriasPorAccion.map(a => ({
              accion: a.accion,
              cantidad: a._count.accion
            })),
            auditorias_por_usuario: auditoriasPorUsuarioConNombres,
            auditorias_recientes: auditoriasRecientes
          }
        });
      } catch (error) {
        console.error('Error obteniendo estadísticas de auditoría:', error);
        return reply.status(500).send({
          success: false,
          message: 'Error interno del servidor'
        });
      }
    });*/
}
