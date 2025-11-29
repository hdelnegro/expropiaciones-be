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
exports.usuariosRestringidos = usuariosRestringidos;
var prisma_1 = require("@/lib/prisma");
var zod_1 = require("zod");
var unauthorized_error_1 = require("../_errors/unauthorized-error");
var authorization_1 = require("@/lib/authorization");
function usuariosRestringidos(app) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            app.withTypeProvider().get('/usuarios-restringidos', {
                schema: {
                    tags: ['Usuarios'],
                    summary: 'Get restricted users list',
                    description: 'Obtiene lista de usuarios según permisos del rol: Superadmin ve todos, Jefe ve usuarios de su organización, otros roles ven solo usuarios de su organización',
                    querystring: zod_1.default.object({
                        page: zod_1.default.string().regex(/^\d+$/).optional().default('1'),
                        limit: zod_1.default.string().regex(/^\d+$/).optional().default('10'),
                        search: zod_1.default.string().optional(),
                        rol_id: zod_1.default.string().regex(/^\d+$/).optional(),
                        organizacion_id: zod_1.default.string().regex(/^\d+$/).optional(),
                        activo: zod_1.default.enum(['true', 'false']).optional(),
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            data: zod_1.default.array(zod_1.default.object({
                                id: zod_1.default.number(),
                                nombre_completo: zod_1.default.string().nullable(),
                                correo_electronico: zod_1.default.string().nullable(),
                                rol_id: zod_1.default.number(),
                                organizacion_id: zod_1.default.number().nullable(),
                                activo: zod_1.default.boolean(),
                                created_at: zod_1.default.date(),
                                rol: zod_1.default.object({
                                    id: zod_1.default.number(),
                                    nombre: zod_1.default.string(),
                                    descripcion: zod_1.default.string().nullable(),
                                }),
                                organizacion: zod_1.default.object({
                                    id: zod_1.default.number(),
                                    nombre: zod_1.default.string(),
                                    descripcion: zod_1.default.string().nullable(),
                                    tipo: zod_1.default.string(),
                                    nivel: zod_1.default.number(),
                                }).optional(),
                            })),
                            pagination: zod_1.default.object({
                                page: zod_1.default.number(),
                                limit: zod_1.default.number(),
                                total: zod_1.default.number(),
                                totalPages: zod_1.default.number(),
                            }),
                        }),
                        401: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                        }),
                        403: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                        }),
                        500: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                        }),
                    },
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var userId, currentUser, _a, page, limit, search, rol_id, organizacion_id, activo, pageNum, limitNum, skip, whereConditions, _b, users, total, totalPages, error_1;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _c.trys.push([0, 3, , 4]);
                            userId = (0, authorization_1.getCurrentUserId)(request);
                            if (!userId) {
                                throw new unauthorized_error_1.UnauthorizedError('Authentication required');
                            }
                            return [4 /*yield*/, prisma_1.prisma.usuarios.findFirst({
                                    where: {
                                        id: userId,
                                        activo: true,
                                    },
                                    include: {
                                        rol: true,
                                        organizacion: true,
                                    },
                                })];
                        case 1:
                            currentUser = _c.sent();
                            if (!currentUser) {
                                throw new unauthorized_error_1.UnauthorizedError('User not found or inactive');
                            }
                            _a = request.query, page = _a.page, limit = _a.limit, search = _a.search, rol_id = _a.rol_id, organizacion_id = _a.organizacion_id, activo = _a.activo;
                            pageNum = parseInt(page);
                            limitNum = parseInt(limit);
                            skip = (pageNum - 1) * limitNum;
                            whereConditions = {};
                            // Aplicar filtros según el rol
                            if (currentUser.rol.nombre === 'Superadmin') {
                                // Superadmin puede ver todos los usuarios - no se aplican restricciones adicionales
                                console.log('🔒 Usuario Superadmin - mostrando todos los usuarios');
                            }
                            else if (currentUser.rol.nombre === 'Jefe' || currentUser.rol.nombre.includes('Jefe')) {
                                // Jefe puede ver usuarios de su organización
                                if (currentUser.organizacion_id) {
                                    whereConditions.organizacion_id = currentUser.organizacion_id;
                                    console.log("\uD83D\uDD12 Usuario Jefe - mostrando usuarios de organizaci\u00F3n ".concat(currentUser.organizacion_id));
                                }
                                else {
                                    // Si el jefe no tiene organización asignada, no puede ver ningún usuario
                                    whereConditions.id = -1; // Condición que nunca se cumple
                                    console.log('🔒 Usuario Jefe sin organización - sin usuarios visibles');
                                }
                            }
                            else {
                                // Otros roles solo pueden ver usuarios de su organización
                                if (currentUser.organizacion_id) {
                                    whereConditions.organizacion_id = currentUser.organizacion_id;
                                    console.log("\uD83D\uDD12 Usuario ".concat(currentUser.rol.nombre, " - mostrando usuarios de organizaci\u00F3n ").concat(currentUser.organizacion_id));
                                }
                                else {
                                    // Si no tiene organización asignada, no puede ver ningún usuario
                                    whereConditions.id = -1; // Condición que nunca se cumple
                                    console.log("\uD83D\uDD12 Usuario ".concat(currentUser.rol.nombre, " sin organizaci\u00F3n - sin usuarios visibles"));
                                }
                            }
                            // Aplicar filtros adicionales del query string
                            if (search) {
                                whereConditions.OR = [
                                    { nombre_completo: { contains: search, mode: 'insensitive' } },
                                    { correo_electronico: { contains: search, mode: 'insensitive' } },
                                ];
                            }
                            if (rol_id) {
                                whereConditions.rol_id = parseInt(rol_id);
                            }
                            if (organizacion_id) {
                                whereConditions.organizacion_id = parseInt(organizacion_id);
                            }
                            if (activo !== undefined) {
                                whereConditions.activo = activo === 'true';
                            }
                            return [4 /*yield*/, Promise.all([
                                    prisma_1.prisma.usuarios.findMany({
                                        where: whereConditions,
                                        include: {
                                            rol: true,
                                            organizacion: true
                                        },
                                        skip: skip,
                                        take: limitNum,
                                        orderBy: { created_at: 'desc' },
                                    }),
                                    prisma_1.prisma.usuarios.count({ where: whereConditions }),
                                ])];
                        case 2:
                            _b = _c.sent(), users = _b[0], total = _b[1];
                            totalPages = Math.ceil(total / limitNum);
                            return [2 /*return*/, reply.status(200).send({
                                    success: true,
                                    data: users.map(function (user) { return ({
                                        id: user.id,
                                        nombre_completo: user.nombre_completo,
                                        correo_electronico: user.correo_electronico,
                                        rol_id: user.rol_id,
                                        organizacion_id: user.organizacion_id,
                                        activo: user.activo,
                                        created_at: user.created_at,
                                        rol: {
                                            id: user.rol.id,
                                            nombre: user.rol.nombre,
                                            descripcion: user.rol.descripcion,
                                        },
                                        organizacion: user.organizacion ? {
                                            id: user.organizacion.id,
                                            nombre: user.organizacion.nombre,
                                            descripcion: user.organizacion.descripcion,
                                            tipo: user.organizacion.tipo,
                                            nivel: user.organizacion.nivel,
                                        } : undefined,
                                    }); }),
                                    pagination: {
                                        page: pageNum,
                                        limit: limitNum,
                                        total: total,
                                        totalPages: totalPages,
                                    },
                                })];
                        case 3:
                            error_1 = _c.sent();
                            console.error('Error en usuarios-restringidos:', error_1);
                            if (error_1 instanceof unauthorized_error_1.UnauthorizedError) {
                                return [2 /*return*/, reply.status(401).send({
                                        success: false,
                                        message: error_1.message,
                                    })];
                            }
                            return [2 /*return*/, reply.status(500).send({
                                    success: false,
                                    message: 'Error interno del servidor',
                                })];
                        case 4: return [2 /*return*/];
                    }
                });
            }); });
            return [2 /*return*/];
        });
    });
}
