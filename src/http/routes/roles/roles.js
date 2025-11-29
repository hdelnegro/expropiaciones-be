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
exports.rolesRoutes = rolesRoutes;
var zod_1 = require("zod");
var prisma_1 = require("@/lib/prisma");
var bad_request_error_1 = require("../_errors/bad-request-error");
var not_found_error_1 = require("../_errors/not-found-error");
var audit_helper_1 = require("@/lib/audit-helper");
function rolesRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            fastify.withTypeProvider()
                // GET /roles - Listar todos los roles
                .get('/roles', {
                preHandler: [fastify.authorize.require('read', 'roles')],
                schema: {
                    tags: ['Roles'],
                    summary: 'Obtener lista de roles',
                    description: 'Retorna una lista paginada de todos los roles del sistema con información básica y conteo de usuarios asignados.',
                    querystring: zod_1.default.object({
                        page: zod_1.default.string().optional().default('1'),
                        limit: zod_1.default.string().optional().default('10'),
                        search: zod_1.default.string().optional(),
                        activo: zod_1.default.enum(['true', 'false']).optional()
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            data: zod_1.default.array(zod_1.default.object({
                                id: zod_1.default.number(),
                                nombre: zod_1.default.string(),
                                descripcion: zod_1.default.string().nullable(),
                                usuarios_count: zod_1.default.number(),
                                permisos_count: zod_1.default.number(),
                                created_at: zod_1.default.date().optional()
                            })),
                            pagination: zod_1.default.object({
                                page: zod_1.default.number(),
                                limit: zod_1.default.number(),
                                total: zod_1.default.number(),
                                total_pages: zod_1.default.number()
                            })
                        })
                    }
                }
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var _a, page, limit, search, activo, pageNum, limitNum, offset, whereConditions, _b, roles, total, formattedRoles;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = request.query, page = _a.page, limit = _a.limit, search = _a.search, activo = _a.activo;
                            pageNum = parseInt(page);
                            limitNum = parseInt(limit);
                            offset = (pageNum - 1) * limitNum;
                            whereConditions = {};
                            if (search) {
                                whereConditions.OR = [
                                    { nombre: { contains: search, mode: 'insensitive' } },
                                    { descripcion: { contains: search, mode: 'insensitive' } }
                                ];
                            }
                            // filtrar eliminados
                            whereConditions.eliminado = false;
                            return [4 /*yield*/, Promise.all([
                                    prisma_1.prisma.roles.findMany({
                                        where: whereConditions,
                                        skip: offset,
                                        take: limitNum,
                                        orderBy: { nombre: 'asc' },
                                        include: {
                                            _count: {
                                                select: {
                                                    usuarios: true,
                                                    permisos: true
                                                }
                                            }
                                        }
                                    }),
                                    prisma_1.prisma.roles.count({ where: whereConditions })
                                ])];
                        case 1:
                            _b = _c.sent(), roles = _b[0], total = _b[1];
                            formattedRoles = roles.map(function (role) { return ({
                                id: role.id,
                                nombre: role.nombre,
                                descripcion: role.descripcion,
                                usuarios_count: role._count.usuarios,
                                permisos_count: role._count.permisos
                            }); });
                            return [2 /*return*/, reply.status(200).send({
                                    success: true,
                                    message: 'Roles obtenidos exitosamente',
                                    data: formattedRoles,
                                    pagination: {
                                        page: pageNum,
                                        limit: limitNum,
                                        total: total,
                                        total_pages: Math.ceil(total / limitNum)
                                    }
                                })];
                    }
                });
            }); })
                // GET /roles/:id - Obtener un rol específico
                .get('/roles/:id', {
                preHandler: [fastify.authorize.require('read', 'roles')],
                schema: {
                    tags: ['Roles'],
                    summary: 'Obtener un rol específico',
                    description: 'Retorna la información detallada de un rol incluyendo sus permisos y usuarios asignados.',
                    params: zod_1.default.object({
                        id: zod_1.default.string().transform(function (val) { return parseInt(val); })
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            data: zod_1.default.object({
                                id: zod_1.default.number(),
                                nombre: zod_1.default.string(),
                                descripcion: zod_1.default.string().nullable(),
                                permisos: zod_1.default.array(zod_1.default.object({
                                    id: zod_1.default.number(),
                                    accion: zod_1.default.string(),
                                    recurso: zod_1.default.string(),
                                    condiciones: zod_1.default.any().nullable(),
                                    activo: zod_1.default.boolean(),
                                    created_at: zod_1.default.date(),
                                    updated_at: zod_1.default.date()
                                })),
                                usuarios: zod_1.default.array(zod_1.default.object({
                                    id: zod_1.default.number(),
                                    nombre_completo: zod_1.default.string().nullable(),
                                    correo_electronico: zod_1.default.string().nullable(),
                                    activo: zod_1.default.boolean()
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
                var id, role;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            id = request.params.id;
                            return [4 /*yield*/, prisma_1.prisma.roles.findFirst({
                                    where: { id: id, eliminado: false },
                                    include: {
                                        permisos: {
                                            select: {
                                                id: true,
                                                activo: true,
                                                condiciones: true,
                                                created_at: true,
                                                updated_at: true,
                                                permiso: {
                                                    select: {
                                                        accion: true,
                                                        recurso: true
                                                    }
                                                }
                                            },
                                            orderBy: [
                                                { permiso: { recurso: 'asc' } },
                                                { permiso: { accion: 'asc' } }
                                            ]
                                        },
                                        usuarios: {
                                            where: { activo: true },
                                            select: {
                                                id: true,
                                                nombre_completo: true,
                                                correo_electronico: true,
                                                activo: true
                                            }
                                        }
                                    }
                                })];
                        case 1:
                            role = _a.sent();
                            if (!role) {
                                throw new not_found_error_1.NotFoundError('Rol no encontrado');
                            }
                            return [2 /*return*/, reply.status(200).send({
                                    success: true,
                                    message: 'Rol obtenido exitosamente',
                                    data: {
                                        id: role.id,
                                        nombre: role.nombre,
                                        descripcion: role.descripcion,
                                        permisos: role.permisos.map(function (rp) { return ({
                                            id: rp.id,
                                            accion: rp.permiso.accion,
                                            recurso: rp.permiso.recurso,
                                            condiciones: rp.condiciones,
                                            activo: rp.activo,
                                            created_at: rp.created_at,
                                            updated_at: rp.updated_at
                                        }); }),
                                        usuarios: role.usuarios
                                    }
                                })];
                    }
                });
            }); })
                // POST /roles - Crear un nuevo rol
                .post('/roles', {
                preHandler: [fastify.authorize.require('create', 'roles')],
                schema: {
                    tags: ['Roles'],
                    summary: 'Crear un nuevo rol',
                    description: 'Crea un nuevo rol en el sistema con nombre y descripción.',
                    body: zod_1.default.object({
                        nombre: zod_1.default.string().min(1).max(50),
                        descripcion: zod_1.default.string().optional()
                    }),
                    response: {
                        201: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            data: zod_1.default.object({
                                id: zod_1.default.number(),
                                nombre: zod_1.default.string(),
                                descripcion: zod_1.default.string().nullable()
                            })
                        }),
                        400: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        })
                    }
                }
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var _a, nombre, descripcion, existingRole, role, allPermissions, rolePermissionsData, usuarioAuditor, auditError_1;
                var _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = request.body, nombre = _a.nombre, descripcion = _a.descripcion;
                            return [4 /*yield*/, prisma_1.prisma.roles.findFirst({
                                    where: { nombre: nombre }
                                })];
                        case 1:
                            existingRole = _c.sent();
                            if (existingRole) {
                                throw new bad_request_error_1.BadRequestError('Ya existe un rol con este nombre');
                            }
                            return [4 /*yield*/, prisma_1.prisma.roles.create({
                                    data: {
                                        nombre: nombre,
                                        descripcion: descripcion
                                    }
                                })];
                        case 2:
                            role = _c.sent();
                            return [4 /*yield*/, prisma_1.prisma.permisos.findMany({
                                    where: { activo: true },
                                    select: { id: true }
                                })];
                        case 3:
                            allPermissions = _c.sent();
                            if (allPermissions.length === 0) {
                                return [2 /*return*/, reply.status(400).send({
                                        success: true,
                                        message: 'No hay permisos disponibles para asignar'
                                    })];
                            }
                            rolePermissionsData = allPermissions.map(function (permiso) { return ({
                                rol_id: role.id,
                                permiso_id: permiso.id,
                                condiciones: {},
                                activo: false // Todos los permisos se asignan con activo: false
                            }); });
                            // Asignar todos los permisos al rol
                            return [4 /*yield*/, prisma_1.prisma.rol_permisos.createMany({
                                    data: rolePermissionsData,
                                    skipDuplicates: true
                                })];
                        case 4:
                            // Asignar todos los permisos al rol
                            _c.sent();
                            _c.label = 5;
                        case 5:
                            _c.trys.push([5, 7, , 8]);
                            usuarioAuditor = ((_b = request.user) === null || _b === void 0 ? void 0 : _b.id) || 1;
                            return [4 /*yield*/, (0, audit_helper_1.registrarAuditoria)(usuarioAuditor, 'crear_rol', 'roles', role.id, "Rol \"".concat(role.nombre, "\" creado exitosamente con ").concat(allPermissions.length, " permisos asignados"))];
                        case 6:
                            _c.sent();
                            return [3 /*break*/, 8];
                        case 7:
                            auditError_1 = _c.sent();
                            console.error('Error registrando auditoría de creación de rol:', auditError_1);
                            return [3 /*break*/, 8];
                        case 8: return [2 /*return*/, reply.status(201).send({
                                success: true,
                                message: 'Rol creado exitosamente',
                                data: {
                                    id: role.id,
                                    nombre: role.nombre,
                                    descripcion: role.descripcion
                                }
                            })];
                    }
                });
            }); })
                // PUT /roles/:id - Actualizar un rol
                .put('/roles/:id', {
                preHandler: [fastify.authorize.require('update', 'roles')],
                schema: {
                    tags: ['Roles'],
                    summary: 'Actualizar un rol',
                    description: 'Actualiza la información de un rol existente.',
                    params: zod_1.default.object({
                        id: zod_1.default.string().transform(function (val) { return parseInt(val); })
                    }),
                    body: zod_1.default.object({
                        nombre: zod_1.default.string().min(1).max(50),
                        descripcion: zod_1.default.string().optional()
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            data: zod_1.default.object({
                                id: zod_1.default.number(),
                                nombre: zod_1.default.string(),
                                descripcion: zod_1.default.string().nullable()
                            })
                        }),
                        400: zod_1.default.object({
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
                var id, _a, nombre, descripcion, existingRole, duplicateRole, updatedRole, usuarioAuditor, cambios, auditError_2;
                var _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            id = request.params.id;
                            _a = request.body, nombre = _a.nombre, descripcion = _a.descripcion;
                            return [4 /*yield*/, prisma_1.prisma.roles.findUnique({
                                    where: { id: id }
                                })];
                        case 1:
                            existingRole = _c.sent();
                            if (!existingRole) {
                                throw new not_found_error_1.NotFoundError('Rol no encontrado');
                            }
                            return [4 /*yield*/, prisma_1.prisma.roles.findFirst({
                                    where: {
                                        nombre: nombre,
                                        id: { not: id }
                                    }
                                })];
                        case 2:
                            duplicateRole = _c.sent();
                            if (duplicateRole) {
                                throw new bad_request_error_1.BadRequestError('Ya existe otro rol con este nombre');
                            }
                            return [4 /*yield*/, prisma_1.prisma.roles.update({
                                    where: { id: id },
                                    data: {
                                        nombre: nombre,
                                        descripcion: descripcion
                                    }
                                })];
                        case 3:
                            updatedRole = _c.sent();
                            _c.label = 4;
                        case 4:
                            _c.trys.push([4, 7, , 8]);
                            usuarioAuditor = ((_b = request.user) === null || _b === void 0 ? void 0 : _b.id) || 1;
                            cambios = [];
                            if (nombre !== existingRole.nombre) {
                                cambios.push("Nombre: ".concat(existingRole.nombre, " \u2192 ").concat(nombre));
                            }
                            if (descripcion !== existingRole.descripcion) {
                                cambios.push("Descripci\u00F3n: ".concat(existingRole.descripcion || 'Sin descripción', " \u2192 ").concat(descripcion || 'Sin descripción'));
                            }
                            if (!(cambios.length > 0)) return [3 /*break*/, 6];
                            return [4 /*yield*/, (0, audit_helper_1.registrarAuditoria)(usuarioAuditor, 'actualizar_rol', 'roles', id, "Rol actualizado: ".concat(cambios.join(', ')))];
                        case 5:
                            _c.sent();
                            _c.label = 6;
                        case 6: return [3 /*break*/, 8];
                        case 7:
                            auditError_2 = _c.sent();
                            console.error('Error registrando auditoría de actualización de rol:', auditError_2);
                            return [3 /*break*/, 8];
                        case 8: return [2 /*return*/, reply.status(200).send({
                                success: true,
                                message: 'Rol actualizado exitosamente',
                                data: {
                                    id: updatedRole.id,
                                    nombre: updatedRole.nombre,
                                    descripcion: updatedRole.descripcion
                                }
                            })];
                    }
                });
            }); })
                // DELETE /roles/:id - Eliminar un rol
                .delete('/roles/:id', {
                preHandler: [fastify.authorize.require('delete', 'roles')],
                schema: {
                    tags: ['Roles'],
                    summary: 'Eliminar un rol',
                    description: 'Elimina un rol del sistema. No se puede eliminar si tiene usuarios asignados.',
                    params: zod_1.default.object({
                        id: zod_1.default.string().transform(function (val) { return parseInt(val); })
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        }),
                        400: zod_1.default.object({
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
                var id, existingRole, usuarioAuditor, auditError_3;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            id = request.params.id;
                            return [4 /*yield*/, prisma_1.prisma.roles.findUnique({
                                    where: { id: id },
                                    include: {
                                        _count: {
                                            select: {
                                                usuarios: true
                                            }
                                        }
                                    }
                                })];
                        case 1:
                            existingRole = _b.sent();
                            if (!existingRole) {
                                throw new not_found_error_1.NotFoundError('Rol no encontrado');
                            }
                            // Verificar si tiene usuarios asignados
                            if (existingRole._count.usuarios > 0) {
                                throw new bad_request_error_1.BadRequestError('No se puede eliminar el rol porque tiene usuarios asignados');
                            }
                            // Eliminar el rol (esto también eliminará los permisos asociados por CASCADE)
                            return [4 /*yield*/, prisma_1.prisma.roles.update({
                                    where: { id: id },
                                    data: {
                                        eliminado: true
                                    }
                                })];
                        case 2:
                            // Eliminar el rol (esto también eliminará los permisos asociados por CASCADE)
                            _b.sent();
                            _b.label = 3;
                        case 3:
                            _b.trys.push([3, 5, , 6]);
                            usuarioAuditor = ((_a = request.user) === null || _a === void 0 ? void 0 : _a.id) || 1;
                            return [4 /*yield*/, (0, audit_helper_1.registrarAuditoria)(usuarioAuditor, 'eliminar_rol', 'roles', id, "Rol \"".concat(existingRole.nombre, "\" eliminado exitosamente"))];
                        case 4:
                            _b.sent();
                            return [3 /*break*/, 6];
                        case 5:
                            auditError_3 = _b.sent();
                            console.error('Error registrando auditoría de eliminación de rol:', auditError_3);
                            return [3 /*break*/, 6];
                        case 6: return [2 /*return*/, reply.status(200).send({
                                success: true,
                                message: 'Rol eliminado exitosamente'
                            })];
                    }
                });
            }); })
                // POST /roles/:id/permisos - Asignar o actualizar permiso a un rol
                .put('/roles/:rolId/permisos', {
                preHandler: [fastify.authorize.require('update', 'roles')],
                schema: {
                    tags: ['Roles'],
                    summary: 'Actualizar el estado de múltiples permisos de un rol',
                    description: 'Actualiza el estado activo de múltiples permisos asignados a un rol específico.',
                    params: zod_1.default.object({
                        rolId: zod_1.default.string().transform(function (val) { return parseInt(val); })
                    }),
                    body: zod_1.default.object({
                        permisos: zod_1.default.array(zod_1.default.object({
                            id: zod_1.default.number(),
                            activo: zod_1.default.boolean()
                        })).min(1, 'Debe enviar al menos un permiso')
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            data: zod_1.default.object({
                                actualizados: zod_1.default.number(),
                                total: zod_1.default.number(),
                                permisos: zod_1.default.array(zod_1.default.object({
                                    id: zod_1.default.number(),
                                    rol_id: zod_1.default.number(),
                                    permiso_id: zod_1.default.number(),
                                    condiciones: zod_1.default.any().nullable(),
                                    activo: zod_1.default.boolean(),
                                    created_at: zod_1.default.date(),
                                    updated_at: zod_1.default.date(),
                                    permiso: zod_1.default.object({
                                        id: zod_1.default.number(),
                                        nombre: zod_1.default.string(),
                                        descripcion: zod_1.default.string().nullable(),
                                        accion: zod_1.default.string(),
                                        recurso: zod_1.default.string(),
                                        condiciones: zod_1.default.any().nullable(),
                                        activo: zod_1.default.boolean(),
                                        created_at: zod_1.default.date(),
                                        updated_at: zod_1.default.date()
                                    })
                                }))
                            })
                        }),
                        400: zod_1.default.object({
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
                var rolId, permisos, role, resultados, actualizados, _i, permisos_1, permisoData, permisoId, activo, permiso, updatedPermission;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            rolId = request.params.rolId;
                            permisos = request.body.permisos;
                            return [4 /*yield*/, prisma_1.prisma.roles.findUnique({
                                    where: { id: rolId }
                                })];
                        case 1:
                            role = _a.sent();
                            if (!role) {
                                throw new not_found_error_1.NotFoundError('Rol no encontrado');
                            }
                            resultados = [];
                            actualizados = 0;
                            _i = 0, permisos_1 = permisos;
                            _a.label = 2;
                        case 2:
                            if (!(_i < permisos_1.length)) return [3 /*break*/, 6];
                            permisoData = permisos_1[_i];
                            permisoId = permisoData.id, activo = permisoData.activo;
                            return [4 /*yield*/, prisma_1.prisma.rol_permisos.findUnique({
                                    where: { id: permisoId }
                                })];
                        case 3:
                            permiso = _a.sent();
                            if (!permiso) {
                                throw new not_found_error_1.NotFoundError("Permiso con ID ".concat(permisoId, " no encontrado"));
                            }
                            return [4 /*yield*/, prisma_1.prisma.rol_permisos.update({
                                    where: { id: permisoId },
                                    data: {
                                        activo: activo
                                    },
                                    include: {
                                        permiso: true
                                    }
                                })];
                        case 4:
                            updatedPermission = _a.sent();
                            resultados.push(updatedPermission);
                            actualizados++;
                            _a.label = 5;
                        case 5:
                            _i++;
                            return [3 /*break*/, 2];
                        case 6: return [2 /*return*/, reply.status(200).send({
                                success: true,
                                message: "Actualizados ".concat(actualizados, " permisos correctamente"),
                                data: {
                                    actualizados: actualizados,
                                    total: permisos.length,
                                    permisos: resultados
                                }
                            })];
                    }
                });
            }); });
            return [2 /*return*/];
        });
    });
}
