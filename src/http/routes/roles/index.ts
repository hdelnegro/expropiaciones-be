import { FastifyInstance } from 'fastify';
import { rolesRoutes } from './roles';
import { roleUsersRoutes } from './role-users';
import { roleFormulariosRoutes } from './roles-formularios';

export async function allRolesRoutes(fastify: FastifyInstance) {
  // Registrar todas las rutas de roles
  await fastify.register(rolesRoutes);
  await fastify.register(roleUsersRoutes);
  await fastify.register(roleFormulariosRoutes);
}
