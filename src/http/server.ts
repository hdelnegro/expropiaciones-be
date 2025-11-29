import { config } from 'dotenv';
config(); // Cargar variables de entorno desde .env

import { fastify } from 'fastify';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import fastifyJwt from '@fastify/jwt';
import fastifyCors from '@fastify/cors';
import fastifyMultipart  from '@fastify/multipart';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { errorHandler } from './error-handler';
import { auth } from './middlewares/auth';
import { authorization } from './middlewares/authorization';
import { testRoute } from './routes/auth/test-get-route';
import { testGetDataRoute } from './routes/auth/test-getData-route';
import { login } from './routes/auth/login';
import { getProfile } from './routes/auth/get-role';
import { logout } from './routes/auth/logout';
import { getPermissions } from './routes/auth/get-permissions';
import { getSimplePermissions } from './routes/auth/get-simple-permissions';
import { getUserFormulariosRoute } from './routes/auth/get-user-formularios';



//health
import { healthRoute } from './routes/health/health';

//roles
import { allRolesRoutes } from './routes/roles/index';

// user
import { createAccount } from './routes/user/create-account';


// sqlserver
import { sqlServerTestInsertRoute } from './routes/sqlserver/test-insert';
// formularios
import { allFormulariosRoutes } from './routes/formularios/index';

const app = fastify({
  bodyLimit: 100 * 1024 * 1024, // 100MB
  requestTimeout: 30 * 60 * 1000, // 30 minutos
}).withTypeProvider<ZodTypeProvider>();

// Configurar límites del servidor para evitar problemas de memoria y conexión
app.server.maxConnections = 1000;
app.server.keepAliveTimeout = 65000; // 65 segundos
app.server.headersTimeout = 66000; // 66 segundos

app.setSerializerCompiler(serializerCompiler);
app.setValidatorCompiler(validatorCompiler);

app.setErrorHandler(errorHandler);

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Next.js SaaS',
      description: 'Full-stack SaaS app with multi-tenancy & RBAC',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  transform: jsonSchemaTransform,
});

app.register(fastifySwaggerUi, {
  routePrefix: '/docs',
});

app.register(fastifyJwt, {
  secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
});

// Registrar middlewares de autenticación y autorización
app.register(auth);
app.register(authorization);


app.register(fastifyCors, {
  origin: true, // Permite todas las origenes en desarrollo
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true
});

// Configurar fastifyMultipart para manejar archivos grandes
app.register(fastifyMultipart, {
  limits: {
    fieldNameSize: 100, // Tamaño máximo del nombre del campo
    fieldSize: 1000000, // Tamaño máximo del valor del campo (1MB)
    fields: 10, // Número máximo de campos no-archivo
    fileSize: 700000000, // Tamaño máximo del archivo (100MB)
    files: 50, // Número máximo de archivos
    headerPairs: 2000, // Número máximo de pares header-key => header-value
  },
  attachFieldsToBody: false, // No adjuntar campos al body automáticamente
  throwFileSizeLimit: false, // No lanzar error si se excede el límite, solo ignorar
});

// Configurar timeouts extendidos para evitar ECONNRESET
app.addHook('onRequest', async (request, reply) => {
  // Extender timeout para requests de subida de archivos
  if (request.url.includes('/upload')) {
    reply.raw.setTimeout(1800000); // 30 minutos para subidas
  }
});
app.register(testRoute);
app.register(login);
app.register(getProfile);
app.register(logout);
app.register(testGetDataRoute);
app.register(getPermissions);
app.register(getSimplePermissions);
app.register(getUserFormulariosRoute);




app.register(createAccount);
app.register(allRolesRoutes);
app.register(healthRoute);
app.register(sqlServerTestInsertRoute);
app.register(allFormulariosRoutes);

app.listen({ port: 3000, host: "0.0.0.0" }).then(() => {
  console.log('HTTP server running!');
});
