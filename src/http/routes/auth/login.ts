import { prisma } from '@/lib/prisma';
import { compare } from 'bcryptjs';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { BadRequestError } from '../_errors/bad-request-error';
import { UnauthorizedError } from '../_errors/unauthorized-error';

export async function login(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .post(
      '/auth/login',
      {
        schema: {
          tags: ['Authentication'],
          summary: 'User login',
          description: 'Authenticate user with email and password',
          body: z.object({
            correo_electronico: z.string().email('Invalid email format'),
            password: z.string().min(6, 'Password must be at least 6 characters'),
          }),
          response: {
            200: z.object({
              success: z.boolean(),
              message: z.string(),
              user: z.object({
                id: z.number(),
                nombre_completo: z.string().nullable(),
                correo_electronico: z.string().nullable(),
                rol_id: z.number(),
                activo: z.boolean(),
              }),
              token: z.string(),
            }),
            400: z.object({
              message: z.string(),
            }),
            401: z.object({
              message: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        const { correo_electronico, password } = request.body;

        // Find user by email
        const user = await prisma.usuarios.findUnique({
          where: { correo_electronico },
          include: {
            rol: true
          },
        });

        if (!user) {
          throw new UnauthorizedError('Invalid credentials');
        }

        // Check if user is active
        if (!user.activo) {
          throw new UnauthorizedError('Account is deactivated');
        }

        // Check if user has a password set
        if (!user.password) {
          throw new UnauthorizedError('Password not set. Please contact administrator.');
        }

        // Verify password
        const isPasswordValid = await compare(password, user.password);

        console.log('password', password);
        console.log('user.password', user.password);
        console.log('isPasswordValid', isPasswordValid);
        if (!isPasswordValid) {
          throw new UnauthorizedError('Invalid credentials');
        }

        // Generate JWT token
        const token = app.jwt.sign(
          {
            sub: user.id.toString(),
            email: user.correo_electronico,
            rol_id: user.rol_id
          },
          {
            expiresIn: '7d', // Token expires in 7 days
          }
        );

        return reply.status(200).send({
          success: true,
          message: 'Login successful',
          user: {
            id: user.id,
            nombre_completo: user.nombre_completo,
            correo_electronico: user.correo_electronico,
            rol_id: user.rol_id,
            activo: user.activo,
          },
          token,
        });
      }
    );
}
