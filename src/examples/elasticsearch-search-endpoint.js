"use strict";
/**
 * Ejemplo de endpoint para búsqueda de documentos usando Elasticsearch Attachment Processing
 *
 * Este archivo muestra cómo crear endpoints que utilicen la funcionalidad
 * de búsqueda de documentos con contenido extraído.
 */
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
exports.elasticsearchSearchRoutes = elasticsearchSearchRoutes;
var zod_1 = require("zod");
var elasticsearch_attachment_integration_1 = require("./elasticsearch-attachment-integration");
/**
 * Registrar rutas de búsqueda con Elasticsearch
 */
function elasticsearchSearchRoutes(app) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            // Endpoint para búsqueda general de documentos
            app
                .withTypeProvider()
                .get('/search/documents', {
                schema: {
                    querystring: zod_1.default.object({
                        q: zod_1.default.string().min(1, 'Query string is required'),
                        carpeta_id: zod_1.default.string().optional().transform(function (val) { return val ? parseInt(val) : undefined; }),
                        proyecto_id: zod_1.default.string().optional().transform(function (val) { return val ? parseInt(val) : undefined; }),
                        tipo_documento_id: zod_1.default.string().optional().transform(function (val) { return val ? parseInt(val) : undefined; }),
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            total: zod_1.default.number(),
                            documents: zod_1.default.array(zod_1.default.object({
                                id: zod_1.default.string(),
                                score: zod_1.default.number(),
                                filename: zod_1.default.string(),
                                content_type: zod_1.default.string(),
                                metadata: zod_1.default.object({
                                    documento_id: zod_1.default.number().optional(),
                                    carpeta_id: zod_1.default.number().optional(),
                                    proyecto_id: zod_1.default.number().optional(),
                                    tipo_documento_id: zod_1.default.number().optional(),
                                    descripcion: zod_1.default.string().optional(),
                                    categoria: zod_1.default.string().optional(),
                                    fecha_creacion: zod_1.default.string().optional(),
                                    fecha_ultima_actualizacion: zod_1.default.string().optional(),
                                }),
                                highlights: zod_1.default.record(zod_1.default.array(zod_1.default.string())).optional(),
                            })),
                        }),
                    },
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var _a, q, carpeta_id, proyecto_id, tipo_documento_id, results, error_1;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 2, , 3]);
                            _a = request.query, q = _a.q, carpeta_id = _a.carpeta_id, proyecto_id = _a.proyecto_id, tipo_documento_id = _a.tipo_documento_id;
                            return [4 /*yield*/, (0, elasticsearch_attachment_integration_1.searchDocumentsWithAttachment)(q, {
                                    carpeta_id: carpeta_id,
                                    proyecto_id: proyecto_id,
                                    tipo_documento_id: tipo_documento_id,
                                })];
                        case 1:
                            results = _b.sent();
                            return [2 /*return*/, {
                                    success: true,
                                    total: results.total,
                                    documents: results.documents,
                                }];
                        case 2:
                            error_1 = _b.sent();
                            console.error('Error in document search:', error_1);
                            return [2 /*return*/, reply.status(500).send({
                                    success: false,
                                    error: 'Internal server error during search',
                                })];
                        case 3: return [2 /*return*/];
                    }
                });
            }); });
            // Endpoint para búsqueda por contenido específico
            app
                .withTypeProvider()
                .get('/search/documents/content', {
                schema: {
                    querystring: zod_1.default.object({
                        content: zod_1.default.string().min(1, 'Content query is required'),
                        carpeta_id: zod_1.default.string().optional().transform(function (val) { return val ? parseInt(val) : undefined; }),
                        proyecto_id: zod_1.default.string().optional().transform(function (val) { return val ? parseInt(val) : undefined; }),
                        tipo_documento_id: zod_1.default.string().optional().transform(function (val) { return val ? parseInt(val) : undefined; }),
                        limit: zod_1.default.string().optional().transform(function (val) { return val ? parseInt(val) : 10; }),
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            total: zod_1.default.number(),
                            documents: zod_1.default.array(zod_1.default.object({
                                id: zod_1.default.string(),
                                score: zod_1.default.number(),
                                filename: zod_1.default.string(),
                                content_type: zod_1.default.string(),
                                extracted_content: zod_1.default.string(),
                                extracted_title: zod_1.default.string(),
                                extracted_author: zod_1.default.string(),
                                extracted_keywords: zod_1.default.array(zod_1.default.string()),
                                metadata: zod_1.default.object({
                                    documento_id: zod_1.default.number().optional(),
                                    carpeta_id: zod_1.default.number().optional(),
                                    proyecto_id: zod_1.default.number().optional(),
                                    tipo_documento_id: zod_1.default.number().optional(),
                                    descripcion: zod_1.default.string().optional(),
                                    categoria: zod_1.default.string().optional(),
                                    fecha_creacion: zod_1.default.string().optional(),
                                    fecha_ultima_actualizacion: zod_1.default.string().optional(),
                                }),
                                highlights: zod_1.default.record(zod_1.default.array(zod_1.default.string())).optional(),
                            })),
                        }),
                    },
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var _a, content, carpeta_id, proyecto_id, tipo_documento_id, limit, results, error_2;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 2, , 3]);
                            _a = request.query, content = _a.content, carpeta_id = _a.carpeta_id, proyecto_id = _a.proyecto_id, tipo_documento_id = _a.tipo_documento_id, limit = _a.limit;
                            return [4 /*yield*/, (0, elasticsearch_attachment_integration_1.searchDocumentsByContent)(content, {
                                    carpeta_id: carpeta_id,
                                    proyecto_id: proyecto_id,
                                    tipo_documento_id: tipo_documento_id,
                                    limit: limit,
                                })];
                        case 1:
                            results = _b.sent();
                            return [2 /*return*/, {
                                    success: true,
                                    total: results.total,
                                    documents: results.documents,
                                }];
                        case 2:
                            error_2 = _b.sent();
                            console.error('Error in content search:', error_2);
                            return [2 /*return*/, reply.status(500).send({
                                    success: false,
                                    error: 'Internal server error during content search',
                                })];
                        case 3: return [2 /*return*/];
                    }
                });
            }); });
            // Endpoint para obtener estadísticas del sistema de attachment processing
            app
                .withTypeProvider()
                .get('/search/stats', {
                schema: {
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            stats: zod_1.default.object({
                                total_documents: zod_1.default.number(),
                                index_size_bytes: zod_1.default.number(),
                                index_size_mb: zod_1.default.number(),
                                health: zod_1.default.object({
                                    status: zod_1.default.string(),
                                    number_of_nodes: zod_1.default.number(),
                                    number_of_data_nodes: zod_1.default.number(),
                                    active_primary_shards: zod_1.default.number(),
                                    active_shards: zod_1.default.number(),
                                    relocating_shards: zod_1.default.number(),
                                    initializing_shards: zod_1.default.number(),
                                    unassigned_shards: zod_1.default.number(),
                                }),
                            }),
                        }),
                    },
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var stats, error_3;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            return [4 /*yield*/, (0, elasticsearch_attachment_integration_1.getAttachmentProcessingStats)()];
                        case 1:
                            stats = _a.sent();
                            return [2 /*return*/, {
                                    success: true,
                                    stats: stats,
                                }];
                        case 2:
                            error_3 = _a.sent();
                            console.error('Error getting stats:', error_3);
                            return [2 /*return*/, reply.status(500).send({
                                    success: false,
                                    error: 'Internal server error getting statistics',
                                })];
                        case 3: return [2 /*return*/];
                    }
                });
            }); });
            // Endpoint para búsqueda avanzada con múltiples criterios
            app
                .withTypeProvider()
                .post('/search/documents/advanced', {
                schema: {
                    body: zod_1.default.object({
                        query: zod_1.default.string().min(1, 'Query is required'),
                        filters: zod_1.default.object({
                            carpeta_id: zod_1.default.number().optional(),
                            proyecto_id: zod_1.default.number().optional(),
                            tipo_documento_id: zod_1.default.number().optional(),
                            content_types: zod_1.default.array(zod_1.default.string()).optional(),
                            date_range: zod_1.default.object({
                                from: zod_1.default.string().optional(),
                                to: zod_1.default.string().optional(),
                            }).optional(),
                        }).optional(),
                        pagination: zod_1.default.object({
                            page: zod_1.default.number().min(1).default(1),
                            size: zod_1.default.number().min(1).max(100).default(10),
                        }).optional(),
                    }),
                    response: {
                        200: zod_1.default.object({
                            success: zod_1.default.boolean(),
                            total: zod_1.default.number(),
                            page: zod_1.default.number(),
                            size: zod_1.default.number(),
                            total_pages: zod_1.default.number(),
                            documents: zod_1.default.array(zod_1.default.object({
                                id: zod_1.default.string(),
                                score: zod_1.default.number(),
                                filename: zod_1.default.string(),
                                content_type: zod_1.default.string(),
                                metadata: zod_1.default.object({
                                    documento_id: zod_1.default.number().optional(),
                                    carpeta_id: zod_1.default.number().optional(),
                                    proyecto_id: zod_1.default.number().optional(),
                                    tipo_documento_id: zod_1.default.number().optional(),
                                    descripcion: zod_1.default.string().optional(),
                                    categoria: zod_1.default.string().optional(),
                                    fecha_creacion: zod_1.default.string().optional(),
                                    fecha_ultima_actualizacion: zod_1.default.string().optional(),
                                }),
                                highlights: zod_1.default.record(zod_1.default.array(zod_1.default.string())).optional(),
                            })),
                        }),
                    },
                },
            }, function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
                var _a, query, filters, pagination, _b, _c, page, _d, size, results, startIndex, endIndex, paginatedDocuments, totalPages, error_4;
                return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0:
                            _e.trys.push([0, 2, , 3]);
                            _a = request.body, query = _a.query, filters = _a.filters, pagination = _a.pagination;
                            _b = pagination || {}, _c = _b.page, page = _c === void 0 ? 1 : _c, _d = _b.size, size = _d === void 0 ? 10 : _d;
                            return [4 /*yield*/, (0, elasticsearch_attachment_integration_1.searchDocumentsWithAttachment)(query, filters)];
                        case 1:
                            results = _e.sent();
                            startIndex = (page - 1) * size;
                            endIndex = startIndex + size;
                            paginatedDocuments = results.documents.slice(startIndex, endIndex);
                            totalPages = Math.ceil(results.total / size);
                            return [2 /*return*/, {
                                    success: true,
                                    total: results.total,
                                    page: page,
                                    size: size,
                                    total_pages: totalPages,
                                    documents: paginatedDocuments,
                                }];
                        case 2:
                            error_4 = _e.sent();
                            console.error('Error in advanced search:', error_4);
                            return [2 /*return*/, reply.status(500).send({
                                    success: false,
                                    error: 'Internal server error during advanced search',
                                })];
                        case 3: return [2 /*return*/];
                    }
                });
            }); });
            return [2 /*return*/];
        });
    });
}
