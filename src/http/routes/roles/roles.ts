import { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { prisma } from '@/lib/prisma';
import { BadRequestError } from '../_errors/bad-request-error';
import { NotFoundError } from '../_errors/not-found-error';
import { ForbiddenError } from '../_errors/forbidden-error';
import { registrarAuditoria } from '@/lib/audit-helper';

export async function rolesRoutes(fastify: FastifyInstance) {
  fastify.withTypeProvider<ZodTypeProvider>()
    // GET /roles - Listar todos los roles
    .get('/roles', {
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
        summary: 'Obtener lista de roles',
        description: 'Retorna una lista paginada de todos los roles del sistema con información básica y conteo de usuarios asignados.',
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
              nombre: z.string(),
              descripcion: z.string().nullable(),
              usuarios_count: z.number(),
              created_at: z.date().optional()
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
      const { page, limit, search, activo } = request.query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;

      // Construir condiciones de filtrado
      const whereConditions: any = {};
      
      if (search) {
        whereConditions.OR = [
          { nombre: { contains: search, mode: 'insensitive' } },
          { descripcion: { contains: search, mode: 'insensitive' } }
        ];
      }

      // filtrar eliminados
      whereConditions.eliminado = false;

      // Obtener roles con conteos
      const [roles, total] = await Promise.all([
        prisma.roles.findMany({
          where: whereConditions,
          skip: offset,
          take: limitNum,
          orderBy: { nombre: 'asc' },
          include: {
            _count: {
              select: {
                usuarios: true
              }
            }
          }
        }),
        prisma.roles.count({ where: whereConditions })
      ]);

      const formattedRoles = roles.map(role => ({
        id: role.id,
        nombre: role.nombre,
        descripcion: role.descripcion,
        usuarios_count: role._count.usuarios
      }));

      return reply.status(200).send({
        success: true,
        message: 'Roles obtenidos exitosamente',
        data: formattedRoles,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          total_pages: Math.ceil(total / limitNum)
        }
      });
    })

    // GET /roles/:id - Obtener un rol específico
    .get('/roles/:id', {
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
        summary: 'Obtener un rol específico',
        description: 'Retorna la información detallada de un rol incluyendo sus usuarios asignados.',
        params: z.object({
          id: z.string().transform(val => parseInt(val))
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              id: z.number(),
              nombre: z.string(),
              descripcion: z.string().nullable(),
              usuarios: z.array(z.object({
                id: z.number(),
                nombre_completo: z.string().nullable(),
                correo_electronico: z.string().nullable(),
                activo: z.boolean()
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
      const { id } = request.params;

      const role = await prisma.roles.findFirst({
        where: { id, eliminado: false },
        include: {
          usuarios: {
            where: { activo: true },
            select: {
              id: true,
              nombre_completo: true,
              correo_electronico: true,
              activo: true
            }
          }
        }
      });

      if (!role) {
        throw new NotFoundError('Rol no encontrado');
      }

      return reply.status(200).send({
        success: true,
        message: 'Rol obtenido exitosamente',
        data: {
          id: role.id,
          nombre: role.nombre,
          descripcion: role.descripcion,
          usuarios: role.usuarios
        }
      });
    })

    // POST /roles - Crear un nuevo rol
    .post('/roles', {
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
        summary: 'Crear un nuevo rol',
        description: 'Crea un nuevo rol en el sistema con nombre y descripción.',
        body: z.object({
          nombre: z.string().min(1).max(50),
          descripcion: z.string().optional()
        }),
        response: {
          201: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              id: z.number(),
              nombre: z.string(),
              descripcion: z.string().nullable()
            })
          }),
          400: z.object({
            success: z.boolean(),
            message: z.string()
          })
        }
      }
    }, async (request, reply) => {
      const { nombre, descripcion } = request.body;

      // Verificar si ya existe un rol con el mismo nombre
      const existingRole = await prisma.roles.findFirst({
        where: { nombre }
      });

      if (existingRole) {
        throw new BadRequestError('Ya existe un rol con este nombre');
      }

      const role = await prisma.roles.create({
        data: {
          nombre,
          descripcion
        }
      });

      // REGISTRAR AUDITORÍA - Creación de rol
      try {
        const usuarioAuditor = (request as any).user?.id || 1; // Fallback si no hay usuario autenticado
        await registrarAuditoria(
          usuarioAuditor,
          'crear_rol',
          'roles',
          role.id,
          `Rol "${role.nombre}" creado exitosamente`
        );
      } catch (auditError) {
        console.error('Error registrando auditoría de creación de rol:', auditError);
        // No interrumpir el flujo principal por errores de auditoría
      }

      return reply.status(201).send({
        success: true,
        message: 'Rol creado exitosamente',
        data: {
          id: role.id,
          nombre: role.nombre,
          descripcion: role.descripcion
        }
      });
    })

    // PUT /roles/:id - Actualizar un rol
    .put('/roles/:id', {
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
        summary: 'Actualizar un rol',
        description: 'Actualiza la información de un rol existente.',
        params: z.object({
          id: z.string().transform(val => parseInt(val))
        }),
        body: z.object({
          nombre: z.string().min(1).max(50),
          descripcion: z.string().optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              id: z.number(),
              nombre: z.string(),
              descripcion: z.string().nullable()
            })
          }),
          400: z.object({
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
      const { id } = request.params;
      const { nombre, descripcion } = request.body;

      // Verificar si el rol existe
      const existingRole = await prisma.roles.findUnique({
        where: { id }
      });

      if (!existingRole) {
        throw new NotFoundError('Rol no encontrado');
      }

      // Verificar si ya existe otro rol con el mismo nombre
      const duplicateRole = await prisma.roles.findFirst({
        where: {
          nombre,
          id: { not: id }
        }
      });

      if (duplicateRole) {
        throw new BadRequestError('Ya existe otro rol con este nombre');
      }

      const updatedRole = await prisma.roles.update({
        where: { id },
        data: {
          nombre,
          descripcion
        }
      });

      // REGISTRAR AUDITORÍA - Actualización de rol
      try {
        const usuarioAuditor = (request as any).user?.id || 1; // Fallback si no hay usuario autenticado
        const cambios = [];
        
        if (nombre !== existingRole.nombre) {
          cambios.push(`Nombre: ${existingRole.nombre} → ${nombre}`);
        }
        if (descripcion !== existingRole.descripcion) {
          cambios.push(`Descripción: ${existingRole.descripcion || 'Sin descripción'} → ${descripcion || 'Sin descripción'}`);
        }

        if (cambios.length > 0) {
          await registrarAuditoria(
            usuarioAuditor,
            'actualizar_rol',
            'roles',
            id,
            `Rol actualizado: ${cambios.join(', ')}`
          );
        }
      } catch (auditError) {
        console.error('Error registrando auditoría de actualización de rol:', auditError);
        // No interrumpir el flujo principal por errores de auditoría
      }

      return reply.status(200).send({
        success: true,
        message: 'Rol actualizado exitosamente',
        data: {
          id: updatedRole.id,
          nombre: updatedRole.nombre,
          descripcion: updatedRole.descripcion
        }
      });
    })

    // DELETE /roles/:id - Eliminar un rol
    .delete('/roles/:id', {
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
        summary: 'Eliminar un rol',
        description: 'Elimina un rol del sistema. No se puede eliminar si tiene usuarios asignados.',
        params: z.object({
          id: z.string().transform(val => parseInt(val))
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string()
          }),
          400: z.object({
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
      const { id } = request.params;

      // Verificar si el rol existe
      const existingRole = await prisma.roles.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              usuarios: true
            }
          }
        }
      });

      if (!existingRole) {
        throw new NotFoundError('Rol no encontrado');
      }

      // Verificar si tiene usuarios asignados
      if (existingRole._count.usuarios > 0) {
        throw new BadRequestError('No se puede eliminar el rol porque tiene usuarios asignados');
      }

      // Eliminar el rol
      await prisma.roles.update({
        where: { id },
        data: {
          eliminado: true
        }
      });

      // REGISTRAR AUDITORÍA - Eliminación de rol
      try {
        const usuarioAuditor = (request as any).user?.id || 1; // Fallback si no hay usuario autenticado
        await registrarAuditoria(
          usuarioAuditor,
          'eliminar_rol',
          'roles',
          id,
          `Rol "${existingRole.nombre}" eliminado exitosamente`
        );
      } catch (auditError) {
        console.error('Error registrando auditoría de eliminación de rol:', auditError);
        // No interrumpir el flujo principal por errores de auditoría
      }

      return reply.status(200).send({
        success: true,
        message: 'Rol eliminado exitosamente'
      });
    })
}
