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
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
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
exports.getUserFormulariosRoute = void 0;
var zod_1 = require("zod");
var prisma_1 = require("@/lib/prisma");
var unauthorized_error_1 = require("../_errors/unauthorized-error");
var not_found_error_1 = require("../_errors/not-found-error");
function getUserFormulariosRoute(fastify) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            fastify.withTypeProvider()
                // GET /users/me/formularios - Obtener formularios del usuario autenticado
                .get('/users/me/formularios', {
                preHandler: [fastify.authenticate],
                schema: {
                    tags: ['Auth', 'Permisos'],
                    summary: 'Obtener formularios del usuario autenticado',
                    description: 'Retorna todos los formularios a los que el usuario tiene acceso a través de su rol, indicando si el acceso es de lectura o escritura.',
                    security: [{ bearerAuth: [] }],
                    querystring: zod_1.default.object({
                        tipo_acceso: zod_1.default.enum(['lectura', 'escritura']).optional(),
                        activo: zod_1.default.enum(['true', 'false']).optional()
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            data: zod_1.default.object({
                                usuario_id: zod_1.default.number(),
                                nombre_usuario: zod_1.default.string(),
                                rol_id: zod_1.default.number(),
                                nombre_rol: zod_1.default.string(),
                                formularios: zod_1.default.array(zod_1.default.object({
                                    id: zod_1.default.number(),
                                    formulario_id: zod_1.default.number(),
                                    titulo: zod_1.default.string(),
                                    descripcion: zod_1.default.string().nullable(),
                                    tipo_acceso: zod_1.default.string(),
                                    activo: zod_1.default.boolean(),
                                    created_at: zod_1.default.date(),
                                    updated_at: zod_1.default.date()
                                }))
                            })
                        }),
                        401: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        }),
                        404: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        })
                    }
                }
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var userId, _a, tipo_acceso, activo, usuario, whereConditions, formulariosRol, formulariosFormateados;
                var _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            userId = (_b = request.user) === null || _b === void 0 ? void 0 : _b.id;
                            if (!userId) {
                                throw new unauthorized_error_1.UnauthorizedError('Usuario no autenticado');
                            }
                            _a = request.query, tipo_acceso = _a.tipo_acceso, activo = _a.activo;
                            return [4 /*yield*/, prisma_1.prisma.usuarios.findUnique({
                                    where: { id: userId },
                                    include: {
                                        rol: {
                                            select: {
                                                id: true,
                                                nombre: true,
                                                eliminado: true
                                            }
                                        }
                                    }
                                })];
                        case 1:
                            usuario = _d.sent();
                            if (!usuario) {
                                throw new not_found_error_1.NotFoundError('Usuario no encontrado');
                            }
                            if (!usuario.activo) {
                                throw new unauthorized_error_1.UnauthorizedError('Usuario inactivo');
                            }
                            if (usuario.rol.eliminado) {
                                throw new unauthorized_error_1.UnauthorizedError('El rol del usuario ha sido eliminado');
                            }
                            whereConditions = {
                                rol_id: usuario.rol_id
                            };
                            if (tipo_acceso) {
                                whereConditions.tipo_acceso = tipo_acceso;
                            }
                            if (activo !== undefined) {
                                whereConditions.activo = activo === 'true';
                            }
                            return [4 /*yield*/, prisma_1.prisma.rol_formularios.findMany({
                                    where: whereConditions,
                                    orderBy: [
                                        { tipo_acceso: 'desc' },
                                        { formulario: { titulo: 'asc' } }
                                    ],
                                    include: {
                                        formulario: {
                                            select: {
                                                id: true,
                                                titulo: true,
                                                descripcion: true,
                                                created_at: true,
                                                updated_at: true
                                            }
                                        }
                                    }
                                })];
                        case 2:
                            formulariosRol = _d.sent();
                            formulariosFormateados = formulariosRol.map(function (rf) { return ({
                                id: rf.id,
                                formulario_id: rf.formulario.id,
                                titulo: rf.formulario.titulo,
                                descripcion: rf.formulario.descripcion,
                                tipo_acceso: rf.tipo_acceso,
                                activo: rf.activo,
                                created_at: rf.created_at,
                                updated_at: rf.updated_at
                            }); });
                            return [2 /*return*/, reply.status(200).send({
                                    success: true,
                                    message: 'Formularios del usuario obtenidos exitosamente',
                                    data: {
                                        usuario_id: usuario.id,
                                        nombre_usuario: ((_c = usuario.nombre_completo) !== null && _c !== void 0 ? _c : 'Sin nombre'),
                                        rol_id: usuario.rol.id,
                                        nombre_rol: usuario.rol.nombre,
                                        formularios: formulariosFormateados
                                    }
                                })];
                    }
                });
            }); })
                // GET /users/:userId/formularios - Obtener formularios de un usuario específico (Admin)
                .get('/users/:userId/formularios', {
                preHandler: [fastify.authorize.require('read', 'users')],
                schema: {
                    tags: ['Auth', 'Permisos'],
                    summary: 'Obtener formularios de un usuario específico',
                    description: 'Retorna todos los formularios a los que un usuario tiene acceso a través de su rol. Requiere permisos de administrador.',
                    security: [{ bearerAuth: [] }],
                    params: zod_1.default.object({
                        userId: zod_1.default.string().transform(function (val) { return parseInt(val); })
                    }),
                    querystring: zod_1.default.object({
                        tipo_acceso: zod_1.default.enum(['lectura', 'escritura']).optional(),
                        activo: zod_1.default.enum(['true', 'false']).optional()
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            data: zod_1.default.object({
                                usuario_id: zod_1.default.number(),
                                nombre_usuario: zod_1.default.string(),
                                rol_id: zod_1.default.number(),
                                nombre_rol: zod_1.default.string(),
                                formularios: zod_1.default.array(zod_1.default.object({
                                    id: zod_1.default.number(),
                                    formulario_id: zod_1.default.number(),
                                    titulo: zod_1.default.string(),
                                    descripcion: zod_1.default.string().nullable(),
                                    tipo_acceso: zod_1.default.string(),
                                    activo: zod_1.default.boolean(),
                                    created_at: zod_1.default.date(),
                                    updated_at: zod_1.default.date()
                                }))
                            })
                        }),
                        404: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        })
                    }
                }
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var userId, _a, tipo_acceso, activo, usuario, whereConditions, formulariosRol, formulariosFormateados;
                var _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            userId = request.params.userId;
                            _a = request.query, tipo_acceso = _a.tipo_acceso, activo = _a.activo;
                            return [4 /*yield*/, prisma_1.prisma.usuarios.findUnique({
                                    where: { id: userId },
                                    include: {
                                        rol: {
                                            select: {
                                                id: true,
                                                nombre: true,
                                                eliminado: true
                                            }
                                        }
                                    }
                                })];
                        case 1:
                            usuario = _c.sent();
                            if (!usuario) {
                                throw new not_found_error_1.NotFoundError('Usuario no encontrado');
                            }
                            if (usuario.rol.eliminado) {
                                throw new not_found_error_1.NotFoundError('El rol del usuario ha sido eliminado');
                            }
                            whereConditions = {
                                rol_id: usuario.rol_id
                            };
                            if (tipo_acceso) {
                                whereConditions.tipo_acceso = tipo_acceso;
                            }
                            if (activo !== undefined) {
                                whereConditions.activo = activo === 'true';
                            }
                            return [4 /*yield*/, prisma_1.prisma.rol_formularios.findMany({
                                    where: whereConditions,
                                    orderBy: [
                                        { tipo_acceso: 'desc' },
                                        { formulario: { titulo: 'asc' } }
                                    ],
                                    include: {
                                        formulario: {
                                            select: {
                                                id: true,
                                                titulo: true,
                                                descripcion: true,
                                                created_at: true,
                                                updated_at: true
                                            }
                                        }
                                    }
                                })];
                        case 2:
                            formulariosRol = _c.sent();
                            formulariosFormateados = formulariosRol.map(function (rf) { return ({
                                id: rf.id,
                                formulario_id: rf.formulario.id,
                                titulo: rf.formulario.titulo,
                                descripcion: rf.formulario.descripcion,
                                tipo_acceso: rf.tipo_acceso,
                                activo: rf.activo,
                                created_at: rf.created_at,
                                updated_at: rf.updated_at
                            }); });
                            return [2 /*return*/, reply.status(200).send({
                                    success: true,
                                    message: 'Formularios del usuario obtenidos exitosamente',
                                    data: {
                                        usuario_id: usuario.id,
                                        nombre_usuario: ((_b = usuario.nombre_completo) !== null && _b !== void 0 ? _b : 'Sin nombre'),
                                        rol_id: usuario.rol.id,
                                        nombre_rol: usuario.rol.nombre,
                                        formularios: formulariosFormateados
                                    }
                                })];
                    }
                });
            }); });
            return [2 /*return*/];
        });
    });
}
exports.getUserFormulariosRoute = getUserFormulariosRoute;


