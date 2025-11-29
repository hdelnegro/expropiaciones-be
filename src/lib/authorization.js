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
exports.getCurrentUserId = getCurrentUserId;
exports.loadUserAbility = loadUserAbility;
exports.requirePermission = requirePermission;
exports.requirePermissionWithConditions = requirePermissionWithConditions;
exports.checkUserPermission = checkUserPermission;
exports.getFilterConditions = getFilterConditions;
var abilities_1 = require("./abilities");
var prisma_1 = require("./prisma");
// Función helper para obtener el ID del usuario desde el token JWT
function getCurrentUserId(request) {
    try {
        // Verificar si hay un token en el header Authorization
        var authHeader = request.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }
        // Extraer el token
        var token = authHeader.substring(7);
        // Verificar y decodificar el token JWT
        var decoded = request.server.jwt.verify(token);
        if (decoded && decoded.sub) {
            return parseInt(decoded.sub);
        }
        return null;
    }
    catch (error) {
        console.error('Error getting user ID from token:', error);
        return null;
    }
}
// Middleware para cargar la habilidad del usuario
function loadUserAbility(request, reply) {
    return __awaiter(this, void 0, void 0, function () {
        var userId, user, ability, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    userId = getCurrentUserId(request);
                    console.log('userId por aqui', userId);
                    if (!userId) {
                        // Si no hay usuario autenticado, continuar sin habilidad
                        request.ability = undefined;
                        request.user = undefined;
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, prisma_1.prisma.usuarios.findFirst({
                            where: {
                                id: userId,
                                activo: true,
                            },
                            include: {
                                rol: true,
                                organizacion: {
                                    select: {
                                        nombre: true,
                                        tipo: true,
                                    },
                                }
                            },
                        })];
                case 1:
                    user = _a.sent();
                    if (!user) {
                        return [2 /*return*/, reply.status(403).send({
                                success: false,
                                message: 'Usuario no encontrado o inactivo'
                            })];
                    }
                    return [4 /*yield*/, (0, abilities_1.createAbilityFor)(user)];
                case 2:
                    ability = _a.sent();
                    // Asignar al request
                    request.ability = ability;
                    request.user = user;
                    return [2 /*return*/, ability];
                case 3:
                    error_1 = _a.sent();
                    return [2 /*return*/, reply.status(403).send({
                            success: false,
                            message: 'Error al cargar permisos del usuario'
                        })];
                case 4: return [2 /*return*/];
            }
        });
    });
}
// Middleware para verificar permisos
function requirePermission(action, subject) {
    var _this = this;
    return function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
        var canPerform;
        return __generator(this, function (_a) {
            if (!request.ability) {
                return [2 /*return*/, reply.status(403).send({
                        success: false,
                        message: 'Habilidades no cargadas'
                    })];
            }
            canPerform = request.ability.can(action, subject);
            if (!canPerform) {
                return [2 /*return*/, reply.status(403).send({
                        success: false,
                        message: "No tienes permisos para ".concat(action, " ").concat(subject)
                    })];
            }
            return [2 /*return*/];
        });
    }); };
}
// Middleware para verificar permisos con condiciones específicas
function requirePermissionWithConditions(action, subject, getConditions) {
    var _this = this;
    return function (request, reply) { return __awaiter(_this, void 0, void 0, function () {
        var conditions, canPerform;
        return __generator(this, function (_a) {
            if (!request.ability) {
                return [2 /*return*/, reply.status(403).send({
                        success: false,
                        message: 'Habilidades no cargadas'
                    })];
            }
            conditions = getConditions(request);
            canPerform = request.ability.can(action, subject, conditions);
            if (!canPerform) {
                return [2 /*return*/, reply.status(403).send({
                        success: false,
                        message: "No tienes permisos para ".concat(action, " ").concat(subject, " con las condiciones especificadas")
                    })];
            }
            return [2 /*return*/];
        });
    }); };
}
// Helper para verificar permisos en el código
function checkUserPermission(ability, action, subject, conditions) {
    return ability.can(action, subject, conditions);
}
// Helper para obtener condiciones de filtrado para consultas Prisma
function getFilterConditions(ability, action, subject) {
    var rules = ability.rulesFor(action, subject);
    if (rules.length === 0) {
        return { id: -1 }; // Condición que nunca se cumple
    }
    // Filtrar solo las reglas que tienen condiciones específicas
    var rulesWithConditions = rules.filter(function (rule) { return rule.conditions && Object.keys(rule.conditions).length > 0; });
    // Si no hay reglas con condiciones específicas, significa que el usuario puede acceder a todos los registros
    if (rulesWithConditions.length === 0) {
        return {}; // Sin filtros adicionales
    }
    var conditions = rulesWithConditions.map(function (rule) { return rule.conditions; });
    if (conditions.length === 1) {
        return conditions[0];
    }
    return { OR: conditions };
}
