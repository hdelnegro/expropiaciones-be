import { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { prisma } from '@/lib/prisma';
import { UnauthorizedError } from '../_errors/unauthorized-error';
import { NotFoundError } from '../_errors/not-found-error';

export async function getUserFormulariosRoute(fastify: FastifyInstance) {
  fastify.withTypeProvider<ZodTypeProvider>()
    // GET /users/me/formularios - Obtener formularios del usuario autenticado
    .get('/users/me/formularios', {
      preHandler: [fastify.authenticate],
      schema: {
        tags: ['Auth', 'Permisos'],
        summary: 'Obtener formularios del usuario autenticado',
        description: 'Retorna todos los formularios a los que el usuario tiene acceso a través de su rol, indicando si el acceso es de lectura o escritura.',
        security: [{ bearerAuth: [] }],
        querystring: z.object({
          tipo_acceso: z.enum(['lectura', 'escritura']).optional(),
          activo: z.enum(['true', 'false']).optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              usuario_id: z.number(),
              nombre_usuario: z.string(),
              rol_id: z.number(),
              nombre_rol: z.string(),
              formularios: z.array(z.object({
                id: z.number(),
                formulario_id: z.number(),
                titulo: z.string(),
                descripcion: z.string().nullable(),
                tipo_acceso: z.string(),
                activo: z.boolean(),
                created_at: z.date(),
                updated_at: z.date()
              }))
            })
          }),
          401: z.object({
            success: z.boolean(),
            message: z.string()
          }),
          404: z.object({
            success: z.boolean(),
            message: z.string()
          })
        }
      }
    }, async (request, reply) => {
      // Obtener el usuario del token JWT
      const userId = (request as any).user?.id;
      
      if (!userId) {
        throw new UnauthorizedError('Usuario no autenticado');
      }

      const { tipo_acceso, activo } = request.query;

      // Obtener información del usuario con su rol
      const usuario = await prisma.usuarios.findUnique({
        where: { id: userId },
        include: {
          rol: {
            select: {
              id: true,
              nombre: true,
              eliminado: true
            }
          }
        }
      });

      if (!usuario) {
        throw new NotFoundError('Usuario no encontrado');
      }

      if (!usuario.activo) {
        throw new UnauthorizedError('Usuario inactivo');
      }

      if (usuario.rol.eliminado) {
        throw new UnauthorizedError('El rol del usuario ha sido eliminado');
      }

      // Construir condiciones de filtrado
      const whereConditions: any = {
        rol_id: usuario.rol_id
      };
      
      if (tipo_acceso) {
        whereConditions.tipo_acceso = tipo_acceso;
      }

      if (activo !== undefined) {
        whereConditions.activo = activo === 'true';
      }

      // Obtener formularios del rol del usuario
      const formulariosRol = await prisma.rol_formularios.findMany({
        where: whereConditions,
        orderBy: [
          { tipo_acceso: 'desc' }, // Escritura primero
          { formulario: { titulo: 'asc' } }
        ],
        include: {
          formulario: {
            select: {
              id: true,
              titulo: true,
              descripcion: true,
              created_at: true,
              updated_at: true
            }
          }
        }
      });

      // Formatear la respuesta
      const formulariosFormateados = formulariosRol.map(rf => ({
        id: rf.id,
        formulario_id: rf.formulario.id,
        titulo: rf.formulario.titulo,
        descripcion: rf.formulario.descripcion,
        tipo_acceso: rf.tipo_acceso,
        activo: rf.activo,
        created_at: rf.created_at,
        updated_at: rf.updated_at
      }));

      return reply.status(200).send({
        success: true,
        message: 'Formularios del usuario obtenidos exitosamente',
        data: {
          usuario_id: usuario.id,
          nombre_usuario: usuario.nombre_completo || 'Sin nombre',
          rol_id: usuario.rol.id,
          nombre_rol: usuario.rol.nombre,
          formularios: formulariosFormateados
        }
      });
    })

    // GET /users/:userId/formularios - Obtener formularios de un usuario específico (Admin)
    .get('/users/:userId/formularios', {
      preHandler: [fastify.authorize.require('read', 'users')],
      schema: {
        tags: ['Auth', 'Permisos'],
        summary: 'Obtener formularios de un usuario específico',
        description: 'Retorna todos los formularios a los que un usuario tiene acceso a través de su rol. Requiere permisos de administrador.',
        security: [{ bearerAuth: [] }],
        params: z.object({
          userId: z.string().transform(val => parseInt(val))
        }),
        querystring: z.object({
          tipo_acceso: z.enum(['lectura', 'escritura']).optional(),
          activo: z.enum(['true', 'false']).optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              usuario_id: z.number(),
              nombre_usuario: z.string(),
              rol_id: z.number(),
              nombre_rol: z.string(),
              formularios: z.array(z.object({
                id: z.number(),
                formulario_id: z.number(),
                titulo: z.string(),
                descripcion: z.string().nullable(),
                tipo_acceso: z.string(),
                activo: z.boolean(),
                created_at: z.date(),
                updated_at: z.date()
              }))
            })
          }),
          404: z.object({
            success: z.boolean(),
            message: z.string()
          })
        }
      }
    }, async (request, reply) => {
      const { userId } = request.params;
      const { tipo_acceso, activo } = request.query;

      // Obtener información del usuario con su rol
      const usuario = await prisma.usuarios.findUnique({
        where: { id: userId },
        include: {
          rol: {
            select: {
              id: true,
              nombre: true,
              eliminado: true
            }
          }
        }
      });

      if (!usuario) {
        throw new NotFoundError('Usuario no encontrado');
      }

      if (usuario.rol.eliminado) {
        throw new NotFoundError('El rol del usuario ha sido eliminado');
      }

      // Construir condiciones de filtrado
      const whereConditions: any = {
        rol_id: usuario.rol_id
      };
      
      if (tipo_acceso) {
        whereConditions.tipo_acceso = tipo_acceso;
      }

      if (activo !== undefined) {
        whereConditions.activo = activo === 'true';
      }

      // Obtener formularios del rol del usuario
      const formulariosRol = await prisma.rol_formularios.findMany({
        where: whereConditions,
        orderBy: [
          { tipo_acceso: 'desc' }, // Escritura primero
          { formulario: { titulo: 'asc' } }
        ],
        include: {
          formulario: {
            select: {
              id: true,
              titulo: true,
              descripcion: true,
              created_at: true,
              updated_at: true
            }
          }
        }
      });

      // Formatear la respuesta
      const formulariosFormateados = formulariosRol.map(rf => ({
        id: rf.id,
        formulario_id: rf.formulario.id,
        titulo: rf.formulario.titulo,
        descripcion: rf.formulario.descripcion,
        tipo_acceso: rf.tipo_acceso,
        activo: rf.activo,
        created_at: rf.created_at,
        updated_at: rf.updated_at
      }));

      return reply.status(200).send({
        success: true,
        message: 'Formularios del usuario obtenidos exitosamente',
        data: {
          usuario_id: usuario.id,
          nombre_usuario: usuario.nombre_completo || 'Sin nombre',
          rol_id: usuario.rol.id,
          nombre_rol: usuario.rol.nombre,
          formularios: formulariosFormateados
        }
      });
    });
}

