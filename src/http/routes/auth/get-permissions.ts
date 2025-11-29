import { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/authorization';

// Endpoint para obtener formularios del rol del usuario
export async function getPermissions(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .get(
      '/permissions',
      {
        schema: {
          tags: ['Auth'],
          summary: 'Get user formularios with access permissions',
          description: 'Returns formularios for the authenticated user with their access permissions (lectura/escritura) from the rol_formularios table.',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              success: z.boolean(),
              data: z.object({
                userId: z.number(),
                rolId: z.number(),
                rolNombre: z.string(),
                formularios: z.array(z.object({
                  id: z.number(),
                  formulario_id: z.number(),
                  titulo: z.string(),
                  titulo_id: z.string(),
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
            403: z.object({
              success: z.boolean(),
              message: z.string()
            }),
            500: z.object({
              success: z.boolean(),
              message: z.string()
            })
          }
        }
      },
      async (request, reply) => {
        try {
          // Obtener el usuario actual desde el token JWT
          const userId = getCurrentUserId(request);
          
          if (!userId) {
            return reply.status(401).send({
              success: false,
              message: 'Usuario no autenticado'
            });
          }
          
          // Obtener usuario con su rol
          const user = await prisma.usuarios.findFirst({
            where: {
              id: userId,
              activo: true,
            },
            include: {
              rol: true,
            },
          });

          if (!user) {
            return reply.status(403).send({
              success: false,
              message: 'Usuario no encontrado o inactivo'
            });
          }

          // Obtener formularios del rol con sus permisos de lectura/escritura
          const formulariosRol = await prisma.rol_formularios.findMany({
            where: {
              rol_id: user.rol_id,
              activo: true,
            },
            include: {
              formulario: {
                select: {
                  id: true,
                  titulo: true,
                  titulo_id: true,
                  descripcion: true,
                  created_at: true,
                  updated_at: true
                }
              }
            },
            orderBy: [
              { tipo_acceso: 'desc' }, // Escritura primero
              { formulario: { titulo: 'asc' } }
            ]
          });

          // Formatear los formularios con sus permisos
          const formulariosFormateados = formulariosRol.map(rf => ({
            id: rf.id,
            formulario_id: rf.formulario.id,
            titulo: rf.formulario.titulo,
            titulo_id: rf.formulario.titulo_id,
            descripcion: rf.formulario.descripcion,
            tipo_acceso: rf.tipo_acceso, // "lectura" o "escritura"
            activo: rf.activo,
            created_at: rf.created_at,
            updated_at: rf.updated_at
          }));
          
          return reply.send({
            success: true,
            data: {
              userId: user.id,
              rolId: user.rol_id,
              rolNombre: user.rol.nombre,
              formularios: formulariosFormateados
            }
          });

        } catch (error) {
          console.error('Error getting user formularios:', error);
          return reply.status(500).send({
            success: false,
            message: 'Error interno del servidor'
          });
        }
      }
    );
}


