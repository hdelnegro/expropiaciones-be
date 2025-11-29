import { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { prisma } from '@/lib/prisma';
import { BadRequestError } from '../_errors/bad-request-error';
import { NotFoundError } from '../_errors/not-found-error';
import { ForbiddenError } from '../_errors/forbidden-error';

export async function roleUsersRoutes(fastify: FastifyInstance) {
  fastify.withTypeProvider<ZodTypeProvider>()
    // GET /roles/:id/usuarios - Obtener usuarios de un rol
    .get('/roles/:id/usuarios', {
      preHandler: [
        async (request, reply) => {
          const user = (request as any).user;
          
          if (!user || !user.rol) {
            throw new ForbiddenError('Debes estar autenticado para acceder a esta ruta');
          }

          const rolNombre = user.rol.nombre;
          
          if (rolNombre !== 'Superadmin' && rolNombre !== 'Administrador') {
            throw new ForbiddenError('Solo Superadmin y Administrador pueden acceder a roles');
          }
        }
      ],
      schema: {
        tags: ['Roles'],
        summary: 'Obtener usuarios de un rol',
        description: 'Retorna todos los usuarios asignados a un rol específico.',
        params: z.object({
          id: z.string().transform(val => parseInt(val))
        }),
        querystring: z.object({
          page: z.string().optional().default('1'),
          limit: z.string().optional().default('10'),
          search: z.string().optional(),
          activo: z.enum(['true', 'false']).optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.array(z.object({
              id: z.number(),
              nombre_completo: z.string().nullable(),
              correo_electronico: z.string().nullable(),
              activo: z.boolean(),
              organizacion: z.object({
                id: z.number(),
                nombre: z.string(),
                tipo: z.string()
              }).nullable(),
              created_at: z.date()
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
      const { page, limit, search, activo } = request.query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;

      // Verificar si el rol existe
      const role = await prisma.roles.findUnique({
        where: { id }
      });

      if (!role) {
        throw new NotFoundError('Rol no encontrado');
      }

      // Construir condiciones de filtrado
      const whereConditions: any = { rol_id: id };
      
      if (search) {
        whereConditions.OR = [
          { nombre_completo: { contains: search, mode: 'insensitive' } },
          { correo_electronico: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (activo !== undefined) {
        whereConditions.activo = activo === 'true';
      }

      // Obtener usuarios con paginación
      const [usuarios, total] = await Promise.all([
        prisma.usuarios.findMany({
          where: whereConditions,
          skip: offset,
          take: limitNum,
          orderBy: { nombre_completo: 'asc' },
          include: {
            organizacion: {
              select: {
                id: true,
                nombre: true,
                tipo: true
              }
            }
          }
        }),
        prisma.usuarios.count({ where: whereConditions })
      ]);

      const formattedUsuarios = usuarios.map(usuario => ({
        id: usuario.id,
        nombre_completo: usuario.nombre_completo,
        correo_electronico: usuario.correo_electronico,
        activo: usuario.activo,
        organizacion: usuario.organizacion,
        created_at: usuario.created_at
      }));

      return reply.status(200).send({
        success: true,
        message: 'Usuarios del rol obtenidos exitosamente',
        data: formattedUsuarios,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          total_pages: Math.ceil(total / limitNum)
        }
      });
    })

}
