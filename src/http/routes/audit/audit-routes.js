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
exports.auditRoutes = auditRoutes;
var zod_1 = require("zod");
var prisma_1 = require("@/lib/prisma");
function auditRoutes(app) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            app.withTypeProvider()
                // GET /auditoria - Obtener historial de auditoría
                .get('/auditoria', {
                preHandler: [app.authorize.require('read', 'auditorias')],
                schema: {
                    tags: ['Auditoría'],
                    summary: 'Obtener historial de auditoría',
                    description: 'Retorna el historial de auditoría con filtros opcionales por entidad, acción, fechas, etc.',
                    querystring: zod_1.default.object({
                        entidad: zod_1.default.string().optional(),
                        entidad_id: zod_1.default.string().optional(),
                        accion: zod_1.default.string().optional(),
                        fecha_desde: zod_1.default.string().optional(),
                        fecha_hasta: zod_1.default.string().optional(),
                        usuario_id: zod_1.default.string().optional(),
                        page: zod_1.default.string().optional().default('1'),
                        limit: zod_1.default.string().optional().default('10')
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            message: zod_1.default.string(),
                            data: zod_1.default.array(zod_1.default.object({
                                id: zod_1.default.number(),
                                accion: zod_1.default.string(),
                                entidad: zod_1.default.string(),
                                entidad_id: zod_1.default.number(),
                                descripcion: zod_1.default.string().nullable(),
                                fecha: zod_1.default.date(),
                                usuario: zod_1.default.object({
                                    id: zod_1.default.number(),
                                    nombre_completo: zod_1.default.string().nullable(),
                                    correo_electronico: zod_1.default.string().nullable()
                                })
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
                var _a, entidad, entidad_id, accion, fecha_desde, fecha_hasta, usuario_id, page, limit, pageNum, limitNum, offset, where, _b, auditorias, total, error_1;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = request.query, entidad = _a.entidad, entidad_id = _a.entidad_id, accion = _a.accion, fecha_desde = _a.fecha_desde, fecha_hasta = _a.fecha_hasta, usuario_id = _a.usuario_id, page = _a.page, limit = _a.limit;
                            pageNum = parseInt(page);
                            limitNum = parseInt(limit);
                            offset = (pageNum - 1) * limitNum;
                            where = {};
                            if (entidad)
                                where.entidad = entidad;
                            if (entidad_id)
                                where.entidad_id = parseInt(entidad_id);
                            if (accion)
                                where.accion = { contains: accion, mode: 'insensitive' };
                            if (usuario_id)
                                where.usuario_id = parseInt(usuario_id);
                            if (fecha_desde || fecha_hasta) {
                                where.fecha = {};
                                if (fecha_desde)
                                    where.fecha.gte = new Date(fecha_desde);
                                if (fecha_hasta)
                                    where.fecha.lte = new Date(fecha_hasta);
                            }
                            _c.label = 1;
                        case 1:
                            _c.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, Promise.all([
                                    prisma_1.prisma.auditorias.findMany({
                                        where: where,
                                        skip: offset,
                                        take: limitNum,
                                        orderBy: { fecha: 'desc' },
                                        include: {
                                            usuario: {
                                                select: {
                                                    id: true,
                                                    nombre_completo: true,
                                                    correo_electronico: true
                                                }
                                            }
                                        }
                                    }),
                                    prisma_1.prisma.auditorias.count({ where: where })
                                ])];
                        case 2:
                            _b = _c.sent(), auditorias = _b[0], total = _b[1];
                            return [2 /*return*/, reply.status(200).send({
                                    success: true,
                                    message: 'Historial de auditoría obtenido exitosamente',
                                    data: auditorias,
                                    pagination: {
                                        page: pageNum,
                                        limit: limitNum,
                                        total: total,
                                        total_pages: Math.ceil(total / limitNum)
                                    }
                                })];
                        case 3:
                            error_1 = _c.sent();
                            console.error('Error obteniendo auditoría:', error_1);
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
