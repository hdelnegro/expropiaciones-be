"use strict";
/**
 * Ejemplo de integración del procesamiento de documentos con Elasticsearch Attachment Processor
 *
 * Este archivo muestra cómo integrar la funcionalidad de uploadDocumentToAttachmentProcess
 * con el sistema existente de carga de documentos.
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
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processFileWithElasticsearchAttachment = processFileWithElasticsearchAttachment;
exports.searchDocumentsWithAttachment = searchDocumentsWithAttachment;
exports.getAttachmentProcessingStats = getAttachmentProcessingStats;
exports.searchDocumentsByContent = searchDocumentsByContent;
var elasticsearch_1 = require("../http/routes/documentos/elasticsearch");
var prisma_1 = require("@/lib/prisma");
var minio_utils_1 = require("@/utils/minio-utils");
/**
 * Función mejorada para procesar archivos que incluye indexación en Elasticsearch
 * con attachment processing para extraer contenido de documentos
 */
function processFileWithElasticsearchAttachment(part, carpetaId, metadata, reemplazarMode, fileIndex) {
    return __awaiter(this, void 0, void 0, function () {
        var fileStartTime, fileName, fileMetadata, _a, carpeta, existingDocument, _b, _c, _d, chunk, e_1_1, numeroVersion, lastVersion, chunks, fileSize, hashIntegridad, _e, _f, _g, chunk, e_2_1, fileBuffer, hashIntegridadHex, s3Path, documento, updatedDoc, elasticsearchMetadata, elasticsearchResponse, elasticsearchError_1, processingTime, error_1;
        var _h, e_1, _j, _k, _l, e_2, _m, _o;
        return __generator(this, function (_p) {
            switch (_p.label) {
                case 0:
                    fileStartTime = Date.now();
                    fileName = part.filename;
                    _p.label = 1;
                case 1:
                    _p.trys.push([1, 41, , 42]);
                    console.log("\uD83D\uDD04 [STREAM] Processing ".concat(fileName, " with Elasticsearch attachment processing..."));
                    fileMetadata = metadata[fileIndex] || {};
                    return [4 /*yield*/, Promise.all([
                            prisma_1.prisma.carpetas.findFirst({
                                where: { id: carpetaId },
                                include: { proyecto: { select: { id: true } } },
                            }),
                            reemplazarMode ? prisma_1.prisma.documentos.findFirst({
                                where: {
                                    nombre_archivo: fileName,
                                    carpeta_id: carpetaId,
                                    eliminado: false,
                                },
                            }) : null,
                        ])];
                case 2:
                    _a = _p.sent(), carpeta = _a[0], existingDocument = _a[1];
                    if (!carpeta) {
                        throw new Error('Folder not found');
                    }
                    if (!(existingDocument && !reemplazarMode)) return [3 /*break*/, 15];
                    _p.label = 3;
                case 3:
                    _p.trys.push([3, 8, 9, 14]);
                    _b = true, _c = __asyncValues(part.file);
                    _p.label = 4;
                case 4: return [4 /*yield*/, _c.next()];
                case 5:
                    if (!(_d = _p.sent(), _h = _d.done, !_h)) return [3 /*break*/, 7];
                    _k = _d.value;
                    _b = false;
                    chunk = _k;
                    _p.label = 6;
                case 6:
                    _b = true;
                    return [3 /*break*/, 4];
                case 7: return [3 /*break*/, 14];
                case 8:
                    e_1_1 = _p.sent();
                    e_1 = { error: e_1_1 };
                    return [3 /*break*/, 14];
                case 9:
                    _p.trys.push([9, , 12, 13]);
                    if (!(!_b && !_h && (_j = _c.return))) return [3 /*break*/, 11];
                    return [4 /*yield*/, _j.call(_c)];
                case 10:
                    _p.sent();
                    _p.label = 11;
                case 11: return [3 /*break*/, 13];
                case 12:
                    if (e_1) throw e_1.error;
                    return [7 /*endfinally*/];
                case 13: return [7 /*endfinally*/];
                case 14: throw new Error("File '".concat(fileName, "' already exists. Use reemplazar=1 to replace it."));
                case 15:
                    numeroVersion = 1;
                    if (!(reemplazarMode && existingDocument)) return [3 /*break*/, 17];
                    return [4 /*yield*/, prisma_1.prisma.documento_versiones.findFirst({
                            where: { documento_id: existingDocument.id },
                            orderBy: { numero_version: 'desc' },
                        })];
                case 16:
                    lastVersion = _p.sent();
                    numeroVersion = lastVersion ? lastVersion.numero_version + 1 : 1;
                    _p.label = 17;
                case 17:
                    chunks = [];
                    fileSize = 0;
                    hashIntegridad = (0, crypto_1.createHash)('sha256');
                    _p.label = 18;
                case 18:
                    _p.trys.push([18, 23, 24, 29]);
                    _e = true, _f = __asyncValues(part.file);
                    _p.label = 19;
                case 19: return [4 /*yield*/, _f.next()];
                case 20:
                    if (!(_g = _p.sent(), _l = _g.done, !_l)) return [3 /*break*/, 22];
                    _o = _g.value;
                    _e = false;
                    chunk = _o;
                    chunks.push(chunk);
                    fileSize += chunk.length;
                    hashIntegridad.update(chunk);
                    _p.label = 21;
                case 21:
                    _e = true;
                    return [3 /*break*/, 19];
                case 22: return [3 /*break*/, 29];
                case 23:
                    e_2_1 = _p.sent();
                    e_2 = { error: e_2_1 };
                    return [3 /*break*/, 29];
                case 24:
                    _p.trys.push([24, , 27, 28]);
                    if (!(!_e && !_l && (_m = _f.return))) return [3 /*break*/, 26];
                    return [4 /*yield*/, _m.call(_f)];
                case 25:
                    _p.sent();
                    _p.label = 26;
                case 26: return [3 /*break*/, 28];
                case 27:
                    if (e_2) throw e_2.error;
                    return [7 /*endfinally*/];
                case 28: return [7 /*endfinally*/];
                case 29:
                    fileBuffer = Buffer.concat(chunks);
                    hashIntegridadHex = hashIntegridad.digest('hex');
                    s3Path = "documentos/".concat(carpeta.proyecto.id, "/").concat(carpetaId, "/").concat(fileName);
                    // Upload to MinIO
                    return [4 /*yield*/, minio_utils_1.minioClient.putObject(minio_utils_1.BUCKET_NAME, s3Path, fileBuffer, {
                            'Content-Type': part.mimetype,
                            'x-amz-meta-filename': fileName,
                            'x-amz-meta-hash': hashIntegridadHex,
                        })];
                case 30:
                    // Upload to MinIO
                    _p.sent();
                    documento = void 0;
                    if (!(reemplazarMode && existingDocument)) return [3 /*break*/, 32];
                    return [4 /*yield*/, Promise.all([
                            prisma_1.prisma.documentos.update({
                                where: { id: existingDocument.id },
                                data: {
                                    extension: (fileName === null || fileName === void 0 ? void 0 : fileName.split('.').pop()) || null,
                                    tipo_mime: part.mimetype,
                                    descripcion: fileMetadata.descripcion || null,
                                    categoria: fileMetadata.categoria || null,
                                    fecha_ultima_actualizacion: new Date(),
                                    tipo_documento_id: parseInt(fileMetadata.tipo_documento_id),
                                },
                            }),
                            // Deactivate previous versions
                            prisma_1.prisma.documento_versiones.updateMany({
                                where: {
                                    documento_id: existingDocument.id,
                                    activa: true,
                                },
                                data: { activa: false },
                            }),
                        ])];
                case 31:
                    updatedDoc = (_p.sent())[0];
                    documento = updatedDoc;
                    return [3 /*break*/, 34];
                case 32: return [4 /*yield*/, prisma_1.prisma.documentos.create({
                        data: {
                            nombre_archivo: fileName,
                            extension: (fileName === null || fileName === void 0 ? void 0 : fileName.split('.').pop()) || null,
                            tipo_mime: part.mimetype,
                            tamano: fileSize,
                            hash_integridad: hashIntegridadHex,
                            descripcion: fileMetadata.descripcion || null,
                            categoria: fileMetadata.categoria || null,
                            fecha_creacion: new Date(),
                            fecha_ultima_actualizacion: new Date(),
                            eliminado: false,
                            carpeta_id: carpetaId,
                            proyecto_id: carpeta.proyecto.id,
                            tipo_documento_id: parseInt(fileMetadata.tipo_documento_id),
                        },
                    })];
                case 33:
                    // Create new document
                    documento = _p.sent();
                    _p.label = 34;
                case 34: 
                // Create document version
                return [4 /*yield*/, prisma_1.prisma.documento_versiones.create({
                        data: {
                            documento_id: documento.id,
                            numero_version: numeroVersion,
                            tamano: fileSize,
                            hash_integridad: hashIntegridadHex,
                            s3_path: s3Path,
                            fecha_creacion: new Date(),
                            activa: true,
                        },
                    })];
                case 35:
                    // Create document version
                    _p.sent();
                    _p.label = 36;
                case 36:
                    _p.trys.push([36, 39, , 40]);
                    console.log("\uD83D\uDD0D [ELASTICSEARCH] Indexing ".concat(fileName, " with attachment processing..."));
                    elasticsearchMetadata = {
                        documento_id: documento.id,
                        carpeta_id: carpetaId,
                        proyecto_id: carpeta.proyecto.id,
                        tipo_documento_id: parseInt(fileMetadata.tipo_documento_id),
                        descripcion: fileMetadata.descripcion || null,
                        categoria: fileMetadata.categoria || null,
                        fecha_creacion: new Date().toISOString(),
                        fecha_ultima_actualizacion: new Date().toISOString(),
                    };
                    return [4 /*yield*/, (0, elasticsearch_1.uploadDocumentToAttachmentProcess)(fileBuffer, fileName, part.mimetype, elasticsearchMetadata)];
                case 37:
                    elasticsearchResponse = _p.sent();
                    console.log("\u2705 [ELASTICSEARCH] Document indexed successfully: ".concat(elasticsearchResponse._id));
                    // Opcional: Guardar el ID de Elasticsearch en la base de datos para referencia
                    return [4 /*yield*/, prisma_1.prisma.documentos.update({
                            where: { id: documento.id },
                            data: {
                                elasticsearch_id: elasticsearchResponse._id,
                            },
                        })];
                case 38:
                    // Opcional: Guardar el ID de Elasticsearch en la base de datos para referencia
                    _p.sent();
                    return [3 /*break*/, 40];
                case 39:
                    elasticsearchError_1 = _p.sent();
                    // No fallar el proceso completo si Elasticsearch falla
                    console.error("\u26A0\uFE0F [ELASTICSEARCH] Warning: Failed to index document in Elasticsearch:", elasticsearchError_1);
                    console.log("\uD83D\uDCDD [INFO] Document uploaded to MinIO successfully, but Elasticsearch indexing failed");
                    return [3 /*break*/, 40];
                case 40:
                    processingTime = Date.now() - fileStartTime;
                    console.log("\u2705 [SUCCESS] File processed in ".concat(processingTime, "ms: ").concat(fileName));
                    return [2 /*return*/, {
                            id: documento.id,
                            nombre_archivo: fileName,
                            tamano: fileSize,
                            hash_integridad: hashIntegridadHex,
                            s3_path: s3Path,
                            numero_version: numeroVersion,
                            processing_time_ms: processingTime,
                        }];
                case 41:
                    error_1 = _p.sent();
                    console.error("\u274C [ERROR] Failed to process file ".concat(fileName, ":"), error_1);
                    throw error_1;
                case 42: return [2 /*return*/];
            }
        });
    });
}
/**
 * Función para buscar documentos usando Elasticsearch con attachment processing
 */
