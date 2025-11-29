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
exports.getPermissions = getPermissions;
var zod_1 = require("zod");
var prisma_1 = require("@/lib/prisma");
var authorization_1 = require("@/lib/authorization");
// Define Zod enums for the schema
var ActionsEnum = zod_1.default.enum(['create', 'read', 'update', 'delete', 'manage']);
var SubjectsEnum = zod_1.default.enum(['usuarios', 'proyectos', 'documentos', 'carpetas', 'etapas_registro', 'etapas_tipo', 'organizaciones', 'alertas', 'concesiones', 'empresas', 'asesores', 'carpetas_permisos', 'usuarios_carpetas', 'organizacion_carpetas', 'roles', 'tareas', 'all']);
// Endpoint para obtener permisos raw de la tabla rol_permisos
function getPermissions(app) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            app
                .withTypeProvider()
                .get('/permissions', {
                schema: {
                    tags: ['Auth'],
                    summary: 'Get raw user permissions from rol_permisos table',
                    description: 'Returns raw permissions for the authenticated user directly from the rol_permisos table',
                    security: [{ bearerAuth: [] }],
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            data: zod_1.default.object({
                                userId: zod_1.default.number(),
                                rolId: zod_1.default.number(),
                                rolNombre: zod_1.default.string(),
                                permissions: zod_1.default.array(zod_1.default.object({
                                    action: zod_1.default.string(),
                                    subject: zod_1.default.string(),
                                    canPerform: zod_1.default.boolean()
                                })),
                                resources: zod_1.default.record(zod_1.default.string(), zod_1.default.object({
                                    canCreate: zod_1.default.boolean(),
                                    canRead: zod_1.default.boolean(),
                                    canUpdate: zod_1.default.boolean(),
                                    canDelete: zod_1.default.boolean(),
                                    canManage: zod_1.default.boolean()
                                }))
                            })
                        }),
                        401: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        }),
                        403: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        }),
                        500: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        })
                    }
                }
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var userId, user, rolPermisos, permisosFormateados, resources_1, allSubjects, error_1;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 3, , 4]);
                            userId = (0, authorization_1.getCurrentUserId)(request);
                            if (!userId) {
                                return [2 /*return*/, reply.status(401).send({
                                        success: false,
                                        message: 'Usuario no autenticado'
                                    })];
                            }
                            return [4 /*yield*/, prisma_1.prisma.usuarios.findFirst({
                                    where: {
                                        id: userId,
                                        activo: true,
                                    },
                                    include: {
                                        rol: true,
                                    },
                                })];
                        case 1:
                            user = _a.sent();
                            if (!user) {
                                return [2 /*return*/, reply.status(403).send({
                                        success: false,
                                        message: 'Usuario no encontrado o inactivo'
                                    })];
                            }
                            return [4 /*yield*/, prisma_1.prisma.rol_permisos.findMany({
                                    where: {
                                        rol_id: user.rol_id,
                                        activo: true,
                                    },
                                    include: {
                                        permiso: true,
                                    },
                                    orderBy: {
                                        permiso: {
                                            recurso: 'asc'
                                        }
                                    }
                                })];
                        case 2:
                            rolPermisos = _a.sent();
                            permisosFormateados = rolPermisos.map(function (rp) { return ({
                                action: rp.permiso.accion,
                                subject: rp.permiso.recurso,
                                canPerform: rp.activo
                            }); });
                            resources_1 = {};
                            allSubjects = permisosFormateados.map(function (p) { return p.subject; });
                            allSubjects.forEach(function (subject) {
                                resources_1[subject] = {
                                    canCreate: false,
                                    canRead: false,
                                    canUpdate: false,
                                    canDelete: false,
                                    canManage: false
                                };
                            });
                            // Procesar cada permiso y actualizar el recurso correspondiente
                            rolPermisos.forEach(function (rp) {
                                var subject = rp.permiso.recurso;
                                var action = rp.permiso.accion;
                                var canPerform = rp.activo;
                                if (resources_1[subject]) {
                                    switch (action) {
                                        case 'create':
                                            resources_1[subject].canCreate = canPerform;
                                            break;
                                        case 'read':
                                            resources_1[subject].canRead = canPerform;
                                            break;
                                        case 'update':
                                            resources_1[subject].canUpdate = canPerform;
                                            break;
                                        case 'delete':
                                            resources_1[subject].canDelete = canPerform;
                                            break;
                                        case 'manage':
                                            resources_1[subject].canManage = canPerform;
                                            break;
                                    }
                                }
                            });
                            return [2 /*return*/, reply.send({
                                    success: true,
                                    data: {
                                        userId: user.id,
                                        rolId: user.rol_id,
                                        rolNombre: user.rol.nombre,
                                        permissions: permisosFormateados,
                                        resources: resources_1
                                    }
                                })];
                        case 3:
                            error_1 = _a.sent();
                            console.error('Error getting raw user permissions:', error_1);
                            return [2 /*return*/, reply.status(500).send({
                                    success: false,
                                    message: 'Error interno del servidor'
                                })];
                        case 4: return [2 /*return*/];
                    }
                });
            }); });
            return [2 /*return*/];
        });
    });
}
