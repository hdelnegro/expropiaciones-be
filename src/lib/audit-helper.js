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
exports.registrarAuditoria = registrarAuditoria;
exports.registrarCambioOrganizacionUsuario = registrarCambioOrganizacionUsuario;
exports.registrarCambioNombreUsuario = registrarCambioNombreUsuario;
exports.registrarCambioRolUsuario = registrarCambioRolUsuario;
exports.registrarCambioNombreOrganizacion = registrarCambioNombreOrganizacion;
exports.registrarCambioOrganizacionPadre = registrarCambioOrganizacionPadre;
exports.registrarCambioEstadoOrganizacion = registrarCambioEstadoOrganizacion;
var prisma_1 = require("./prisma");
function registrarAuditoria(usuarioId, accion, entidad, entidadId, descripcion, datosAnteriores, datosNuevos) {
    return __awaiter(this, void 0, void 0, function () {
        var error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.auditorias.create({
                            data: {
                                usuario_id: usuarioId,
                                accion: accion,
                                entidad: entidad,
                                entidad_id: entidadId,
                                descripcion: descripcion,
                                // Los datos anteriores y nuevos se pueden incluir en la descripción
                                // o agregar campos JSON a la tabla si se necesita más detalle
                            }
                        })];
                case 1: return [2 /*return*/, _a.sent()];
                case 2:
                    error_1 = _a.sent();
                    console.error('Error registrando auditoría:', error_1);
                    // No lanzar error para no interrumpir el flujo principal
                    return [2 /*return*/, null];
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función específica para cambios de organización de usuarios
function registrarCambioOrganizacionUsuario(usuarioId, usuarioAuditor, organizacionAnterior, organizacionNueva) {
    return __awaiter(this, void 0, void 0, function () {
        var nombreAnterior, nombreNuevo;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    nombreAnterior = (organizacionAnterior === null || organizacionAnterior === void 0 ? void 0 : organizacionAnterior.nombre) || 'Sin organización';
                    nombreNuevo = (organizacionNueva === null || organizacionNueva === void 0 ? void 0 : organizacionNueva.nombre) || 'Sin organización';
                    return [4 /*yield*/, registrarAuditoria(usuarioAuditor, 'cambio_organizacion', 'usuarios', usuarioId, "Usuario cambi\u00F3 de organizaci\u00F3n de \"".concat(nombreAnterior, "\" a \"").concat(nombreNuevo, "\""))];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
// Función específica para cambios de nombre de usuarios
function registrarCambioNombreUsuario(usuarioId, usuarioAuditor, nombreAnterior, nombreNuevo) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, registrarAuditoria(usuarioAuditor, 'cambio_nombre', 'usuarios', usuarioId, "Usuario cambi\u00F3 nombre de \"".concat(nombreAnterior || 'Sin nombre', "\" a \"").concat(nombreNuevo || 'Sin nombre', "\""))];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
// Función específica para cambios de rol de usuarios
function registrarCambioRolUsuario(usuarioId, usuarioAuditor, rolAnterior, rolNuevo, nombreUsuario) {
    return __awaiter(this, void 0, void 0, function () {
        var nombreUsuarioTexto, usuario, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    nombreUsuarioTexto = nombreUsuario;
                    if (!!nombreUsuarioTexto) return [3 /*break*/, 4];
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, prisma_1.prisma.usuarios.findUnique({
                            where: { id: usuarioId },
                            select: { nombre_completo: true }
                        })];
                case 2:
                    usuario = _a.sent();
                    nombreUsuarioTexto = (usuario === null || usuario === void 0 ? void 0 : usuario.nombre_completo) || "Usuario ID ".concat(usuarioId);
                    return [3 /*break*/, 4];
                case 3:
                    error_2 = _a.sent();
                    nombreUsuarioTexto = "Usuario ID ".concat(usuarioId);
                    return [3 /*break*/, 4];
                case 4: return [4 /*yield*/, registrarAuditoria(usuarioAuditor, 'cambio_rol', 'usuarios', usuarioId, "Usuario \"".concat(nombreUsuarioTexto, "\" cambi\u00F3 rol de \"").concat(rolAnterior.nombre, "\" a \"").concat(rolNuevo.nombre, "\""))];
                case 5: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
// Función específica para cambios de nombre de organizaciones
function registrarCambioNombreOrganizacion(organizacionId, usuarioAuditor, nombreAnterior, nombreNuevo) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, registrarAuditoria(usuarioAuditor, 'cambio_nombre_organizacion', 'organizaciones', organizacionId, "Organizaci\u00F3n cambi\u00F3 nombre de \"".concat(nombreAnterior, "\" a \"").concat(nombreNuevo, "\""))];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
// Función específica para cambios de organización padre
function registrarCambioOrganizacionPadre(organizacionId, usuarioAuditor, padreAnterior, padreNuevo) {
    return __awaiter(this, void 0, void 0, function () {
        var nombreAnterior, nombreNuevo;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    nombreAnterior = (padreAnterior === null || padreAnterior === void 0 ? void 0 : padreAnterior.nombre) || 'Sin organización padre';
                    nombreNuevo = (padreNuevo === null || padreNuevo === void 0 ? void 0 : padreNuevo.nombre) || 'Sin organización padre';
                    return [4 /*yield*/, registrarAuditoria(usuarioAuditor, 'cambio_organizacion_padre', 'organizaciones', organizacionId, "Organizaci\u00F3n cambi\u00F3 padre de \"".concat(nombreAnterior, "\" a \"").concat(nombreNuevo, "\""))];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
// Función específica para cambios de estado de organizaciones
function registrarCambioEstadoOrganizacion(organizacionId, usuarioAuditor, estadoAnterior, estadoNuevo) {
    return __awaiter(this, void 0, void 0, function () {
        var estadoAnteriorTexto, estadoNuevoTexto;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    estadoAnteriorTexto = estadoAnterior ? 'Activa' : 'Inactiva';
                    estadoNuevoTexto = estadoNuevo ? 'Activa' : 'Inactiva';
                    return [4 /*yield*/, registrarAuditoria(usuarioAuditor, 'cambio_estado_organizacion', 'organizaciones', organizacionId, "Organizaci\u00F3n cambi\u00F3 estado de \"".concat(estadoAnteriorTexto, "\" a \"").concat(estadoNuevoTexto, "\""))];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