function searchDocumentsWithAttachment(query, filters) {
    return __awaiter(this, void 0, void 0, function () {
        var searchResults, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    console.log("\uD83D\uDD0D [SEARCH] Searching documents with query: \"".concat(query, "\""));
                    return [4 /*yield*/, (0, elasticsearch_1.searchProcessedDocuments)(query, filters)];
                case 1:
                    searchResults = _a.sent();
                    console.log("\u2705 [SEARCH] Found ".concat(searchResults.hits.total.value, " documents"));
                    return [2 /*return*/, {
                            total: searchResults.hits.total.value,
                            documents: searchResults.hits.hits.map(function (hit) { return ({
                                id: hit._id,
                                score: hit._score,
                                filename: hit._source.filename,
                                content_type: hit._source.content_type,
                                metadata: hit._source.metadata,
                                attachment: hit._source.attachment,
                                highlights: hit.highlight,
                            }); }),
                        }];
                case 2:
                    error_2 = _a.sent();
                    console.error('❌ [SEARCH] Error searching documents:', error_2);
                    throw error_2;
                case 3: return [2 /*return*/];
            }
        });
    });
}
/**
 * Función para obtener estadísticas del sistema de attachment processing
 */
function getAttachmentProcessingStats() {
    return __awaiter(this, void 0, void 0, function () {
        var stats, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    console.log("\uD83D\uDCCA [STATS] Getting attachment processing statistics...");
                    return [4 /*yield*/, (0, elasticsearch_1.getAttachmentProcessStats)()];
                case 1:
                    stats = _a.sent();
                    console.log("\u2705 [STATS] Retrieved statistics successfully");
                    return [2 /*return*/, {
                            total_documents: stats.total_documents,
                            index_size_bytes: stats.index_size,
                            index_size_mb: Math.round(stats.index_size / 1024 / 1024 * 100) / 100,
                            health: stats.health,
                        }];
                case 2:
                    error_3 = _a.sent();
                    console.error('❌ [STATS] Error getting statistics:', error_3);
                    throw error_3;
                case 3: return [2 /*return*/];
            }
        });
    });
}
/**
 * Función para buscar documentos por contenido extraído
 * Útil para encontrar documentos que contengan texto específico
 */
