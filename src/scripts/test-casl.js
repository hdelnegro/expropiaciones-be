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
exports.testCASL = testCASL;
var prisma_1 = require("@/lib/prisma");
var abilities_1 = require("@/lib/abilities");
// Script para probar CASL con diferentes usuarios y roles
function testCASL() {
    return __awaiter(this, void 0, void 0, function () {
        var usuarios, _i, usuarios_1, usuario, ability, tests, _a, tests_1, test, canDo, status_1, canReadOwnDivisionProjects, canReadOwnProjects, canReadDepartmentUsers, canReadDocuments, canReadDocumentsWithConditions, projectRules, conditions, error_1;
        var _b, _c, _d;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    console.log('🧪 Iniciando pruebas de CASL...\n');
                    _e.label = 1;
                case 1:
                    _e.trys.push([1, 7, 8, 10]);
                    return [4 /*yield*/, prisma_1.prisma.usuarios.findMany({
                            include: {
                                rol: true,
                                organizacion: true,
                            },
                            take: 5
                        })];
                case 2:
                    usuarios = _e.sent();
                    if (usuarios.length === 0) {
                        console.log('❌ No se encontraron usuarios para probar');
                        return [2 /*return*/];
                    }
                    console.log("\uD83D\uDCCA Probando con ".concat(usuarios.length, " usuarios:\n"));
                    _i = 0, usuarios_1 = usuarios;
                    _e.label = 3;
                case 3:
                    if (!(_i < usuarios_1.length)) return [3 /*break*/, 6];
                    usuario = usuarios_1[_i];
                    console.log("\uD83D\uDC64 Usuario: ".concat(usuario.nombre_completo || 'Sin nombre'));
                    console.log("   Perfil: ".concat(usuario.rol.nombre));
                    console.log("   Divisi\u00F3n: ".concat(((_b = usuario.division) === null || _b === void 0 ? void 0 : _b.nombre) || 'Sin división'));
                    console.log("   Departamento: ".concat(((_c = usuario.departamento) === null || _c === void 0 ? void 0 : _c.nombre) || 'Sin departamento'));
                    console.log("   Unidad: ".concat(((_d = usuario.unidad) === null || _d === void 0 ? void 0 : _d.nombre) || 'Sin unidad'));
                    return [4 /*yield*/, (0, abilities_1.createAbilityFor)(usuario)];
                case 4:
                    ability = _e.sent();
                    tests = [
                        { action: 'read', subject: 'proyectos' },
                        { action: 'create', subject: 'proyectos' },
                        { action: 'update', subject: 'proyectos' },
                        { action: 'delete', subject: 'proyectos' },
                        { action: 'read', subject: 'documentos' },
                        { action: 'create', subject: 'documentos' },
                        { action: 'read', subject: 'usuarios' },
                        { action: 'manage', subject: 'all' },
                    ];
                    console.log('   Permisos:');
                    for (_a = 0, tests_1 = tests; _a < tests_1.length; _a++) {
                        test = tests_1[_a];
                        canDo = ability.can(test.action, test.subject);
                        status_1 = canDo ? '✅' : '❌';
                        console.log("     ".concat(status_1, " ").concat(test.action, " ").concat(test.subject));
                    }
                    // Probar condiciones específicas
                    console.log('   Condiciones específicas:');
                    canReadOwnDivisionProjects = ability.can('read', 'proyectos', {
                        division_id: usuario.division_id
                    });
                    console.log("     ".concat(canReadOwnDivisionProjects ? '✅' : '❌', " read proyectos de su divisi\u00F3n"));
                    canReadOwnProjects = ability.can('read', 'proyectos', {
                        creado_por: usuario.id
                    });
                    console.log("     ".concat(canReadOwnProjects ? '✅' : '❌', " read proyectos que cre\u00F3"));
                    // Probar lectura de usuarios de su departamento
                    if (usuario.departamento_id) {
                        canReadDepartmentUsers = ability.can('read', 'usuarios', {
                            departamento_id: usuario.departamento_id
                        });
                        console.log("     ".concat(canReadDepartmentUsers ? '✅' : '❌', " read usuarios de su departamento"));
                    }
                    // Probar permisos específicos para invitados
                    if (usuario.rol.nombre === 'Invitado') {
                        console.log('   Permisos específicos de invitado:');
                        canReadDocuments = ability.can('read', 'documentos');
                        canReadDocumentsWithConditions = ability.can('read', 'documentos', {
                            proyecto: { division_id: usuario.division_id }
                        });
                        console.log("     ".concat(canReadDocuments ? '✅' : '❌', " read documentos (general)"));
                        console.log("     ".concat(canReadDocumentsWithConditions ? '✅' : '❌', " read documentos de su divisi\u00F3n"));
                    }
                    projectRules = ability.rulesFor('read', 'proyectos');
                    console.log("   Reglas para consultas Prisma: ".concat(projectRules.length, " reglas encontradas"));
                    if (projectRules.length > 0) {
                        conditions = projectRules.map(function (rule) { return rule.conditions || {}; });
                        console.log("     Condiciones: ".concat(JSON.stringify(conditions, null, 2)));
                    }
                    console.log(''); // Línea en blanco
                    _e.label = 5;
                case 5:
                    _i++;
                    return [3 /*break*/, 3];
                case 6:
                    console.log('✅ Pruebas de CASL completadas');
                    return [3 /*break*/, 10];
                case 7:
                    error_1 = _e.sent();
                    console.error('❌ Error en las pruebas de CASL:', error_1);
                    return [3 /*break*/, 10];
                case 8: return [4 /*yield*/, prisma_1.prisma.$disconnect()];
                case 9:
                    _e.sent();
                    return [7 /*endfinally*/];
                case 10: return [2 /*return*/];
            }
        });
    });
}
// Ejecutar las pruebas si se llama directamente
if (require.main === module) {
    testCASL();
}
