import type { FastifyInstance } from 'fastify';
import { fastifyPlugin } from 'fastify-plugin';
import { loadUserAbility, requirePermission, requirePermissionWithConditions } from '@/lib/authorization';
import { Actions, Subjects } from '@/lib/abilities';

export const authorization = fastifyPlugin(async (app: FastifyInstance) => {
  // Registrar el middleware de carga de habilidades
  app.addHook('preHandler', loadUserAbility);

  // Helper para registrar rutas con autorización
  app.decorate('authorize', {
    // Decorador para verificar permisos simples
    require: (action: Actions, subject: Subjects) => {
      return requirePermission(action, subject);
    },
    
    // Decorador para verificar permisos con condiciones
    requireWithConditions: (
      action: Actions, 
      subject: Subjects, 
      getConditions: (request: any) => any
    ) => {
      return requirePermissionWithConditions(action, subject, getConditions);
    }
  });

  // Helper para verificar permisos en el código
  app.decorate('checkPermission', (request: any, action: Actions, subject: Subjects, conditions?: any) => {
    if (!request.ability) {
      throw new Error('Habilidades no cargadas');
    }
    return request.ability.can(action, subject, conditions);
  });

  // Helper para obtener condiciones de filtrado
  app.decorate('getFilterConditions', (request: any, action: Actions, subject: Subjects) => {
    if (!request.ability) {
      throw new Error('Habilidades no cargadas');
    }
    
    const rules = request.ability.rulesFor(action, subject);
    
    if (rules.length === 0) {
      return { id: -1 }; // Condición que nunca se cumple
    }

    // Filtrar solo las reglas que tienen condiciones específicas
    const rulesWithConditions = rules.filter(rule => rule.conditions && Object.keys(rule.conditions).length > 0);
    
    // Si no hay reglas con condiciones específicas, significa que el usuario puede acceder a todos los registros
    if (rulesWithConditions.length === 0) {
      return {}; // Sin filtros adicionales
    }

    const conditions = rulesWithConditions.map(rule => rule.conditions);
    
    if (conditions.length === 1) {
      return conditions[0];
    }

    return { OR: conditions };
  });
});

// Extender el tipo de FastifyInstance para incluir los decoradores
declare module 'fastify' {
  interface FastifyInstance {
    authorize: {
      require: (action: Actions, subject: Subjects) => any;
      requireWithConditions: (action: Actions, subject: Subjects, getConditions: (request: any) => any) => any;
    };
    checkPermission: (request: any, action: Actions, subject: Subjects, conditions?: any) => boolean;
    getFilterConditions: (request: any, action: Actions, subject: Subjects) => any;
  }
}