function searchDocumentsByContent(contentQuery, options) {
    return __awaiter(this, void 0, void 0, function () {
        var searchResults, documents, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    console.log("\uD83D\uDD0D [CONTENT_SEARCH] Searching by content: \"".concat(contentQuery, "\""));
                    return [4 /*yield*/, (0, elasticsearch_1.searchProcessedDocuments)(contentQuery, {
                            carpeta_id: options === null || options === void 0 ? void 0 : options.carpeta_id,
                            proyecto_id: options === null || options === void 0 ? void 0 : options.proyecto_id,
                            tipo_documento_id: options === null || options === void 0 ? void 0 : options.tipo_documento_id,
                        })];
                case 1:
                    searchResults = _a.sent();
                    documents = searchResults.hits.hits.slice(0, (options === null || options === void 0 ? void 0 : options.limit) || 10);
                    console.log("\u2705 [CONTENT_SEARCH] Found ".concat(documents.length, " relevant documents"));
                    return [2 /*return*/, {
                            total: searchResults.hits.total.value,
                            documents: documents.map(function (hit) {
                                var _a, _b, _c, _d;
                                return ({
                                    id: hit._id,
                                    score: hit._score,
                                    filename: hit._source.filename,
                                    content_type: hit._source.content_type,
                                    extracted_content: ((_a = hit._source.attachment) === null || _a === void 0 ? void 0 : _a.content) || '',
                                    extracted_title: ((_b = hit._source.attachment) === null || _b === void 0 ? void 0 : _b.title) || '',
                                    extracted_author: ((_c = hit._source.attachment) === null || _c === void 0 ? void 0 : _c.author) || '',
                                    extracted_keywords: ((_d = hit._source.attachment) === null || _d === void 0 ? void 0 : _d.keywords) || [],
                                    metadata: hit._source.metadata,
                                    highlights: hit.highlight,
                                });
                            }),
                        }];
                case 2:
                    error_4 = _a.sent();
                    console.error('❌ [CONTENT_SEARCH] Error searching by content:', error_4);
                    throw error_4;
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Importar createHash para el ejemplo
var crypto_1 = require("crypto");
