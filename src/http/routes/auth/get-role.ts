import { prisma } from '@/lib/prisma';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { UnauthorizedError } from '../_errors/unauthorized-error';

export async function getProfile(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .get(
      '/auth/profile',
      {
        schema: {
          tags: ['Authentication'],
          summary: 'Get user profile',
          description: 'Get the profile of the authenticated user',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              success: z.boolean(),
              user: z.object({
                id: z.number(),
                nombre_completo: z.string().nullable(),
                correo_electronico: z.string().nullable(),
                rol_id: z.number(),
                division_id: z.number().nullable(),
                departamento_id: z.number().nullable(),
                unidad_id: z.number().nullable(),
                activo: z.boolean(),
                created_at: z.date(),
                rol: z.object({
                  id: z.number(),
                  nombre: z.string(),
                  descripcion: z.string().nullable(),
                }).optional(),
                division: z.object({
                  id: z.number(),
                  nombre: z.string(),
                  descripcion: z.string().nullable(),
                }).optional(),
                departamento: z.object({
                  id: z.number(),
                  nombre: z.string(),
                  descripcion: z.string().nullable(),
                }).optional(),
                unidad: z.object({
                  id: z.number(),
                  nombre: z.string(),
                  descripcion: z.string().nullable(),
                }).optional(),
              }),
            }),
            401: z.object({
              message: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        try {
          // Get user ID from JWT token
          const payload = await request.jwtVerify() as { sub: string };
          const userId = parseInt(payload.sub);

          // Find user with related data
          const user = await prisma.usuarios.findUnique({
            where: { id: userId },
            include: {
              rol: true,
              division: true,
              departamento: true,
              unidad: true,
            },
          });

          if (!user) {
            throw new UnauthorizedError('User not found');
          }

          if (!user.activo) {
            throw new UnauthorizedError('Account is deactivated');
          }

          return reply.status(200).send({
            success: true,
            user: {
              id: user.id,
              nombre_completo: user.nombre_completo,
              correo_electronico: user.correo_electronico,
              rol_id: user.rol_id,
              division_id: user.division_id,
              departamento_id: user.departamento_id,
              unidad_id: user.unidad_id,
              activo: user.activo,
              created_at: user.created_at,
              rol: user.rol ? {
                id: user.rol.id,
                nombre: user.rol.nombre,
                descripcion: user.rol.descripcion,
              } : undefined,
              division: user.division ? {
                id: user.division.id,
                nombre: user.division.nombre,
                descripcion: user.division.descripcion,
              } : undefined,
              departamento: user.departamento ? {
                id: user.departamento.id,
                nombre: user.departamento.nombre,
                descripcion: user.departamento.descripcion,
              } : undefined,
              unidad: user.unidad ? {
                id: user.unidad.id,
                nombre: user.unidad.nombre,
                descripcion: user.unidad.descripcion,
              } : undefined,
            },
          });
        } catch (error) {
          if (error instanceof UnauthorizedError) {
            throw error;
          }
          throw new UnauthorizedError('Invalid token');
        }
      }
    );
}
