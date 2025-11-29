import type { FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import { BadRequestError } from './routes/_errors/bad-request-error';
import { UnauthorizedError } from './routes/_errors/unauthorized-error';
import { ForbiddenError } from './routes/_errors/forbidden-error';

type FastifyErrorHandler = FastifyInstance['errorHandler'];

export const errorHandler: FastifyErrorHandler = (error, request, reply) => {
  // Handle Fastify validation errors
  if (error.code === 'FST_ERR_VALIDATION') {
    const validationErrors = error.validation?.map(err => ({
      field: err.instancePath?.replace('/', '') || 'unknown',
      message: err.message,
      received: err.params?.received,
      expected: err.params?.expected
    })) || [];

    return reply.status(400).send({
      success: false,
      message: 'Validation error',
      errors: validationErrors,
      details: error.validation
    });
  }

  if (error instanceof ZodError) {
    return reply.status(400).send({
      success: false,
      message: 'Validation error',
      errors: error.flatten().fieldErrors,
    });
  }

  if (error instanceof BadRequestError) {
    return reply.status(400).send({
      success: false,
      message: error.message,
    });
  }

  if (error instanceof UnauthorizedError) {
    return reply.status(401).send({
      success: false,
      message: error.message,
    });
  }

  if (error instanceof ForbiddenError) {
    return reply.status(403).send({
      success: false,
      message: error.message,
    });
  }

  console.error(error);

  // send error to some observability platform
  // like Sentry or Datadog
  
  return reply.status(500).send({
    success: false,
    message: 'Internal server error',
  });
};
