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
exports.authorization = void 0;
var fastify_plugin_1 = require("fastify-plugin");
var authorization_1 = require("@/lib/authorization");
exports.authorization = (0, fastify_plugin_1.fastifyPlugin)(function (app) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        // Registrar el middleware de carga de habilidades
        app.addHook('preHandler', authorization_1.loadUserAbility);
        // Helper para registrar rutas con autorización
        app.decorate('authorize', {
            // Decorador para verificar permisos simples
            require: function (action, subject) {
                return (0, authorization_1.requirePermission)(action, subject);
            },
            // Decorador para verificar permisos con condiciones
            requireWithConditions: function (action, subject, getConditions) {
                return (0, authorization_1.requirePermissionWithConditions)(action, subject, getConditions);
            }
        });
        // Helper para verificar permisos en el código
        app.decorate('checkPermission', function (request, action, subject, conditions) {
            if (!request.ability) {
                throw new Error('Habilidades no cargadas');
            }
            return request.ability.can(action, subject, conditions);
        });
        // Helper para obtener condiciones de filtrado
        app.decorate('getFilterConditions', function (request, action, subject) {
            if (!request.ability) {
                throw new Error('Habilidades no cargadas');
            }
            var rules = request.ability.rulesFor(action, subject);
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
        });
        return [2 /*return*/];
    });
}); });
