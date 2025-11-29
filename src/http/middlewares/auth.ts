import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { fastifyPlugin } from 'fastify-plugin';
import { UnauthorizedError } from '../routes/_errors/unauthorized-error';

export const auth = fastifyPlugin(async (app: FastifyInstance) => {
  // Función de autenticación que verifica el JWT
  async function authenticate(request: FastifyRequest, reply: FastifyReply) {
    try {
      await request.jwtVerify();
    } catch (err) {
      throw new UnauthorizedError('Token inválido o expirado');
    }
  }

  // Decorar la instancia de Fastify con el middleware de autenticación
  app.decorate('authenticate', authenticate);
});

// Extender el tipo de FastifyInstance para incluir el decorador
declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

