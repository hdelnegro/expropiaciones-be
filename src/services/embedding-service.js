"use strict";
var __makeTemplateObject = (this && this.__makeTemplateObject) || function (cooked, raw) {
    if (Object.defineProperty) { Object.defineProperty(cooked, "raw", { value: raw }); } else { cooked.raw = raw; }
    return cooked;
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
exports.embeddingService = exports.EmbeddingService = void 0;
var ollama_1 = require("@langchain/ollama");
var EmbeddingService = /** @class */ (function () {
    function EmbeddingService() {
        this.CHUNK_SIZE = 1000; // caracteres por chunk
        this.OVERLAP_SIZE = 200; // caracteres de overlap
        // Initialize OllamaEmbeddings with the specified configuration
        this.embeddingModel = new ollama_1.OllamaEmbeddings({
            model: "znbang/bge:small-en-v1.5-q8_0",
            baseUrl: "http://100.24.10.118:11434", // Your IP and port
        });
    }
    /**
     * Generate embedding for a given text
     * @param text - The text to generate embedding for
     * @returns Promise<number[]> - The embedding vector
     */
    EmbeddingService.prototype.generateEmbedding = function (text) {
        return __awaiter(this, void 0, void 0, function () {
            var embedding, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        console.log("\uD83D\uDD04 [EMBEDDING] Generating embedding for text: ".concat(text.substring(0, 100), "..."));
                        return [4 /*yield*/, this.embeddingModel.embedQuery(text)];
                    case 1:
                        embedding = _a.sent();
                        console.log("\u2705 [EMBEDDING] Generated embedding with ".concat(embedding.length, " dimensions"));
                        return [2 /*return*/, embedding];
                    case 2:
                        error_1 = _a.sent();
                        console.error('❌ [EMBEDDING] Error generating embedding:', error_1);
                        throw new Error("Failed to generate embedding: ".concat(error_1 instanceof Error ? error_1.message : 'Unknown error'));
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Generate embeddings for multiple texts
     * @param texts - Array of texts to generate embeddings for
     * @returns Promise<number[][]> - Array of embedding vectors
     */
    EmbeddingService.prototype.generateEmbeddings = function (texts) {
        return __awaiter(this, void 0, void 0, function () {
            var embeddings, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        console.log("\uD83D\uDD04 [EMBEDDING] Generating embeddings for ".concat(texts.length, " texts..."));
                        return [4 /*yield*/, this.embeddingModel.embedDocuments(texts)];
                    case 1:
                        embeddings = _a.sent();
                        console.log("\u2705 [EMBEDDING] Generated ".concat(embeddings.length, " embeddings"));
                        return [2 /*return*/, embeddings];
                    case 2:
                        error_2 = _a.sent();
                        console.error('❌ [EMBEDDING] Error generating embeddings:', error_2);
                        throw new Error("Failed to generate embeddings: ".concat(error_2 instanceof Error ? error_2.message : 'Unknown error'));
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Extract text content from document metadata for embedding
     * @param document - Document object with metadata
     * @returns string - Combined text for embedding
     */
    EmbeddingService.prototype.extractTextForEmbedding = function (document) {
        var parts = [];
        // Add filename
        parts.push(document.nombre_archivo);
        // Add description if available
        if (document.descripcion) {
            parts.push(document.descripcion);
        }
        // Add category if available
        if (document.categoria) {
            parts.push(document.categoria);
        }
        // Add tags if available
        if (document.etiquetas && document.etiquetas.length > 0) {
            parts.push(document.etiquetas.join(' '));
        }
        // Add document type information if available
        if (document.tipo_documento) {
            parts.push(document.tipo_documento.nombre);
            if (document.tipo_documento.descripcion) {
                parts.push(document.tipo_documento.descripcion);
            }
        }
        return parts.join(' ').trim();
    };
    /**
     * Split text into chunks with overlap for better semantic search
     * @param text - The text to split into chunks
     * @returns DocumentChunk[] - Array of text chunks with metadata
     */
    EmbeddingService.prototype.splitTextIntoChunks = function (text) {
        if (!text || text.trim().length === 0) {
            return [];
        }
        var chunks = [];
        var textLength = text.length;
        var currentPosition = 0;
        var chunkIndex = 0;
        while (currentPosition < textLength) {
            var endPosition = Math.min(currentPosition + this.CHUNK_SIZE, textLength);
            // Try to break at word boundary if possible
            var actualEndPosition = endPosition;
            if (endPosition < textLength) {
                var lastSpaceIndex = text.lastIndexOf(' ', endPosition);
                if (lastSpaceIndex > currentPosition + this.CHUNK_SIZE * 0.7) {
                    actualEndPosition = lastSpaceIndex;
                }
            }
            var chunkText = text.substring(currentPosition, actualEndPosition).trim();
            if (chunkText.length > 0) {
                chunks.push({
                    text: chunkText,
                    index: chunkIndex,
                    startPosition: currentPosition,
                    endPosition: actualEndPosition,
                });
                chunkIndex++;
            }
            // Move to next chunk with overlap, but ensure we make progress
            var nextStartPosition = actualEndPosition - this.OVERLAP_SIZE;
            currentPosition = Math.max(nextStartPosition, currentPosition + this.CHUNK_SIZE - this.OVERLAP_SIZE);
            // Prevent infinite loop - ensure we always move forward
            if (currentPosition >= actualEndPosition) {
                currentPosition = actualEndPosition;
            }
            // If we've reached the end, break
            if (currentPosition >= textLength) {
                break;
            }
        }
        console.log("\uD83D\uDCC4 [CHUNKING] Split text into ".concat(chunks.length, " chunks"));
        return chunks;
    };
    /**
     * Generate embeddings for document chunks and save to database
     * @param documentoId - ID of the document
     * @param text - The text to chunk and embed
     * @param metadata - Additional metadata for embedding context
     * @returns Promise<number> - Number of chunks created
     */
    EmbeddingService.prototype.generateAndSaveChunkEmbeddings = function (documentoId, text, metadata) {
        return __awaiter(this, void 0, void 0, function () {
            var fullText, chunks, chunkTexts, embeddings_1, prisma, chunkData, _i, chunkData_1, chunk, importError_1, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 10, , 11]);
                        console.log("\uD83D\uDD04 [CHUNKS] Generating chunks for document ".concat(documentoId, "..."));
                        fullText = this.combineTextWithMetadata(text, metadata);
                        chunks = this.splitTextIntoChunks(fullText);
                        if (chunks.length === 0) {
                            console.log("\u26A0\uFE0F [CHUNKS] No chunks created for document ".concat(documentoId));
                            return [2 /*return*/, 0];
                        }
                        // Generate embeddings for all chunks in parallel
                        console.log("\uD83D\uDD04 [EMBEDDING] Generating embeddings for ".concat(chunks.length, " chunks..."));
                        chunkTexts = chunks.map(function (chunk) { return chunk.text; });
                        return [4 /*yield*/, this.generateEmbeddings(chunkTexts)];
                    case 1:
                        embeddings_1 = _a.sent();
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 8, , 9]);
                        return [4 /*yield*/, Promise.resolve().then(function () { return require('../lib/prisma'); })];
                    case 3:
                        prisma = (_a.sent()).prisma;
                        chunkData = chunks.map(function (chunk, index) { return ({
                            documento_id: documentoId,
                            chunk_text: chunk.text,
                            chunk_index: chunk.index,
                            start_position: chunk.startPosition,
                            end_position: chunk.endPosition,
                            embedding: embeddings_1[index],
                        }); });
                        // Use raw SQL query since Prisma client doesn't recognize the new table yet
                        console.log("\u26A0\uFE0F [CHUNKS] Using raw SQL query for documento_chunks table...");
                        _i = 0, chunkData_1 = chunkData;
                        _a.label = 4;
                    case 4:
                        if (!(_i < chunkData_1.length)) return [3 /*break*/, 7];
                        chunk = chunkData_1[_i];
                        return [4 /*yield*/, prisma.$executeRaw(templateObject_1 || (templateObject_1 = __makeTemplateObject(["\n            INSERT INTO documento_chunks (documento_id, chunk_text, chunk_index, start_position, end_position, embedding, created_at, updated_at)\n            VALUES (", ", ", ", ", ", ", ", ", ", ", ", NOW(), NOW())\n          "], ["\n            INSERT INTO documento_chunks (documento_id, chunk_text, chunk_index, start_position, end_position, embedding, created_at, updated_at)\n            VALUES (", ", ", ", ", ", ", ", ", ", ", ", NOW(), NOW())\n          "])), chunk.documento_id, chunk.chunk_text, chunk.chunk_index, chunk.start_position, chunk.end_position, chunk.embedding)];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 4];
                    case 7: return [3 /*break*/, 9];
                    case 8:
                        importError_1 = _a.sent();
                        console.error("\u274C [CHUNKS] Failed to import Prisma client:", importError_1);
                        throw new Error('Database connection failed');
                    case 9:
                        console.log("\u2705 [CHUNKS] Created ".concat(chunks.length, " chunks with embeddings for document ").concat(documentoId));
                        return [2 /*return*/, chunks.length];
                    case 10:
                        error_3 = _a.sent();
                        console.error("\u274C [CHUNKS] Error generating chunks for document ".concat(documentoId, ":"), error_3);
                        throw new Error("Failed to generate chunks: ".concat(error_3 instanceof Error ? error_3.message : 'Unknown error'));
                    case 11: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Combine document text with metadata for better embedding context
     * @param text - Main document text
     * @param metadata - Document metadata
     * @returns string - Combined text
     */
    EmbeddingService.prototype.combineTextWithMetadata = function (text, metadata) {
        var parts = [];
        // Add metadata first for context
        if (metadata === null || metadata === void 0 ? void 0 : metadata.nombre_archivo) {
            parts.push("Archivo: ".concat(metadata.nombre_archivo));
        }
        if (metadata === null || metadata === void 0 ? void 0 : metadata.descripcion) {
            parts.push("Descripci\u00F3n: ".concat(metadata.descripcion));
        }
        if (metadata === null || metadata === void 0 ? void 0 : metadata.categoria) {
            parts.push("Categor\u00EDa: ".concat(metadata.categoria));
        }
        if ((metadata === null || metadata === void 0 ? void 0 : metadata.etiquetas) && metadata.etiquetas.length > 0) {
            parts.push("Etiquetas: ".concat(metadata.etiquetas.join(', ')));
        }
        if (metadata === null || metadata === void 0 ? void 0 : metadata.tipo_documento) {
            parts.push("Tipo: ".concat(metadata.tipo_documento));
        }
        // Add main text
        if (text.trim()) {
            parts.push(text);
        }
        return parts.join('\n\n').trim();
    };
    /**
     * Test the embedding service connection
     * @returns Promise<boolean> - True if connection is successful
     */
    EmbeddingService.prototype.testConnection = function () {
        return __awaiter(this, void 0, void 0, function () {
            var testEmbedding, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        console.log('🔄 [EMBEDDING] Testing connection to Ollama...');
                        return [4 /*yield*/, this.generateEmbedding("test connection")];
                    case 1:
                        testEmbedding = _a.sent();
                        console.log('✅ [EMBEDDING] Connection test successful');
                        return [2 /*return*/, testEmbedding.length > 0];
                    case 2:
                        error_4 = _a.sent();
                        console.error('❌ [EMBEDDING] Connection test failed:', error_4);
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    return EmbeddingService;
}());
exports.EmbeddingService = EmbeddingService;
// Export singleton instance
exports.embeddingService = new EmbeddingService();
var templateObject_1;
