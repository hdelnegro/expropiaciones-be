import { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { prisma } from '@/lib/prisma';
import { BadRequestError } from '../_errors/bad-request-error';
import { NotFoundError } from '../_errors/not-found-error';
import { ForbiddenError } from '../_errors/forbidden-error';
import { registrarAuditoria } from '@/lib/audit-helper';

export async function roleFormulariosRoutes(fastify: FastifyInstance) {
  fastify.withTypeProvider<ZodTypeProvider>()
    // GET /roles/:id/formularios - Obtener formularios asignados a un rol
    .get('/roles/:id/formularios', {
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
        summary: 'Obtener formularios de un rol',
        description: 'Retorna todos los formularios. Los que tienen asignación al rol muestran su estado activo y tipo de acceso reales. Los que no tienen asignación se muestran con activo: false y tipo_acceso: null.',
        params: z.object({
          id: z.string().transform(val => parseInt(val))
        }),
        querystring: z.object({
          page: z.string().optional().default('1'),
          limit: z.string().optional().default('10'),
          search: z.string().optional(),
          tipo_acceso: z.enum(['lectura', 'escritura']).optional(),
          activo: z.enum(['true', 'false']).optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.array(z.object({
              id: z.number(),
              formulario_id: z.number(),
              titulo: z.string(),
              descripcion: z.string().nullable(),
              tipo_acceso: z.string().nullable(),
              activo: z.boolean(),
              created_at: z.date(),
              updated_at: z.date()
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
      const { page, limit, search, tipo_acceso, activo } = request.query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;

      // Verificar si el rol existe
      const role = await prisma.roles.findFirst({
        where: { id, eliminado: false }
      });

      if (!role) {
        throw new NotFoundError('Rol no encontrado');
      }

      // Construir condiciones de filtrado para formularios
      const formularioWhereConditions: any = {};
      
      if (search) {
        formularioWhereConditions.OR = [
          { titulo: { contains: search, mode: 'insensitive' } },
          { descripcion: { contains: search, mode: 'insensitive' } }
        ];
      }

      // Obtener todos los formularios (con filtros de búsqueda si aplican)
      const todosLosFormularios = await prisma.formularios.findMany({
        where: formularioWhereConditions,
        select: {
          id: true,
          titulo: true,
          descripcion: true,
          created_at: true,
          updated_at: true
        },
        orderBy: { created_at: 'desc' }
      });

      // Obtener todas las asignaciones del rol (sin filtros para tener el mapeo completo)
      const asignaciones = await prisma.rol_formularios.findMany({
        where: { rol_id: id },
        select: {
          id: true,
          formulario_id: true,
          tipo_acceso: true,
          activo: true,
          created_at: true,
          updated_at: true
        }
      });

      // Crear un mapa de formulario_id -> asignación para búsqueda rápida
      const asignacionesMap = new Map(
        asignaciones.map(a => [a.formulario_id, a])
      );

      // Combinar todos los formularios con sus asignaciones (o crear objeto virtual si no tienen asignación)
      let formulariosCombinados = todosLosFormularios.map(formulario => {
        const asignacion = asignacionesMap.get(formulario.id);
        
        if (asignacion) {
          // Formulario tiene asignación, usar datos reales
          return {
            id: asignacion.id,
            formulario_id: formulario.id,
            titulo: formulario.titulo,
            descripcion: formulario.descripcion,
            tipo_acceso: asignacion.tipo_acceso,
            activo: asignacion.activo,
            created_at: asignacion.created_at,
            updated_at: asignacion.updated_at
          };
        } else {
          // Formulario no tiene asignación, marcar como activo: false
          return {
            id: -formulario.id, // ID negativo temporal para identificar que no tiene asignación
            formulario_id: formulario.id,
            titulo: formulario.titulo,
            descripcion: formulario.descripcion,
            tipo_acceso: null,
            activo: false,
            created_at: formulario.created_at,
            updated_at: formulario.updated_at
          };
        }
      });

      // Aplicar filtros de tipo_acceso y activo si están presentes
      if (tipo_acceso) {
        formulariosCombinados = formulariosCombinados.filter(f => 
          f.tipo_acceso === tipo_acceso
        );
      }

      if (activo !== undefined) {
        const activoBool = activo === 'true';
        formulariosCombinados = formulariosCombinados.filter(f => 
          f.activo === activoBool
        );
      }

      // Aplicar paginación manualmente
      const total = formulariosCombinados.length;
      const formulariosPaginados = formulariosCombinados.slice(offset, offset + limitNum);

      return reply.status(200).send({
        success: true,
        message: 'Formularios del rol obtenidos exitosamente',
        data: formulariosPaginados,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          total_pages: Math.ceil(total / limitNum)
        }
      });
    })

    // POST /roles/:rolId/formularios - Asignar y remover formularios a un rol
    .post('/roles/:rolId/formularios', {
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
        summary: 'Asignar y remover formularios de un rol',
        description: 'Asigna y/o remueve formularios de un rol. Puede recibir formularios para asignar y formularios para remover en una sola operación.',
        params: z.object({
          rolId: z.string().transform(val => parseInt(val))
        }),
        body: z.object({
          formularios: z.array(z.object({
            formulario_id: z.number(),
            tipo_acceso: z.enum(['lectura', 'escritura']),
            activo: z.boolean().optional().default(true)
          })).optional(),
          formularios_remover: z.array(z.number()).optional()
        }).refine(
          (data) => 
            (data.formularios && data.formularios.length > 0) || 
            (data.formularios_remover && data.formularios_remover.length > 0),
          {
            message: 'Debe enviar al menos un formulario para asignar o remover'
          }
        ),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              asignados: z.number(),
              removidos: z.number(),
              formularios_asignados: z.array(z.object({
                id: z.number(),
                rol_id: z.number(),
                formulario_id: z.number(),
                tipo_acceso: z.string(),
                activo: z.boolean(),
                created_at: z.date(),
                updated_at: z.date()
              })),
              formularios_removidos: z.array(z.number())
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
      const { rolId } = request.params;
      const { formularios = [], formularios_remover = [] } = request.body;

      // Verificar si el rol existe
      const role = await prisma.roles.findFirst({
        where: { id: rolId, eliminado: false }
      });

      if (!role) {
        throw new NotFoundError('Rol no encontrado');
      }

      // Validar formularios a asignar
      if (formularios.length > 0) {
        // Verificar que todos los formularios existen
        const formularioIds = formularios.map(f => f.formulario_id);
        const formulariosExistentes = await prisma.formularios.findMany({
          where: { id: { in: formularioIds } },
          select: { id: true }
        });

        if (formulariosExistentes.length !== formularioIds.length) {
          throw new NotFoundError('Uno o más formularios no existen');
        }

        // Verificar si ya existen asignaciones
        const asignacionesExistentes = await prisma.rol_formularios.findMany({
          where: {
            rol_id: rolId,
            formulario_id: { in: formularioIds }
          }
        });

        if (asignacionesExistentes.length > 0) {
          const idsExistentes = asignacionesExistentes.map(a => a.formulario_id);
          throw new BadRequestError(
            `Los formularios con IDs ${idsExistentes.join(', ')} ya están asignados a este rol`
          );
        }
      }

      // Validar formularios a remover y obtener sus IDs de asignación
      let asignacionesParaRemover: Array<{ id: number; formulario_id: number }> = [];
      if (formularios_remover.length > 0) {
        const asignacionesEncontradas = await prisma.rol_formularios.findMany({
          where: {
            rol_id: rolId,
            formulario_id: { in: formularios_remover }
          },
          select: {
            id: true,
            formulario_id: true
          }
        });

        if (asignacionesEncontradas.length === 0) {
          throw new NotFoundError('No se encontraron asignaciones para remover');
        }

        // Verificar que todos los IDs solicitados existen
        const idsParaRemover = asignacionesEncontradas.map(a => a.formulario_id);
        const idsNoEncontrados = formularios_remover.filter(id => !idsParaRemover.includes(id));
        
        if (idsNoEncontrados.length > 0) {
          throw new NotFoundError(
            `Los formularios con IDs ${idsNoEncontrados.join(', ')} no están asignados a este rol`
          );
        }

        asignacionesParaRemover = asignacionesEncontradas;
      }

      // Ejecutar ambas operaciones en una sola transacción
      const resultados = await prisma.$transaction(async (tx) => {
        const asignados = [];
        const removidos = [];

        // Crear asignaciones
        if (formularios.length > 0) {
          const asignacionesData = formularios.map(f => ({
            rol_id: rolId,
            formulario_id: f.formulario_id,
            tipo_acceso: f.tipo_acceso,
            activo: f.activo ?? true
          }));

          for (const data of asignacionesData) {
            const nuevaAsignacion = await tx.rol_formularios.create({ data });
            asignados.push(nuevaAsignacion);
          }
        }

        // Remover asignaciones usando los IDs validados previamente
        if (asignacionesParaRemover.length > 0) {
          for (const asignacion of asignacionesParaRemover) {
            await tx.rol_formularios.delete({
              where: { id: asignacion.id }
            });
            removidos.push(asignacion.formulario_id);
          }
        }

        return { asignados, removidos };
      });

      // Registrar auditoría
      try {
        const usuarioAuditor = (request as any).user?.id || 1;
        const acciones = [];
        if (resultados.asignados.length > 0) {
          acciones.push(`${resultados.asignados.length} formularios asignados`);
        }
        if (resultados.removidos.length > 0) {
          acciones.push(`${resultados.removidos.length} formularios removidos`);
        }
        
        await registrarAuditoria(
          usuarioAuditor,
          'gestionar_formularios_rol',
          'roles',
          rolId,
          `${acciones.join(', ')} al rol "${role.nombre}"`
        );
      } catch (auditError) {
        console.error('Error registrando auditoría:', auditError);
      }

      const mensaje = [];
      if (resultados.asignados.length > 0) {
        mensaje.push(`${resultados.asignados.length} formularios asignados`);
      }
      if (resultados.removidos.length > 0) {
        mensaje.push(`${resultados.removidos.length} formularios removidos`);
      }

      return reply.status(200).send({
        success: true,
        message: `${mensaje.join(' y ')} exitosamente`,
        data: {
          asignados: resultados.asignados.length,
          removidos: resultados.removidos.length,
          formularios_asignados: resultados.asignados,
          formularios_removidos: resultados.removidos
        }
      });
    })

    // PUT /roles/:rolId/formularios/:formId - Actualizar asignación de formulario
    .put('/roles/:rolId/formularios/:formId', {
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
        summary: 'Actualizar asignación de formulario a rol',
        description: 'Actualiza el tipo de acceso o estado activo de un formulario asignado a un rol.',
        params: z.object({
          rolId: z.string().transform(val => parseInt(val)),
          formId: z.string().transform(val => parseInt(val))
        }),
        body: z.object({
          tipo_acceso: z.enum(['lectura', 'escritura']).optional(),
          activo: z.boolean().optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              id: z.number(),
              rol_id: z.number(),
              formulario_id: z.number(),
              tipo_acceso: z.string(),
              activo: z.boolean(),
              created_at: z.date(),
              updated_at: z.date()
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
      const { rolId, formId } = request.params;
      const { tipo_acceso, activo } = request.body;

      // Validar que al menos un campo esté presente
      if (tipo_acceso === undefined && activo === undefined) {
        throw new BadRequestError('Debe proporcionar al menos tipo_acceso o activo para actualizar');
      }

      // Verificar que la asignación existe
      const asignacion = await prisma.rol_formularios.findFirst({
        where: {
          rol_id: rolId,
          formulario_id: formId
        }
      });

      if (!asignacion) {
        throw new NotFoundError('Asignación de formulario no encontrada');
      }

      // Preparar datos para actualizar
      const updateData: any = {};
      if (tipo_acceso !== undefined) updateData.tipo_acceso = tipo_acceso;
      if (activo !== undefined) updateData.activo = activo;

      // Actualizar la asignación
      const asignacionActualizada = await prisma.rol_formularios.update({
        where: { id: asignacion.id },
        data: updateData
      });

      // Registrar auditoría
      try {
        const usuarioAuditor = (request as any).user?.id || 1;
        const cambios = [];
        if (tipo_acceso !== undefined && tipo_acceso !== asignacion.tipo_acceso) {
          cambios.push(`Tipo de acceso: ${asignacion.tipo_acceso} → ${tipo_acceso}`);
        }
        if (activo !== undefined && activo !== asignacion.activo) {
          cambios.push(`Activo: ${asignacion.activo} → ${activo}`);
        }
        
        if (cambios.length > 0) {
          await registrarAuditoria(
            usuarioAuditor,
            'actualizar_formulario_rol',
            'roles',
            rolId,
            `Asignación de formulario actualizada: ${cambios.join(', ')}`
          );
        }
      } catch (auditError) {
        console.error('Error registrando auditoría:', auditError);
      }

      return reply.status(200).send({
        success: true,
        message: 'Asignación de formulario actualizada exitosamente',
        data: asignacionActualizada
      });
    })


    // GET /formularios/:id/roles - Obtener roles asignados a un formulario
    .get('/formularios/:id/roles', {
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
        tags: ['Formularios'],
        summary: 'Obtener roles con acceso a un formulario',
        description: 'Retorna todos los roles que tienen acceso a un formulario específico.',
        params: z.object({
          id: z.string().transform(val => parseInt(val))
        }),
        querystring: z.object({
          page: z.string().optional().default('1'),
          limit: z.string().optional().default('10'),
          tipo_acceso: z.enum(['lectura', 'escritura']).optional(),
          activo: z.enum(['true', 'false']).optional()
        }),
        response: {
          200: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.array(z.object({
              id: z.number(),
              rol_id: z.number(),
              nombre_rol: z.string(),
              descripcion_rol: z.string().nullable(),
              tipo_acceso: z.string(),
              activo: z.boolean(),
              created_at: z.date(),
              updated_at: z.date()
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
      const { page, limit, tipo_acceso, activo } = request.query;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;

      // Verificar si el formulario existe
      const formulario = await prisma.formularios.findUnique({
        where: { id }
      });

      if (!formulario) {
        throw new NotFoundError('Formulario no encontrado');
      }

      // Construir condiciones de filtrado
      const whereConditions: any = { formulario_id: id };
      
      if (tipo_acceso) {
        whereConditions.tipo_acceso = tipo_acceso;
      }

      if (activo !== undefined) {
        whereConditions.activo = activo === 'true';
      }

      // Filtrar roles no eliminados
      whereConditions.rol = {
        eliminado: false
      };

      // Obtener roles con paginación
      const [roles, total] = await Promise.all([
        prisma.rol_formularios.findMany({
          where: whereConditions,
          skip: offset,
          take: limitNum,
          orderBy: { created_at: 'desc' },
          include: {
            rol: {
              select: {
                id: true,
                nombre: true,
                descripcion: true
              }
            }
          }
        }),
        prisma.rol_formularios.count({ where: whereConditions })
      ]);

      const formattedRoles = roles.map(rf => ({
        id: rf.id,
        rol_id: rf.rol.id,
        nombre_rol: rf.rol.nombre,
        descripcion_rol: rf.rol.descripcion,
        tipo_acceso: rf.tipo_acceso,
        activo: rf.activo,
        created_at: rf.created_at,
        updated_at: rf.updated_at
      }));

      return reply.status(200).send({
        success: true,
        message: 'Roles del formulario obtenidos exitosamente',
        data: formattedRoles,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          total_pages: Math.ceil(total / limitNum)
        }
      });
    });
}
