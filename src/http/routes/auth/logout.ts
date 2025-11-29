import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';

export async function logout(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .post(
      '/auth/logout',
      {
        schema: {
          tags: ['Authentication'],
          summary: 'User logout',
          description: 'Logout the authenticated user (client-side token removal)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              success: z.boolean(),
              message: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        // Since we're using stateless JWT tokens, logout is handled client-side
        // by removing the token from storage. This endpoint is mainly for
        // documentation and potential future server-side token blacklisting.
        
        return reply.status(200).send({
          success: true,
          message: 'Logout successful. Please remove the token from client storage.',
        });
      }
    );
}
