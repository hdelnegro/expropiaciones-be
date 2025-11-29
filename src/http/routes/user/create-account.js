"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAccount = createAccount;
var prisma_1 = require("@/lib/prisma");
var bcryptjs_1 = require("bcryptjs");
var zod_1 = require("zod");
var bad_request_error_1 = require("../_errors/bad-request-error");
var not_found_error_1 = require("@/http/routes/_errors/not-found-error");
var unauthorized_error_1 = require("../_errors/unauthorized-error");
var audit_helper_1 = require("@/lib/audit-helper");
var authorization_1 = require("@/lib/authorization");
function createAccount(app) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            app.withTypeProvider().post('/usuario', {
                schema: {
                    tags: ['Usuarios'],
                    summary: 'Create a new account',
                    body: zod_1.default.object({
                        nombre_completo: zod_1.default.string(),
                        correo_electronico: zod_1.default.string().email(),
                        password: zod_1.default.string().min(6),
                        rol_id: zod_1.default.number().int().min(1),
                        organizacion_id: zod_1.default.number().int().min(1)
                    }),
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var _a, nombre_completo, correo_electronico, password, rol_id, organizacion_id, userWithSameEmail, passwordHash, _b, rol, organizacion, newUser, usuarioAuditor, nombreRol, nombreOrganizacion, auditError_1;
                var _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            _a = request.body, nombre_completo = _a.nombre_completo, correo_electronico = _a.correo_electronico, password = _a.password, rol_id = _a.rol_id, organizacion_id = _a.organizacion_id;
                            return [4 /*yield*/, prisma_1.prisma.usuarios.findUnique({
                                    where: { correo_electronico: correo_electronico },
                                })];
                        case 1:
                            userWithSameEmail = _d.sent();
                            if (userWithSameEmail) {
                                throw new bad_request_error_1.BadRequestError('User already exists');
                            }
                            return [4 /*yield*/, (0, bcryptjs_1.hash)(password, 10)];
                        case 2:
                            passwordHash = _d.sent();
                            return [4 /*yield*/, Promise.all([
                                    prisma_1.prisma.roles.findUnique({ where: { id: rol_id }, select: { nombre: true } }),
                                    prisma_1.prisma.organizaciones.findUnique({ where: { id: organizacion_id }, select: { nombre: true } })
                                ])];
                        case 3:
                            _b = _d.sent(), rol = _b[0], organizacion = _b[1];
                            return [4 /*yield*/, prisma_1.prisma.usuarios.create({
                                    data: {
                                        nombre_completo: nombre_completo,
                                        correo_electronico: correo_electronico,
                                        password: passwordHash,
                                        rol_id: rol_id,
                                        organizacion_id: organizacion_id,
                                        activo: true,
                                    },
                                })];
                        case 4:
                            newUser = _d.sent();
                            _d.label = 5;
                        case 5:
                            _d.trys.push([5, 7, , 8]);
                            usuarioAuditor = ((_c = request.user) === null || _c === void 0 ? void 0 : _c.id) || 1;
                            nombreRol = (rol === null || rol === void 0 ? void 0 : rol.nombre) || 'Rol no encontrado';
                            nombreOrganizacion = (organizacion === null || organizacion === void 0 ? void 0 : organizacion.nombre) || 'Organización no encontrada';
                            return [4 /*yield*/, (0, audit_helper_1.registrarAuditoria)(usuarioAuditor, 'crear_usuario', 'usuarios', newUser.id, "Usuario \"".concat(nombre_completo, "\" (").concat(correo_electronico, ") creado exitosamente con rol \"").concat(nombreRol, "\" y organizaci\u00F3n \"").concat(nombreOrganizacion, "\""))];
                        case 6:
                            _d.sent();
                            return [3 /*break*/, 8];
                        case 7:
                            auditError_1 = _d.sent();
                            console.error('Error registrando auditoría de creación de usuario:', auditError_1);
                            return [3 /*break*/, 8];
                        case 8: return [2 /*return*/, reply.status(201).send({ message: 'Account created' })];
                    }
                });
            }); });
            // GET /usuario/:id - Get a specific user by ID
            app.withTypeProvider().get('/usuario/:id', {
                schema: {
                    tags: ['Usuarios'],
                    summary: 'Get user by ID',
                    description: 'Retrieve a specific user by their ID',
                    params: zod_1.default.object({
                        id: zod_1.default.string().regex(/^\d+$/, 'ID must be a number'),
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            user: zod_1.default.object({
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
                            }),
                        }),
                        404: zod_1.default.object({
                            message: zod_1.default.string(),
                        }),
                    },
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var id, user;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            id = request.params.id;
                            return [4 /*yield*/, prisma_1.prisma.usuarios.findUnique({
                                    where: { id: parseInt(id) },
                                    include: {
                                        rol: true,
                                        organizacion: true,
                                    },
                                })];
                        case 1:
                            user = _a.sent();
                            if (!user) {
                                throw new not_found_error_1.NotFoundError('User not found');
                            }
                            return [2 /*return*/, reply.status(200).send({
                                    success: true,
                                    user: {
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
                                    },
                                })];
                    }
                });
            }); });
            // GET /usuario - Get all users with pagination and filtering
            app.withTypeProvider().get('/usuario', {
                schema: {
                    tags: ['Usuarios'],
                    summary: 'Get all users',
                    description: 'Retrieve all users with pagination and optional filtering',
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
                    },
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var _a, page, limit, search, rol_id, organizacion_id, activo, pageNum, limitNum, skip, where, filterConditions, _b, users, total, totalPages;
                var _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            // Check if user is authenticated
                            if (!request.user) {
                                throw new unauthorized_error_1.UnauthorizedError('Authentication required');
                            }
                            // Check if user has permission to read users
                            if (!((_c = request.ability) === null || _c === void 0 ? void 0 : _c.can('read', 'usuarios'))) {
                                throw new unauthorized_error_1.UnauthorizedError('Insufficient permissions to read users');
                            }
                            _a = request.query, page = _a.page, limit = _a.limit, search = _a.search, rol_id = _a.rol_id, organizacion_id = _a.organizacion_id, activo = _a.activo;
                            pageNum = parseInt(page);
                            limitNum = parseInt(limit);
                            skip = (pageNum - 1) * limitNum;
                            where = {};
                            if (search) {
                                where.OR = [
                                    { nombre_completo: { contains: search, mode: 'insensitive' } },
                                    { correo_electronico: { contains: search, mode: 'insensitive' } },
                                ];
                            }
                            if (rol_id) {
                                where.rol_id = parseInt(rol_id);
                            }
                            if (organizacion_id) {
                                where.organizacion_id = parseInt(organizacion_id);
                            }
                            if (activo !== undefined) {
                                where.activo = activo === 'true';
                            }
                            filterConditions = app.getFilterConditions(request, 'read', 'usuarios');
                            if (Object.keys(filterConditions).length > 0) {
                                where.AND = where.AND ? __spreadArray(__spreadArray([], where.AND, true), [filterConditions], false) : [filterConditions];
                            }
                            return [4 /*yield*/, Promise.all([
                                    prisma_1.prisma.usuarios.findMany({
                                        where: where,
                                        include: {
                                            rol: true,
                                            organizacion: true
                                        },
                                        skip: skip,
                                        take: limitNum,
                                        orderBy: { created_at: 'desc' },
                                    }),
                                    prisma_1.prisma.usuarios.count({ where: where }),
                                ])];
                        case 1:
                            _b = _d.sent(), users = _b[0], total = _b[1];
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
                    }
                });
            }); });
            // PUT /usuario/:id - Update user information
            app.withTypeProvider().put('/usuario/:id', {
                schema: {
                    tags: ['Usuarios'],
                    summary: 'Update user',
                    description: 'Update user information by ID',
                    params: zod_1.default.object({
                        id: zod_1.default.string().regex(/^\d+$/, 'ID must be a number'),
                    }),
                    body: zod_1.default.object({
                        nombre_completo: zod_1.default.string().optional(),
                        correo_electronico: zod_1.default.string().email().optional(),
                        password: zod_1.default.string().min(6).optional(),
                        rol_id: zod_1.default.number().int().min(1).optional(),
                        organizacion_id: zod_1.default.number().int().min(1).optional(),
                        activo: zod_1.default.boolean().optional(),
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            cambios: zod_1.default.array(zod_1.default.string()),
                            user: zod_1.default.object({
                                id: zod_1.default.number(),
                                nombre_completo: zod_1.default.string().nullable(),
                                correo_electronico: zod_1.default.string().nullable(),
                                rol_id: zod_1.default.number(),
                                organizacion_id: zod_1.default.number().nullable(),
                                activo: zod_1.default.boolean(),
                                created_at: zod_1.default.date(),
                            }),
                        }),
                        404: zod_1.default.object({
                            message: zod_1.default.string(),
                        }),
                        400: zod_1.default.object({
                            message: zod_1.default.string(),
                        }),
                    },
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var id, updateData, existingUser, userWithSameEmail, dataToUpdate, _a, updatedUser, cambios, usuarioAuditor, organizacionNueva, _b, nombreAnterior, nombreNuevo, rolNuevo, auditError_2;
                var _c, _d;
                return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0:
                            id = request.params.id;
                            updateData = request.body;
                            return [4 /*yield*/, prisma_1.prisma.usuarios.findUnique({
                                    where: { id: parseInt(id) },
                                    include: {
                                        organizacion: {
                                            select: { id: true, nombre: true }
                                        },
                                        rol: {
                                            select: { id: true, nombre: true }
                                        }
                                    }
                                })];
                        case 1:
                            existingUser = _e.sent();
                            if (!existingUser) {
                                throw new not_found_error_1.NotFoundError('User not found');
                            }
                            if (!(updateData.correo_electronico && updateData.correo_electronico !== existingUser.correo_electronico)) return [3 /*break*/, 3];
                            return [4 /*yield*/, prisma_1.prisma.usuarios.findUnique({
                                    where: { correo_electronico: updateData.correo_electronico },
                                })];
                        case 2:
                            userWithSameEmail = _e.sent();
                            if (userWithSameEmail) {
                                throw new bad_request_error_1.BadRequestError('Email already exists');
                            }
                            _e.label = 3;
                        case 3:
                            dataToUpdate = __assign({}, updateData);
                            if (!updateData.password) return [3 /*break*/, 5];
                            _a = dataToUpdate;
                            return [4 /*yield*/, (0, bcryptjs_1.hash)(updateData.password, 10)];
                        case 4:
                            _a.password = _e.sent();
                            _e.label = 5;
                        case 5: return [4 /*yield*/, prisma_1.prisma.usuarios.update({
                                where: { id: parseInt(id) },
                                data: dataToUpdate,
                                include: {
                                    organizacion: {
                                        select: { id: true, nombre: true }
                                    },
                                    rol: {
                                        select: { id: true, nombre: true }
                                    }
                                }
                            })];
                        case 6:
                            updatedUser = _e.sent();
                            cambios = [];
                            usuarioAuditor = ((_c = request.user) === null || _c === void 0 ? void 0 : _c.id) || 1;
                            _e.label = 7;
                        case 7:
                            _e.trys.push([7, 18, , 19]);
                            if (!(updateData.organizacion_id !== undefined && updateData.organizacion_id !== existingUser.organizacion_id)) return [3 /*break*/, 12];
                            if (!updateData.organizacion_id) return [3 /*break*/, 9];
                            return [4 /*yield*/, prisma_1.prisma.organizaciones.findUnique({
                                    where: { id: updateData.organizacion_id },
                                    select: { id: true, nombre: true }
                                })];
                        case 8:
                            _b = _e.sent();
                            return [3 /*break*/, 10];
                        case 9:
                            _b = null;
                            _e.label = 10;
                        case 10:
                            organizacionNueva = _b;
                            return [4 /*yield*/, (0, audit_helper_1.registrarCambioOrganizacionUsuario)(parseInt(id), usuarioAuditor, existingUser.organizacion, organizacionNueva)];
                        case 11:
                            _e.sent();
                            nombreAnterior = ((_d = existingUser.organizacion) === null || _d === void 0 ? void 0 : _d.nombre) || 'Sin organización';
                            nombreNuevo = (organizacionNueva === null || organizacionNueva === void 0 ? void 0 : organizacionNueva.nombre) || 'Sin organización';
                            cambios.push("Organizaci\u00F3n: ".concat(nombreAnterior, " \u2192 ").concat(nombreNuevo));
                            _e.label = 12;
                        case 12:
                            if (!(updateData.nombre_completo && updateData.nombre_completo !== existingUser.nombre_completo)) return [3 /*break*/, 14];
                            return [4 /*yield*/, (0, audit_helper_1.registrarCambioNombreUsuario)(parseInt(id), usuarioAuditor, existingUser.nombre_completo, updateData.nombre_completo)];
                        case 13:
                            _e.sent();
                            cambios.push("Nombre: ".concat(existingUser.nombre_completo, " \u2192 ").concat(updateData.nombre_completo));
                            _e.label = 14;
                        case 14:
                            if (!(updateData.rol_id && updateData.rol_id !== existingUser.rol_id)) return [3 /*break*/, 17];
                            return [4 /*yield*/, prisma_1.prisma.roles.findUnique({
                                    where: { id: updateData.rol_id },
                                    select: { id: true, nombre: true }
                                })];
                        case 15:
                            rolNuevo = _e.sent();
                            if (!rolNuevo) return [3 /*break*/, 17];
                            return [4 /*yield*/, (0, audit_helper_1.registrarCambioRolUsuario)(parseInt(id), usuarioAuditor, existingUser.rol, rolNuevo)];
                        case 16:
                            _e.sent();
                            cambios.push("Rol: ".concat(existingUser.rol.nombre, " \u2192 ").concat(rolNuevo.nombre));
                            _e.label = 17;
                        case 17: return [3 /*break*/, 19];
                        case 18:
                            auditError_2 = _e.sent();
                            console.error('Error registrando auditoría:', auditError_2);
                            return [3 /*break*/, 19];
                        case 19: return [2 /*return*/, reply.status(200).send({
                                success: true,
                                message: 'User updated successfully',
                                cambios: cambios.length > 0 ? cambios : ['Sin cambios detectados'],
                                user: {
                                    id: updatedUser.id,
                                    nombre_completo: updatedUser.nombre_completo,
                                    correo_electronico: updatedUser.correo_electronico,
                                    rol_id: updatedUser.rol_id,
                                    organizacion_id: updatedUser.organizacion_id,
                                    activo: updatedUser.activo,
                                    created_at: updatedUser.created_at,
                                },
                            })];
                    }
                });
            }); });
            // GET /usuarios-restringidos - Get restricted users list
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
