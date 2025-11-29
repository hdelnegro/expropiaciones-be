import { FastifyInstance } from 'fastify';
import { formulariosRoutes } from './formularios';

export async function allFormulariosRoutes(fastify: FastifyInstance) {
  // Registrar todas las rutas de formularios
  await fastify.register(formulariosRoutes);
}


