import { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { prisma } from '@/lib/prisma';
import { createAbilityFor, Actions, Subjects } from '@/lib/abilities';
import { getCurrentUserId } from '@/lib/authorization';

// Define Zod enums for the schema
const ActionsEnum = z.enum(['create', 'read', 'update', 'delete', 'manage']);
const SubjectsEnum = z.enum(['usuarios', 'proyectos', 'documentos', 'carpetas', 'etapas_registro', 'etapas_tipo', 'organizaciones', 'alertas', 'concesiones', 'empresas', 'asesores', 'carpetas_permisos', 'usuarios_carpetas', 'organizacion_carpetas', 'roles', 'all']);
// Formato simplificado para el frontend
export interface SimplePermission {
  resource: Subjects;
  actions: Actions[];
}

export interface SimpleUserPermissions {
  userId: number;
  profile: string;
  permissions: SimplePermission[];
  canManageAll: boolean;
}

export async function getSimplePermissions(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .get(
      '/permissions/simple',
      {
        schema: {
          tags: ['Auth'],
          summary: 'Get simplified user permissions',
          description: 'Returns user permissions in a simplified format for easy frontend consumption',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              success: z.boolean(),
              data: z.object({
                userId: z.number(),
                profile: z.string(),
                permissions: z.array(z.object({
                  resource: SubjectsEnum,
                  actions: z.array(ActionsEnum)
                })),
                canManageAll: z.boolean()
              })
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
          const userId = getCurrentUserId(request); // TODO: Reemplazar con request.getCurrentUserId()
          
          const user = await prisma.usuarios.findFirst({
            where: {
              id: parseInt(userId.toString()),
              activo: true,
            },
            include: {
              rol: true,
              organizacion: true,
            },
          });

          if (!user) {
            return reply.status(403).send({
              success: false,
              message: 'Usuario no encontrado o inactivo'
            });
          }

          const ability = await createAbilityFor(user);

          // Verificar si puede gestionar todo
          const canManageAll = ability.can('manage', 'all');

          const allSubjects: Subjects[] = [
            'usuarios', 'proyectos', 'documentos', 'carpetas', 
            'etapas_registro', 'etapas_tipo', 'organizaciones', 'alertas', 
            'concesiones', 'empresas', 'asesores', 'carpetas_permisos',
            'usuarios_carpetas', 'organizacion_carpetas', 'roles', 'all'
          ];
          
          const allActions: Actions[] = ['create', 'read', 'update', 'delete', 'manage'];

          const permissions: SimplePermission[] = [];

          for (const subject of allSubjects) {
            const allowedActions: Actions[] = [];
            
            for (const action of allActions) {
              if (ability.can(action, subject)) {
                allowedActions.push(action);
              }
            }

            // Solo incluir recursos que tienen al menos un permiso
            if (allowedActions.length > 0) {
              permissions.push({
                resource: subject,
                actions: allowedActions
              });
            }
          }

          const response: SimpleUserPermissions = {
            userId: user.id,
            profile: user.rol.nombre,
            permissions,
            canManageAll
          };

          return reply.send({
            success: true,
            data: response
          });

        } catch (error) {
          console.error('Error getting simple permissions:', error);
          return reply.status(500).send({
            success: false,
            message: 'Error interno del servidor'
          });
        }
      }
    );
}
