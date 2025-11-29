import { FastifyInstance } from 'fastify';
import { prisma } from '@/lib/prisma';
import { checkUserPermission, getFilterConditions } from '@/lib/authorization';

// Ejemplos de cómo usar CASL en diferentes escenarios

export async function caslUsageExamples(fastify: FastifyInstance) {
  
  // Ejemplo 1: Verificación de permisos en el código
  fastify.get('/ejemplo-verificacion-permisos', {
    preHandler: [fastify.authorize.require('read', 'proyectos')]
  }, async (request, reply) => {
    // Verificar si el usuario puede leer proyectos
    const canReadProjects = fastify.checkPermission(request, 'read', 'proyectos');
    
    if (!canReadProjects) {
      return reply.status(403).send({
        success: false,
        message: 'No tienes permisos para leer proyectos'
      });
    }

    // Verificar permisos con condiciones específicas
    const canReadSpecificProject = fastify.checkPermission(
      request, 
      'read', 
      'proyectos', 
      { division_id: request.user?.division_id }
    );

    return {
      canReadProjects,
      canReadSpecificProject,
      user: request.user
    };
  });

  // Ejemplo 2: Filtrado automático de datos basado en permisos
  fastify.get('/ejemplo-filtrado-automatico', {
    preHandler: [fastify.authorize.require('read', 'documentos')]
  }, async (request) => {
    // Obtener condiciones de filtrado automáticas
    const filterConditions = fastify.getFilterConditions(request, 'read', 'documentos');
    
    // Aplicar filtros automáticamente a la consulta
    const documentos = await prisma.documentos.findMany({
      where: {
        eliminado: false,
        ...filterConditions
      },
      include: {
        proyecto: true,
        carpeta: true
      }
    });

    return {
      success: true,
      data: documentos,
      appliedFilters: filterConditions
    };
  });

  // Ejemplo 3: Verificación de permisos para operaciones específicas
  fastify.post('/ejemplo-operacion-especifica', {
    preHandler: [fastify.authorize.require('create', 'documentos')]
  }, async (request, reply) => {
    const { proyecto_id, carpeta_id } = request.body;

    // Verificar si puede crear documentos en este proyecto específico
    const canCreateInProject = fastify.checkPermission(
      request,
      'create',
      'documentos',
      { proyecto: { id: proyecto_id } }
    );

    if (!canCreateInProject) {
      return reply.status(403).send({
        success: false,
        message: 'No tienes permisos para crear documentos en este proyecto'
      });
    }

    // Verificar si puede crear documentos en esta carpeta específica
    const canCreateInFolder = fastify.checkPermission(
      request,
      'create',
      'documentos',
      { carpeta: { id: carpeta_id } }
    );

    if (!canCreateInFolder) {
      return reply.status(403).send({
        success: false,
        message: 'No tienes permisos para crear documentos en esta carpeta'
      });
    }

    // Proceder con la creación del documento
    // ... lógica de creación ...

    return {
      success: true,
      message: 'Documento creado exitosamente'
    };
  });

  // Ejemplo 4: Middleware personalizado con condiciones complejas
  fastify.get('/ejemplo-condiciones-complejas', {
    preHandler: [
      fastify.authorize.requireWithConditions(
        'read',
        'proyectos',
        (request) => ({
          OR: [
            { creado_por: request.user?.id },
            { division_id: request.user?.division_id },
            { departamento_id: request.user?.departamento_id }
          ]
        })
      )
    ]
  }, async (request) => {
    // Este endpoint solo mostrará proyectos que el usuario puede ver
    // basado en las condiciones personalizadas
    const proyectos = await prisma.proyectos.findMany({
      where: {
        eliminado: false,
        // Las condiciones se aplican automáticamente por el middleware
      }
    });

    return {
      success: true,
      data: proyectos
    };
  });

  // Ejemplo 5: Verificación de permisos en tiempo real
  fastify.get('/ejemplo-permisos-tiempo-real', {
    preHandler: [fastify.authorize.require('read', 'usuarios')]
  }, async (request) => {
    const userId = request.user?.id;
    
    // Verificar diferentes tipos de permisos
    const permissions = {
      canReadUsers: fastify.checkPermission(request, 'read', 'usuarios'),
      canReadUsersInDivision: fastify.checkPermission(
        request, 
        'read', 
        'usuarios', 
        { division_id: request.user?.division_id }
      ),
      canReadUsersInDepartment: fastify.checkPermission(
        request, 
        'read', 
        'usuarios', 
        { departamento_id: request.user?.departamento_id }
      ),
      canCreateProjects: fastify.checkPermission(request, 'create', 'proyectos'),
      canManageAll: fastify.checkPermission(request, 'manage', 'all')
    };

    return {
      success: true,
      user: {
        id: request.user?.id,
        nombre: request.user?.nombre_completo,
        perfil: request.user?.perfil?.nombre,
        division: request.user?.division?.nombre,
        departamento: request.user?.departamento?.nombre
      },
      permissions
    };
  });

  // Ejemplo 6: Filtrado dinámico basado en el contexto del usuario
  fastify.get('/ejemplo-filtrado-dinamico', {
    preHandler: [fastify.authorize.require('read', 'alertas')]
  }, async (request) => {
    // Obtener condiciones de filtrado para alertas
    const alertaFilters = fastify.getFilterConditions(request, 'read', 'alertas');
    
    // Obtener condiciones de filtrado para proyectos relacionados
    const proyectoFilters = fastify.getFilterConditions(request, 'read', 'proyectos');
    
    const alertas = await prisma.alertas.findMany({
      where: {
        activa: true,
        ...alertaFilters
      },
      include: {
        proyecto: {
          where: proyectoFilters
        },
        asignado: true,
        creador: true
      }
    });

    return {
      success: true,
      data: alertas,
      appliedFilters: {
        alertas: alertaFilters,
        proyectos: proyectoFilters
      }
    };
  });

  // Ejemplo 7: Verificación de permisos para operaciones de actualización
  fastify.put('/ejemplo-actualizacion-con-permisos/:id', {
    preHandler: [fastify.authorize.require('update', 'proyectos')]
  }, async (request, reply) => {
    const { id } = request.params;
    const updateData = request.body;

    // Verificar si puede actualizar este proyecto específico
    const canUpdateProject = fastify.checkPermission(
      request,
      'update',
      'proyectos',
      { id: parseInt(id) }
    );

    if (!canUpdateProject) {
      return reply.status(403).send({
        success: false,
        message: 'No tienes permisos para actualizar este proyecto'
      });
    }

    // Verificar permisos específicos para campos sensibles
    if (updateData.division_id && updateData.division_id !== request.user?.division_id) {
      const canChangeDivision = fastify.checkPermission(
        request,
        'manage',
        'proyectos'
      );

      if (!canChangeDivision) {
        return reply.status(403).send({
          success: false,
          message: 'No tienes permisos para cambiar la división del proyecto'
        });
      }
    }

    // Proceder con la actualización
    const proyectoActualizado = await prisma.proyectos.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    return {
      success: true,
      data: proyectoActualizado
    };
  });
}
