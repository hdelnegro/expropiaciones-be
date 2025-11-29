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
exports.roleUsersRoutes = roleUsersRoutes;
var zod_1 = require("zod");
var prisma_1 = require("@/lib/prisma");
var not_found_error_1 = require("../_errors/not-found-error");
function roleUsersRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            fastify.withTypeProvider()
                // GET /roles/:id/usuarios - Obtener usuarios de un rol
                .get('/roles/:id/usuarios', {
                preHandler: [fastify.authorize.require('read', 'roles')],
                schema: {
                    tags: ['Roles'],
                    summary: 'Obtener usuarios de un rol',
                    description: 'Retorna todos los usuarios asignados a un rol específico.',
                    params: zod_1.default.object({
                        id: zod_1.default.string().transform(function (val) { return parseInt(val); })
                    }),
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
                                nombre_completo: zod_1.default.string().nullable(),
                                correo_electronico: zod_1.default.string().nullable(),
                                activo: zod_1.default.boolean(),
                                organizacion: zod_1.default.object({
                                    id: zod_1.default.number(),
                                    nombre: zod_1.default.string(),
                                    tipo: zod_1.default.string()
                                }).nullable(),
                                created_at: zod_1.default.date()
                            })),
                            pagination: zod_1.default.object({
                                page: zod_1.default.number(),
                                limit: zod_1.default.number(),
                                total: zod_1.default.number(),
                                total_pages: zod_1.default.number()
                            })
                        }),
                        404: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string()
                        })
                    }
                }
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var id, _a, page, limit, search, activo, pageNum, limitNum, offset, role, whereConditions, _b, usuarios, total, formattedUsuarios;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            id = request.params.id;
                            _a = request.query, page = _a.page, limit = _a.limit, search = _a.search, activo = _a.activo;
                            pageNum = parseInt(page);
                            limitNum = parseInt(limit);
                            offset = (pageNum - 1) * limitNum;
                            return [4 /*yield*/, prisma_1.prisma.roles.findUnique({
                                    where: { id: id }
                                })];
                        case 1:
                            role = _c.sent();
                            if (!role) {
                                throw new not_found_error_1.NotFoundError('Rol no encontrado');
                            }
                            whereConditions = { rol_id: id };
                            if (search) {
                                whereConditions.OR = [
                                    { nombre_completo: { contains: search, mode: 'insensitive' } },
                                    { correo_electronico: { contains: search, mode: 'insensitive' } }
                                ];
                            }
                            if (activo !== undefined) {
                                whereConditions.activo = activo === 'true';
                            }
                            return [4 /*yield*/, Promise.all([
                                    prisma_1.prisma.usuarios.findMany({
                                        where: whereConditions,
                                        skip: offset,
                                        take: limitNum,
                                        orderBy: { nombre_completo: 'asc' },
                                        include: {
                                            organizacion: {
                                                select: {
                                                    id: true,
                                                    nombre: true,
                                                    tipo: true
                                                }
                                            }
                                        }
                                    }),
                                    prisma_1.prisma.usuarios.count({ where: whereConditions })
                                ])];
                        case 2:
                            _b = _c.sent(), usuarios = _b[0], total = _b[1];
                            formattedUsuarios = usuarios.map(function (usuario) { return ({
                                id: usuario.id,
                                nombre_completo: usuario.nombre_completo,
                                correo_electronico: usuario.correo_electronico,
                                activo: usuario.activo,
                                organizacion: usuario.organizacion,
                                created_at: usuario.created_at
                            }); });
                            return [2 /*return*/, reply.status(200).send({
                                    success: true,
                                    message: 'Usuarios del rol obtenidos exitosamente',
                                    data: formattedUsuarios,
                                    pagination: {
                                        page: pageNum,
                                        limit: limitNum,
                                        total: total,
                                        total_pages: Math.ceil(total / limitNum)
                                    }
                                })];
                    }
                });
            }); });
            return [2 /*return*/];
        });
    });
}
