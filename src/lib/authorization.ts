import { FastifyRequest, FastifyReply } from 'fastify';
import { ForbiddenError } from '../http/routes/_errors/forbidden-error';
import { AppAbility, Actions, Subjects, createAbilityFor, UserWithRelations } from './abilities';
import { prisma } from './prisma';


// Función helper para obtener el ID del usuario desde el token JWT
export function getCurrentUserId(request: FastifyRequest): number | null {
  try {
    // Verificar si hay un token en el header Authorization
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    // Extraer el token
    const token = authHeader.substring(7);
    
    // Verificar y decodificar el token JWT
    const decoded = request.server.jwt.verify(token) as any;
    
    if (decoded && decoded.sub) {
      return parseInt(decoded.sub);
    }
    
    return null;
  } catch (error) {
    console.error('Error getting user ID from token:', error);
    return null;
  }
}

// Middleware para cargar la habilidad del usuario
export async function loadUserAbility(request: FastifyRequest, reply: FastifyReply) {
  try {
    const userId = getCurrentUserId(request);
    
    console.log('userId por aqui', userId);
    if (!userId) {
      // Si no hay usuario autenticado, continuar sin habilidad
      request.ability = undefined;
      request.user = undefined;
      return;
    }
    
    // Obtener el usuario con sus relaciones
    const user = await prisma.usuarios.findFirst({
      where: {
        id: userId,
        activo: true,
      },
      include: {
        rol: true
      },
    });

    if (!user) {
      return reply.status(403).send({
        ok: false,
        error: 'Usuario no encontrado o inactivo'
      });
    }

    // Crear la habilidad para el usuario
    const ability = await createAbilityFor(user);
    // Asignar al request
    request.ability = ability;
    request.user = user;

    return ability;
  } catch (error) {
    return reply.status(403).send({
      ok: false,
      error: 'Error al cargar permisos del usuario'
    });
  }
}

// Middleware para verificar permisos
export function requirePermission(action: Actions, subject: Subjects) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.ability) {
      return reply.status(403).send({
        ok: false,
        error: 'Habilidades no cargadas'
      });
    }

    const canPerform = request.ability.can(action, subject);
    
    if (!canPerform) {
      return reply.status(403).send({
        ok: false,
        error: `No tienes permisos para ${action} ${subject}`
      });
    }
  };
}

// Middleware para verificar permisos con condiciones específicas
export function requirePermissionWithConditions(
  action: Actions, 
  subject: Subjects, 
  getConditions: (request: FastifyRequest) => any
) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.ability) {
      return reply.status(403).send({
        ok: false,
        error: 'Habilidades no cargadas'
      });
    }

    const conditions = getConditions(request);
    const canPerform = request.ability.can(action, subject, conditions);
    
    if (!canPerform) {
      return reply.status(403).send({
        ok: false,
        error: `No tienes permisos para ${action} ${subject} con las condiciones especificadas`
      });
    }
  };
}

// Helper para verificar permisos en el código
export function checkUserPermission(
  ability: AppAbility,
  action: Actions,
  subject: Subjects,
  conditions?: any
): boolean {
  return ability.can(action, subject, conditions);
}

// Helper para obtener condiciones de filtrado para consultas Prisma
export function getFilterConditions(
  ability: AppAbility,
  action: Actions,
  subject: Subjects
): any {
  const rules = ability.rulesFor(action, subject);
  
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
}
