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
Object.defineProperty(exports, "__esModule", { value: true });
exports.caslUsageExamples = caslUsageExamples;
var prisma_1 = require("@/lib/prisma");
// Ejemplos de cómo usar CASL en diferentes escenarios
function caslUsageExamples(fastify) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            // Ejemplo 1: Verificación de permisos en el código
            fastify.get('/ejemplo-verificacion-permisos', {
                preHandler: [fastify.authorize.require('read', 'proyectos')]
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var canReadProjects, canReadSpecificProject;
                var _a;
                return __generator(this, function (_b) {
                    canReadProjects = fastify.checkPermission(request, 'read', 'proyectos');
                    if (!canReadProjects) {
                        return [2 /*return*/, reply.status(403).send({
                                success: false,
                                message: 'No tienes permisos para leer proyectos'
                            })];
                    }
                    canReadSpecificProject = fastify.checkPermission(request, 'read', 'proyectos', { division_id: (_a = request.user) === null || _a === void 0 ? void 0 : _a.division_id });
                    return [2 /*return*/, {
                            canReadProjects: canReadProjects,
                            canReadSpecificProject: canReadSpecificProject,
                            user: request.user
                        }];
                });
            }); });
            // Ejemplo 2: Filtrado automático de datos basado en permisos
            fastify.get('/ejemplo-filtrado-automatico', {
                preHandler: [fastify.authorize.require('read', 'documentos')]
            }, function (request) { return __awaiter(_this, void 0, void 0, function () {
                var filterConditions, documentos;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            filterConditions = fastify.getFilterConditions(request, 'read', 'documentos');
                            return [4 /*yield*/, prisma_1.prisma.documentos.findMany({
                                    where: __assign({ eliminado: false }, filterConditions),
                                    include: {
                                        proyecto: true,
                                        carpeta: true
                                    }
                                })];
                        case 1:
                            documentos = _a.sent();
                            return [2 /*return*/, {
                                    success: true,
                                    data: documentos,
                                    appliedFilters: filterConditions
                                }];
                    }
                });
            }); });
            // Ejemplo 3: Verificación de permisos para operaciones específicas
            fastify.post('/ejemplo-operacion-especifica', {
                preHandler: [fastify.authorize.require('create', 'documentos')]
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var _a, proyecto_id, carpeta_id, canCreateInProject, canCreateInFolder;
                return __generator(this, function (_b) {
                    _a = request.body, proyecto_id = _a.proyecto_id, carpeta_id = _a.carpeta_id;
                    canCreateInProject = fastify.checkPermission(request, 'create', 'documentos', { proyecto: { id: proyecto_id } });
                    if (!canCreateInProject) {
                        return [2 /*return*/, reply.status(403).send({
                                success: false,
                                message: 'No tienes permisos para crear documentos en este proyecto'
                            })];
                    }
                    canCreateInFolder = fastify.checkPermission(request, 'create', 'documentos', { carpeta: { id: carpeta_id } });
                    if (!canCreateInFolder) {
                        return [2 /*return*/, reply.status(403).send({
                                success: false,
                                message: 'No tienes permisos para crear documentos en esta carpeta'
                            })];
                    }
                    // Proceder con la creación del documento
                    // ... lógica de creación ...
                    return [2 /*return*/, {
                            success: true,
                            message: 'Documento creado exitosamente'
                        }];
                });
            }); });
            // Ejemplo 4: Middleware personalizado con condiciones complejas
            fastify.get('/ejemplo-condiciones-complejas', {
                preHandler: [
                    fastify.authorize.requireWithConditions('read', 'proyectos', function (request) {
                        var _a, _b, _c;
                        return ({
                            OR: [
                                { creado_por: (_a = request.user) === null || _a === void 0 ? void 0 : _a.id },
                                { division_id: (_b = request.user) === null || _b === void 0 ? void 0 : _b.division_id },
                                { departamento_id: (_c = request.user) === null || _c === void 0 ? void 0 : _c.departamento_id }
                            ]
                        });
                    })
                ]
            }, function (request) { return __awaiter(_this, void 0, void 0, function () {
                var proyectos;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, prisma_1.prisma.proyectos.findMany({
                                where: {
                                    eliminado: false,
                                    // Las condiciones se aplican automáticamente por el middleware
                                }
                            })];
                        case 1:
                            proyectos = _a.sent();
                            return [2 /*return*/, {
                                    success: true,
                                    data: proyectos
                                }];
                    }
                });
            }); });
            // Ejemplo 5: Verificación de permisos en tiempo real
            fastify.get('/ejemplo-permisos-tiempo-real', {
                preHandler: [fastify.authorize.require('read', 'usuarios')]
            }, function (request) { return __awaiter(_this, void 0, void 0, function () {
                var userId, permissions;
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
                return __generator(this, function (_m) {
                    userId = (_a = request.user) === null || _a === void 0 ? void 0 : _a.id;
                    permissions = {
                        canReadUsers: fastify.checkPermission(request, 'read', 'usuarios'),
                        canReadUsersInDivision: fastify.checkPermission(request, 'read', 'usuarios', { division_id: (_b = request.user) === null || _b === void 0 ? void 0 : _b.division_id }),
                        canReadUsersInDepartment: fastify.checkPermission(request, 'read', 'usuarios', { departamento_id: (_c = request.user) === null || _c === void 0 ? void 0 : _c.departamento_id }),
                        canCreateProjects: fastify.checkPermission(request, 'create', 'proyectos'),
                        canManageAll: fastify.checkPermission(request, 'manage', 'all')
                    };
                    return [2 /*return*/, {
                            success: true,
                            user: {
                                id: (_d = request.user) === null || _d === void 0 ? void 0 : _d.id,
                                nombre: (_e = request.user) === null || _e === void 0 ? void 0 : _e.nombre_completo,
                                perfil: (_g = (_f = request.user) === null || _f === void 0 ? void 0 : _f.perfil) === null || _g === void 0 ? void 0 : _g.nombre,
                                division: (_j = (_h = request.user) === null || _h === void 0 ? void 0 : _h.division) === null || _j === void 0 ? void 0 : _j.nombre,
                                departamento: (_l = (_k = request.user) === null || _k === void 0 ? void 0 : _k.departamento) === null || _l === void 0 ? void 0 : _l.nombre
                            },
                            permissions: permissions
                        }];
                });
            }); });
            // Ejemplo 6: Filtrado dinámico basado en el contexto del usuario
            fastify.get('/ejemplo-filtrado-dinamico', {
                preHandler: [fastify.authorize.require('read', 'alertas')]
            }, function (request) { return __awaiter(_this, void 0, void 0, function () {
                var alertaFilters, proyectoFilters, alertas;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            alertaFilters = fastify.getFilterConditions(request, 'read', 'alertas');
                            proyectoFilters = fastify.getFilterConditions(request, 'read', 'proyectos');
                            return [4 /*yield*/, prisma_1.prisma.alertas.findMany({
                                    where: __assign({ activa: true }, alertaFilters),
                                    include: {
                                        proyecto: {
                                            where: proyectoFilters
                                        },
                                        asignado: true,
                                        creador: true
                                    }
                                })];
                        case 1:
                            alertas = _a.sent();
                            return [2 /*return*/, {
                                    success: true,
                                    data: alertas,
                                    appliedFilters: {
                                        alertas: alertaFilters,
                                        proyectos: proyectoFilters
                                    }
                                }];
                    }
                });
            }); });
            // Ejemplo 7: Verificación de permisos para operaciones de actualización
            fastify.put('/ejemplo-actualizacion-con-permisos/:id', {
                preHandler: [fastify.authorize.require('update', 'proyectos')]
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var id, updateData, canUpdateProject, canChangeDivision, proyectoActualizado;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            id = request.params.id;
                            updateData = request.body;
                            canUpdateProject = fastify.checkPermission(request, 'update', 'proyectos', { id: parseInt(id) });
                            if (!canUpdateProject) {
                                return [2 /*return*/, reply.status(403).send({
                                        success: false,
                                        message: 'No tienes permisos para actualizar este proyecto'
                                    })];
                            }
                            // Verificar permisos específicos para campos sensibles
                            if (updateData.division_id && updateData.division_id !== ((_a = request.user) === null || _a === void 0 ? void 0 : _a.division_id)) {
                                canChangeDivision = fastify.checkPermission(request, 'manage', 'proyectos');
                                if (!canChangeDivision) {
                                    return [2 /*return*/, reply.status(403).send({
                                            success: false,
                                            message: 'No tienes permisos para cambiar la división del proyecto'
                                        })];
                                }
                            }
                            return [4 /*yield*/, prisma_1.prisma.proyectos.update({
                                    where: { id: parseInt(id) },
                                    data: updateData
                                })];
                        case 1:
                            proyectoActualizado = _b.sent();
                            return [2 /*return*/, {
                                    success: true,
                                    data: proyectoActualizado
                                }];
                    }
                });
            }); });
            return [2 /*return*/];
        });
    });
}
