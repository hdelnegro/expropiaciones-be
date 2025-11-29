import { prisma } from '@/lib/prisma';
import { hash, compare } from 'bcryptjs';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { BadRequestError } from '../_errors/bad-request-error';
import { NotFoundError } from '@/http/routes/_errors/not-found-error';
import { UnauthorizedError } from '../_errors/unauthorized-error';
import { 
  registrarCambioNombreUsuario, 
  registrarCambioRolUsuario,
  registrarAuditoria
} from '@/lib/audit-helper';
import { getCurrentUserId, requirePermission } from '@/lib/authorization';

export async function createAccount(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/usuario',
    {
      schema: {
        tags: ['Usuarios'],
        summary: 'Create a new account',
        body: z.object({
          nombre_completo: z.string(),
          correo_electronico: z.string().email(),
          password: z.string().min(6),
          rol_id: z.number().int().min(1)
        }),
      },
    },
    async (request, reply) => {
      const { nombre_completo, correo_electronico, password, rol_id } = request.body;
      
      const userWithSameEmail = await prisma.usuarios.findUnique({
        where: { correo_electronico },
      });

      if (userWithSameEmail) {
        throw new BadRequestError('User already exists');
      }

      const passwordHash = await hash(password, 10);

      // Obtener información del rol para la auditoría
      const rol = await prisma.roles.findUnique({ where: { id: rol_id }, select: { nombre: true } });

      const newUser = await prisma.usuarios.create({
        data: {
          nombre_completo,
          correo_electronico,
          password: passwordHash,
          rol_id,
          activo: true,
        } as any,
      });

      // REGISTRAR AUDITORÍA - Creación de usuario
      try {
        const usuarioAuditor = (request as any).user?.id || 1; // Fallback si no hay usuario autenticado
        const nombreRol = rol?.nombre || 'Rol no encontrado';
        
        await registrarAuditoria(
          usuarioAuditor,
          'crear_usuario',
          'usuarios',
          newUser.id,
          `Usuario "${nombre_completo}" (${correo_electronico}) creado exitosamente con rol "${nombreRol}"`
        );
      } catch (auditError) {
        console.error('Error registrando auditoría de creación de usuario:', auditError);
        // No interrumpir el flujo principal por errores de auditoría
      }

      return reply.status(201).send({ message: 'Account created' });
    }
  );

  // GET /usuario/:id - Get a specific user by ID
  app.withTypeProvider<ZodTypeProvider>().get(
    '/usuario/:id',
    {
      schema: {
        tags: ['Usuarios'],
        summary: 'Get user by ID',
        description: 'Retrieve a specific user by their ID',
        params: z.object({
          id: z.string().regex(/^\d+$/, 'ID must be a number'),
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            user: z.object({
              id: z.number(),
              nombre_completo: z.string().nullable(),
              correo_electronico: z.string().nullable(),
              rol_id: z.number(),
              activo: z.boolean(),
              created_at: z.date(),
              rol: z.object({
                id: z.number(),
                nombre: z.string(),
                descripcion: z.string().nullable(),
              }),
            }),
          }),
          404: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      
      const user = await prisma.usuarios.findUnique({
        where: { id: parseInt(id) },
        include: {
          rol: true,
        } as any,
      }) as any;

      if (!user) {
        throw new NotFoundError('User not found');
      }

      return reply.status(200).send({
        success: true,
        user: {
          id: user.id,
          nombre_completo: user.nombre_completo,
          correo_electronico: user.correo_electronico,
          rol_id: user.rol_id,
          activo: user.activo,
          created_at: user.created_at,
          rol: {
            id: user.rol.id,
            nombre: user.rol.nombre,
            descripcion: user.rol.descripcion,
          },
        },
      });
    }
  );

  // GET /usuario - Get all users with pagination and filtering
  app.withTypeProvider<ZodTypeProvider>().get(
    '/usuario',
    {
      schema: {
        tags: ['Usuarios'],
        summary: 'Get all users',
        description: 'Retrieve all users with pagination and optional filtering',
        querystring: z.object({
          page: z.string().regex(/^\d+$/).optional().default('1'),
          limit: z.string().regex(/^\d+$/).optional().default('10'),
          search: z.string().optional(),
          rol_id: z.string().regex(/^\d+$/).optional(),
          activo: z.enum(['true', 'false']).optional(),
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            data: z.array(z.object({
              id: z.number(),
              nombre_completo: z.string().nullable(),
              correo_electronico: z.string().nullable(),
              rol_id: z.number(),
              activo: z.boolean(),
              created_at: z.date(),
              rol: z.object({
                id: z.number(),
                nombre: z.string(),
                descripcion: z.string().nullable(),
              }),
            })),
            pagination: z.object({
              page: z.number(),
              limit: z.number(),
              total: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
    },
    async (request, reply) => {
      // Check if user is authenticated
      if (!request.user) {
        throw new UnauthorizedError('Authentication required');
      }


      const { page, limit, search, rol_id, activo } = request.query;
      
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      // Build where clause for filtering
      const where: any = {};
      
      if (search) {
        where.OR = [
          { nombre_completo: { contains: search, mode: 'insensitive' } },
          { correo_electronico: { contains: search, mode: 'insensitive' } },
        ];
      }
      
      if (rol_id) {
        where.rol_id = parseInt(rol_id);
      }
      
      if (activo !== undefined) {
        where.activo = activo === 'true';
      }


      const [users, total] = await Promise.all([
        prisma.usuarios.findMany({
          where,
          include: {
            rol: true,
          } as any,
          skip,
          take: limitNum,
          orderBy: { created_at: 'desc' },
        }) as any,
        prisma.usuarios.count({ where }),
      ]);

      const totalPages = Math.ceil(total / limitNum);

      return reply.status(200).send({
        success: true,
        data: users.map(user => ({
          id: user.id,
          nombre_completo: user.nombre_completo,
          correo_electronico: user.correo_electronico,
          rol_id: user.rol_id,
          activo: user.activo,
          created_at: user.created_at,
          rol: {
            id: user.rol.id,
            nombre: user.rol.nombre,
            descripcion: user.rol.descripcion,
          },
        })),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
        },
      });
    }
  );

  // PUT /usuario/:id - Update user information
  app.withTypeProvider<ZodTypeProvider>().put(
    '/usuario/:id',
    {
      preHandler: [requirePermission('manage', 'usuarios')],
      schema: {
        tags: ['Usuarios'],
        summary: 'Update user',
        description: 'Update user information by ID',
        params: z.object({
          id: z.string().regex(/^\d+$/, 'ID must be a number'),
        }),
        body: z.object({
          nombre_completo: z.string().optional(),
          correo_electronico: z.string().email().optional(),
          password: z.string().min(6).optional(),
          rol_id: z.number().int().min(1).optional(),
          activo: z.boolean().optional(),
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            cambios: z.array(z.string()),
            user: z.object({
              id: z.number(),
              nombre_completo: z.string().nullable(),
              correo_electronico: z.string().nullable(),
              rol_id: z.number(),
              activo: z.boolean(),
              created_at: z.date(),
            }),
          }),
          404: z.object({
            message: z.string(),
          }),
          400: z.object({
            message: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const updateData = request.body;
      
      // Check if user exists and get current data with relations
      const existingUser = await prisma.usuarios.findUnique({
        where: { id: parseInt(id) },
        include: {
          rol: {
            select: { id: true, nombre: true }
          }
        }
      });

      if (!existingUser) {
        throw new NotFoundError('User not found');
      }

      // Validar que solo Superadmin puede asignar roles de Superadmin y Jefe
      if (updateData.rol_id && updateData.rol_id !== existingUser.rol_id) {
        const rolNuevo = await prisma.roles.findUnique({ 
          where: { id: updateData.rol_id },
          select: { id: true, nombre: true }
        });
        
        if (rolNuevo) {
          const currentUser = (request as any).user;
          const isSuperadmin = currentUser?.rol?.nombre === 'Superadmin';
          const isAssigningPrivilegedRole = rolNuevo.nombre === 'Superadmin' || rolNuevo.nombre === 'Jefe' || rolNuevo.nombre.includes('Jefe');
          
          if (isAssigningPrivilegedRole && !isSuperadmin) {
            throw new UnauthorizedError('Solo los Superadmin pueden asignar roles de Superadmin y Jefe');
          }
        }
      }

      // Check if email is being updated and if it's already taken
      if (updateData.correo_electronico && updateData.correo_electronico !== existingUser.correo_electronico) {
        const userWithSameEmail = await prisma.usuarios.findUnique({
          where: { correo_electronico: updateData.correo_electronico },
        });

        if (userWithSameEmail) {
          throw new BadRequestError('Email already exists');
        }
      }

      // Prepare update data
      const dataToUpdate: any = { ...updateData };
      
      // Hash password if provided
      if (updateData.password) {
        dataToUpdate.password = await hash(updateData.password, 10);
      }

      // Update user
      const updatedUser = await prisma.usuarios.update({
        where: { id: parseInt(id) },
        data: dataToUpdate,
        include: {
          rol: {
            select: { id: true, nombre: true }
          }
        }
      }) as any;

      // REGISTRAR AUDITORÍA
      const cambios = [];
      const usuarioAuditor = (request as any).user?.id || 1; // Fallback si no hay usuario autenticado

      try {
        // Verificar cambio de nombre
        if (updateData.nombre_completo && updateData.nombre_completo !== existingUser.nombre_completo) {
          await registrarCambioNombreUsuario(
            parseInt(id),
            usuarioAuditor,
            existingUser.nombre_completo,
            updateData.nombre_completo
          );
          
          cambios.push(`Nombre: ${existingUser.nombre_completo} → ${updateData.nombre_completo}`);
        }

        // Verificar cambio de rol
        if (updateData.rol_id && updateData.rol_id !== existingUser.rol_id) {
          const rolNuevo = await prisma.roles.findUnique({ 
            where: { id: updateData.rol_id },
            select: { id: true, nombre: true }
          });
          
          if (rolNuevo) {
            await registrarCambioRolUsuario(
              parseInt(id),
              usuarioAuditor,
              existingUser.rol,
              rolNuevo
            );
            
            cambios.push(`Rol: ${existingUser.rol.nombre} → ${rolNuevo.nombre}`);
          }
        }
      } catch (auditError) {
        console.error('Error registrando auditoría:', auditError);
        // No interrumpir el flujo principal por errores de auditoría
      }

      return reply.status(200).send({
        success: true,
        message: 'User updated successfully',
        cambios: cambios.length > 0 ? cambios : ['Sin cambios detectados'],
        user: {
          id: updatedUser.id,
          nombre_completo: updatedUser.nombre_completo,
          correo_electronico: updatedUser.correo_electronico,
          rol_id: (updatedUser as any).rol_id,
          activo: updatedUser.activo,
          created_at: updatedUser.created_at,
        },
      });
    }
  );


}
