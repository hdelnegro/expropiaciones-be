"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var fastify_1 = require("fastify");
var swagger_1 = require("@fastify/swagger");
var swagger_ui_1 = require("@fastify/swagger-ui");
var jwt_1 = require("@fastify/jwt");
var cors_1 = require("@fastify/cors");
var multipart_1 = require("@fastify/multipart");
var fastify_type_provider_zod_1 = require("fastify-type-provider-zod");
var error_handler_1 = require("./error-handler");
//import { auth } from './middlewares/auth';
var authorization_1 = require("./middlewares/authorization");
var test_get_route_1 = require("./routes/auth/test-get-route");
var test_getData_route_1 = require("./routes/auth/test-getData-route");
var login_1 = require("./routes/auth/login");
var get_role_1 = require("./routes/auth/get-role");
var logout_1 = require("./routes/auth/logout");
var get_permissions_1 = require("./routes/auth/get-permissions");
var get_simple_permissions_1 = require("./routes/auth/get-simple-permissions");
var manage_user_permissions_1 = require("./routes/auth/manage-user-permissions");
// user
var create_account_1 = require("./routes/user/create-account");
// resources
//import { uploadFile } from './routes/resources/upload-file';
//import { deleteFile } from './routes/resources/delete-file';
//import { downloadFile } from './routes/resources/download-file';
//import { getTree } from './routes/resources/get-tree';
// etapas
var index_1 = require("./routes/etapas/index");
var etapas_tipo_1 = require("./routes/etapas/etapas-tipo");
// provincias
var provincias_1 = require("./routes/provincias/provincias");
// comunas
var comunas_1 = require("./routes/comunas/comunas");
// regiones
var regiones_1 = require("./routes/regiones/regiones");
// tipos obra
var tipos_obra_1 = require("./routes/tipos-obra/tipos-obra");
// tipos iniciativas
var tipos_iniciativas_1 = require("./routes/tipos-iniciativas/tipos-iniciativas");
//proyectos
var proyectos_1 = require("./routes/proyectos/proyectos");
//carpetas
var carpetas_1 = require("./routes/carpetas/carpetas");
//documentos
var documentos_1 = require("./routes/documentos/documentos");
//busqueda
var busqueda_1 = require("./routes/busqueda/busqueda");
//health
var health_1 = require("./routes/health/health");
//roles
var index_2 = require("./routes/roles/index");
//permisos
var index_3 = require("./routes/permisos/index");
//organizaciones
var organizaciones_1 = require("./routes/organizaciones/organizaciones");
//tareas
var tareas_1 = require("./routes/tareas/tareas");
//auditoria
var audit_routes_1 = require("./routes/audit/audit-routes");
var app = (0, fastify_1.fastify)({
    bodyLimit: 100 * 1024 * 1024, // 100MB
    requestTimeout: 30 * 60 * 1000, // 30 minutos
}).withTypeProvider();
// Configurar límites del servidor para evitar problemas de memoria y conexión
app.server.maxConnections = 1000;
app.server.keepAliveTimeout = 65000; // 65 segundos
app.server.headersTimeout = 66000; // 66 segundos
app.setSerializerCompiler(fastify_type_provider_zod_1.serializerCompiler);
app.setValidatorCompiler(fastify_type_provider_zod_1.validatorCompiler);
app.setErrorHandler(error_handler_1.errorHandler);
app.register(swagger_1.default, {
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
    transform: fastify_type_provider_zod_1.jsonSchemaTransform,
});
app.register(swagger_ui_1.default, {
    routePrefix: '/docs',
});
app.register(jwt_1.default, {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
});
// Registrar middlewares de autenticación y autorización
//app.register(auth);
app.register(authorization_1.authorization);
app.register(cors_1.default, {
    origin: true, // Permite todas las origenes en desarrollo
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true
});
// Configurar fastifyMultipart para manejar archivos grandes
app.register(multipart_1.default, {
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
app.addHook('onRequest', function (request, reply) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        // Extender timeout para requests de subida de archivos
        if (request.url.includes('/upload')) {
            reply.raw.setTimeout(1800000); // 30 minutos para subidas
        }
        return [2 /*return*/];
    });
}); });
app.register(test_get_route_1.testRoute);
app.register(login_1.login);
app.register(get_role_1.getProfile);
app.register(logout_1.logout);
app.register(test_getData_route_1.testGetDataRoute);
app.register(get_permissions_1.getPermissions);
app.register(get_simple_permissions_1.getSimplePermissions);
app.register(manage_user_permissions_1.getUserPermissions);
app.register(manage_user_permissions_1.createUserPermission);
app.register(manage_user_permissions_1.updateUserPermission);
app.register(manage_user_permissions_1.deleteUserPermission);
app.register(manage_user_permissions_1.getAllUserPermissions);
app.register(create_account_1.createAccount);
//app.register(deleteFile);
//app.register(downloadFile);
app.register(index_1.etapasAllRoutes);
app.register(etapas_tipo_1.etapasTipoRoutes);
app.register(provincias_1.provinciaRoutes);
app.register(comunas_1.comunaRoutes);
app.register(regiones_1.regionesRoutes);
app.register(tipos_obra_1.tiposObraRoutes);
app.register(tipos_iniciativas_1.tiposIniciativas);
app.register(proyectos_1.proyectosRoutes);
app.register(carpetas_1.carpetasRoutes);
app.register(documentos_1.documentosRoutes);
app.register(busqueda_1.busquedaRoutes);
app.register(index_2.allRolesRoutes);
app.register(index_3.allPermisosRoutes);
app.register(organizaciones_1.organizacionesRoutes);
app.register(tareas_1.tareasRoutes);
app.register(audit_routes_1.auditRoutes);
app.register(health_1.healthRoute);
app.listen({ port: 3000, host: "0.0.0.0" }).then(function () {
    console.log('HTTP server running!');
});
