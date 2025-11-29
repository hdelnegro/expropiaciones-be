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
exports.createAbilityFor = createAbilityFor;
exports.checkPermission = checkPermission;
exports.getPrismaConditions = getPrismaConditions;
exports.getEtapasTipoPermitidasParaOrganizacion = getEtapasTipoPermitidasParaOrganizacion;
exports.getCarpetasFilterConditions = getCarpetasFilterConditions;
exports.getEtapasPermisosParaEntidad = getEtapasPermisosParaEntidad;
exports.crearEtapaPermiso = crearEtapaPermiso;
exports.eliminarEtapaPermiso = eliminarEtapaPermiso;
exports.getEtapasPermitidasParaUsuario = getEtapasPermitidasParaUsuario;
exports.getCarpetasPermisosParaEntidad = getCarpetasPermisosParaEntidad;
exports.crearCarpetaPermiso = crearCarpetaPermiso;
exports.eliminarCarpetaPermiso = eliminarCarpetaPermiso;
exports.getCarpetasPermitidasParaUsuario = getCarpetasPermitidasParaUsuario;
exports.obtenerCarpetasHijasRecursivas = obtenerCarpetasHijasRecursivas;
exports.crearCarpetaPermisoConHijas = crearCarpetaPermisoConHijas;
exports.propagarPermisosACarpetasHijas = propagarPermisosACarpetasHijas;
exports.actualizarCarpetaPermisoConHijas = actualizarCarpetaPermisoConHijas;
var ability_1 = require("@casl/ability");
var prisma_1 = require("./prisma");
// Función para crear las habilidades basadas en el usuario
function createAbilityFor(user) {
    return __awaiter(this, void 0, void 0, function () {
        var _a, can, cannot, build;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = new ability_1.AbilityBuilder(ability_1.createMongoAbility), can = _a.can, cannot = _a.cannot, build = _a.build;
                    // Cargar permisos desde la base de datos
                    return [4 /*yield*/, loadPermissionsFromDatabase(user, can)];
                case 1:
                    // Cargar permisos desde la base de datos
                    _b.sent();
                    // Cargar permisos específicos de etapas por entidad
                    return [4 /*yield*/, loadEtapasPermisos(user, can)];
                case 2:
                    // Cargar permisos específicos de etapas por entidad
                    _b.sent();
                    // Cargar permisos específicos de carpetas por entidad
                    return [4 /*yield*/, loadCarpetasPermisos(user, can)];
                case 3:
                    // Cargar permisos específicos de carpetas por entidad
                    _b.sent();
                    // Cargar restricciones de etapas_tipo por organización (mantener compatibilidad)
                    return [4 /*yield*/, loadOrganizacionEtapasTipoRestrictions(user, can)];
                case 4:
                    // Cargar restricciones de etapas_tipo por organización (mantener compatibilidad)
                    _b.sent();
                    return [2 /*return*/, build()];
            }
        });
    });
}
// Función para cargar permisos desde la base de datos
function loadPermissionsFromDatabase(user, can) {
    return __awaiter(this, void 0, void 0, function () {
        var permisosRol, _i, permisosRol_1, rolPermiso, permiso, accion, recurso, condiciones, permisosUsuario, _a, permisosUsuario_1, permiso, accion, recurso, condiciones, error_1;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 3, , 4]);
                    // 1. Cargar permisos del rol del usuario
                    console.log('🎯 user.rol_id por aqui', user.rol_id);
                    return [4 /*yield*/, prisma_1.prisma.rol_permisos.findMany({
                            where: {
                                rol_id: user.rol_id,
                                activo: true
                            },
                            include: {
                                permiso: true
                            }
                        })];
                case 1:
                    permisosRol = _b.sent();
                    // Aplicar permisos del rol
                    for (_i = 0, permisosRol_1 = permisosRol; _i < permisosRol_1.length; _i++) {
                        rolPermiso = permisosRol_1[_i];
                        permiso = rolPermiso.permiso;
                        accion = permiso.accion;
                        recurso = permiso.recurso;
                        condiciones = rolPermiso.condiciones || permiso.condiciones || {};
                        // Reemplazar variables dinámicas en las condiciones
                        condiciones = processDynamicConditions(condiciones, user);
                        // Aplicar el permiso
                        if (condiciones && Object.keys(condiciones).length > 0) {
                            can(accion, recurso, condiciones);
                        }
                        else {
                            can(accion, recurso);
                        }
                    }
                    return [4 /*yield*/, prisma_1.prisma.usuario_permisos.findMany({
                            where: {
                                usuario_id: user.id,
                                activo: true
                            }
                        })];
                case 2:
                    permisosUsuario = _b.sent();
                    // Aplicar permisos directos del usuario
                    for (_a = 0, permisosUsuario_1 = permisosUsuario; _a < permisosUsuario_1.length; _a++) {
                        permiso = permisosUsuario_1[_a];
                        accion = permiso.accion;
                        recurso = permiso.recurso;
                        condiciones = permiso.condiciones || {};
                        // Reemplazar variables dinámicas en las condiciones
                        condiciones = processDynamicConditions(condiciones, user);
                        // Aplicar el permiso (los permisos directos sobrescriben los del rol)
                        if (condiciones && Object.keys(condiciones).length > 0) {
                            can(accion, recurso, condiciones);
                        }
                        else {
                            can(accion, recurso);
                        }
                    }
                    return [3 /*break*/, 4];
                case 3:
                    error_1 = _b.sent();
                    console.error('Error cargando permisos desde la base de datos:', error_1);
                    // Fallback a permisos básicos en caso de error
                    can('read', 'proyectos', { creado_por: user.id });
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    });
}
// Función para procesar condiciones dinámicas
function processDynamicConditions(condiciones, user) {
    if (!condiciones || typeof condiciones !== 'object') {
        return condiciones;
    }
    var processed = JSON.parse(JSON.stringify(condiciones));
    // Función recursiva para reemplazar variables
    function replaceVariables(obj) {
        if (typeof obj === 'string') {
            // Reemplazar variables de usuario
            return obj
                .replace(/\$user\.id/g, user.id.toString());
        }
        if (Array.isArray(obj)) {
            return obj.map(replaceVariables);
        }
        if (obj && typeof obj === 'object') {
            var result = {};
            for (var _i = 0, _a = Object.entries(obj); _i < _a.length; _i++) {
                var _b = _a[_i], key = _b[0], value = _b[1];
                result[key] = replaceVariables(value);
            }
            return result;
        }
        return obj;
    }
    return replaceVariables(processed);
}
// Función para cargar restricciones de etapas_tipo por organización
function loadOrganizacionEtapasTipoRestrictions(user, can) {
    return __awaiter(this, void 0, void 0, function () {
        var etapasTipoPermitidas, etapasTipoIds, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    // Solo aplicar restricciones si el usuario tiene una organización asignada
                    if (!user.organizacion_id) {
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, prisma_1.prisma.organizacion_etapas_tipo.findMany({
                            where: {
                                organizacion_id: user.organizacion_id,
                                activo: true
                            },
                            include: {
                                etapa_tipo: true
                            }
                        })];
                case 1:
                    etapasTipoPermitidas = _a.sent();
                    // Si no hay etapas_tipo específicas asignadas a la organización, 
                    // permitir acceso a todas las etapas_tipo (comportamiento por defecto)
                    if (etapasTipoPermitidas.length === 0) {
                        can('read', 'etapas_tipo');
                        can('create', 'etapas_registro');
                        return [2 /*return*/];
                    }
                    etapasTipoIds = etapasTipoPermitidas.map(function (et) { return et.etapa_tipo_id; });
                    // Aplicar restricciones: solo permitir acceso a las etapas_tipo asignadas a la organización
                    can('read', 'etapas_tipo', { id: { $in: etapasTipoIds } });
                    // Para etapas_registro, solo permitir crear con etapas_tipo permitidas
                    can('create', 'etapas_registro', {
                        etapa_tipo_id: { $in: etapasTipoIds }
                    });
                    // Para leer etapas_registro, solo las que usan etapas_tipo permitidas
                    can('read', 'etapas_registro', {
                        etapa_tipo_id: { $in: etapasTipoIds }
                    });
                    // Para carpetas, solo permitir acceso a las que pertenecen a etapas_tipo permitidas
                    can('read', 'carpetas', {
                        etapa_tipo_id: { $in: etapasTipoIds }
                    });
                    // Para documentos, solo permitir acceso a los que están en carpetas de etapas_tipo permitidas
                    can('read', 'documentos', {
                        carpeta: {
                            etapa_tipo_id: { $in: etapasTipoIds }
                        }
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    console.error('Error cargando restricciones de etapas_tipo por organización:', error_2);
                    // En caso de error, permitir acceso a todas las etapas_tipo (fallback)
                    can('read', 'etapas_tipo');
                    can('create', 'etapas_registro');
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función para cargar permisos específicos de etapas por entidad
function loadEtapasPermisos(user, can) {
    return __awaiter(this, void 0, void 0, function () {
        var orConditions, permisosEtapas, permisosAgrupados, _i, permisosEtapas_1, permiso, key, _a, _b, _c, key, permisos, _d, etapaTipoId, accion, etapaTipoIdNum, condicionesCombinadas, _e, permisos_1, permiso, condiciones, error_3;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    _f.trys.push([0, 2, , 3]);
                    orConditions = [];
                    // Solo agregar condiciones si la organización existe
                    if (user.organizacion_id) {
                        orConditions.push({
                            entidad_tipo: 'organizacion',
                            entidad_id: user.organizacion_id
                        });
                    }
                    // Siempre incluir permisos específicos del usuario
                    orConditions.push({
                        entidad_tipo: 'usuario',
                        entidad_id: user.id
                    });
                    // Si no hay condiciones, no buscar permisos
                    if (orConditions.length === 0) {
                        console.log('🎯 No hay entidades válidas para buscar permisos de etapas');
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, prisma_1.prisma.etapas_permisos.findMany({
                            where: {
                                activo: true,
                                OR: orConditions
                            },
                            include: {
                                etapa_tipo: true
                            }
                        })];
                case 1:
                    permisosEtapas = _f.sent();
                    console.log('🎯 Permisos de etapas encontrados:', permisosEtapas.length);
                    permisosAgrupados = new Map();
                    for (_i = 0, permisosEtapas_1 = permisosEtapas; _i < permisosEtapas_1.length; _i++) {
                        permiso = permisosEtapas_1[_i];
                        key = "".concat(permiso.etapa_tipo_id, "_").concat(permiso.accion);
                        if (!permisosAgrupados.has(key)) {
                            permisosAgrupados.set(key, []);
                        }
                        permisosAgrupados.get(key).push(permiso);
                    }
                    // Aplicar permisos agrupados
                    for (_a = 0, _b = Array.from(permisosAgrupados.entries()); _a < _b.length; _a++) {
                        _c = _b[_a], key = _c[0], permisos = _c[1];
                        _d = key.split('_'), etapaTipoId = _d[0], accion = _d[1];
                        etapaTipoIdNum = parseInt(etapaTipoId);
                        condicionesCombinadas = [];
                        for (_e = 0, permisos_1 = permisos; _e < permisos_1.length; _e++) {
                            permiso = permisos_1[_e];
                            condiciones = permiso.condiciones || {};
                            // Procesar condiciones dinámicas
                            condiciones = processDynamicConditions(condiciones, user);
                            if (condiciones && Object.keys(condiciones).length > 0) {
                                condicionesCombinadas.push(__assign({ etapa_tipo_id: etapaTipoIdNum }, condiciones));
                            }
                            else {
                                condicionesCombinadas.push({
                                    etapa_tipo_id: etapaTipoIdNum
                                });
                            }
                        }
                        // Aplicar el permiso con las condiciones combinadas
                        if (condicionesCombinadas.length === 1) {
                            can(accion, 'etapas_tipo', condicionesCombinadas[0]);
                            can(accion, 'etapas_registro', condicionesCombinadas[0]);
                        }
                        else if (condicionesCombinadas.length > 1) {
                            can(accion, 'etapas_tipo', { OR: condicionesCombinadas });
                            can(accion, 'etapas_registro', { OR: condicionesCombinadas });
                        }
                    }
                    // Si no hay permisos específicos, aplicar lógica de fallback
                    if (permisosEtapas.length === 0) {
                        console.log('🎯 No se encontraron permisos específicos de etapas, aplicando lógica de fallback');
                        // La lógica de fallback se maneja en loadOrganizacionEtapasTipoRestrictions
                    }
                    return [3 /*break*/, 3];
                case 2:
                    error_3 = _f.sent();
                    console.error('Error cargando permisos de etapas por entidad:', error_3);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función para cargar permisos específicos de carpetas por entidad
function loadCarpetasPermisos(user, can) {
    return __awaiter(this, void 0, void 0, function () {
        var orConditions, permisosCarpetas, permisosAgrupados, _i, permisosCarpetas_1, permiso, key, _a, _b, _c, key, permisos, _d, carpetaId, accion, carpetaIdNum, condicionesCombinadas, _e, permisos_2, permiso, condiciones, error_4;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    _f.trys.push([0, 2, , 3]);
                    orConditions = [];
                    // Solo agregar condiciones si la organización existe
                    if (user.organizacion_id) {
                        orConditions.push({
                            entidad_tipo: 'organizacion',
                            entidad_id: user.organizacion_id
                        });
                    }
                    // Siempre incluir permisos específicos del usuario
                    orConditions.push({
                        entidad_tipo: 'usuario',
                        entidad_id: user.id
                    });
                    // Si no hay condiciones, no buscar permisos
                    if (orConditions.length === 0) {
                        console.log('🎯 No hay entidades válidas para buscar permisos de carpetas');
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, prisma_1.prisma.carpetas_permisos.findMany({
                            where: {
                                activo: true,
                                OR: orConditions
                            },
                            include: {
                                carpeta: true
                            }
                        })];
                case 1:
                    permisosCarpetas = _f.sent();
                    console.log('🎯 Permisos de carpetas encontrados:', permisosCarpetas.length);
                    permisosAgrupados = new Map();
                    for (_i = 0, permisosCarpetas_1 = permisosCarpetas; _i < permisosCarpetas_1.length; _i++) {
                        permiso = permisosCarpetas_1[_i];
                        key = "".concat(permiso.carpeta_id, "_").concat(permiso.accion);
                        if (!permisosAgrupados.has(key)) {
                            permisosAgrupados.set(key, []);
                        }
                        permisosAgrupados.get(key).push(permiso);
                    }
                    // Aplicar permisos agrupados
                    for (_a = 0, _b = Array.from(permisosAgrupados.entries()); _a < _b.length; _a++) {
                        _c = _b[_a], key = _c[0], permisos = _c[1];
                        _d = key.split('_'), carpetaId = _d[0], accion = _d[1];
                        carpetaIdNum = parseInt(carpetaId);
                        condicionesCombinadas = [];
                        for (_e = 0, permisos_2 = permisos; _e < permisos_2.length; _e++) {
                            permiso = permisos_2[_e];
                            condiciones = permiso.condiciones || {};
                            // Procesar condiciones dinámicas
                            condiciones = processDynamicConditions(condiciones, user);
                            if (condiciones && Object.keys(condiciones).length > 0) {
                                condicionesCombinadas.push(__assign({ id: carpetaIdNum }, condiciones));
                            }
                            else {
                                condicionesCombinadas.push({
                                    id: carpetaIdNum
                                });
                            }
                        }
                        // Aplicar el permiso con las condiciones combinadas
                        if (condicionesCombinadas.length === 1) {
                            can(accion, 'carpetas', condicionesCombinadas[0]);
                        }
                        else if (condicionesCombinadas.length > 1) {
                            can(accion, 'carpetas', { OR: condicionesCombinadas });
                        }
                    }
                    // Si no hay permisos específicos, aplicar lógica de fallback
                    if (permisosCarpetas.length === 0) {
                        console.log('🎯 No se encontraron permisos específicos de carpetas, aplicando lógica de fallback');
                        // La lógica de fallback se maneja en getCarpetasFilterConditions
                    }
                    return [3 /*break*/, 3];
                case 2:
                    error_4 = _f.sent();
                    console.error('Error cargando permisos de carpetas por entidad:', error_4);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función helper para verificar permisos
function checkPermission(ability, action, subject, conditions) {
    return ability.can(action, subject, conditions);
}
// Función helper para obtener condiciones de filtrado para Prisma
function getPrismaConditions(ability, action, subject) {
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
    // Convertir las reglas de CASL a condiciones de Prisma
    var conditions = rulesWithConditions.map(function (rule) { return rule.conditions; });
    if (conditions.length === 1) {
        return conditions[0];
    }
    // Si hay múltiples condiciones, usar OR
    return { OR: conditions };
}
// Función helper para obtener las etapas_tipo permitidas para una organización
function getEtapasTipoPermitidasParaOrganizacion(organizacionId) {
    return __awaiter(this, void 0, void 0, function () {
        var etapasTipoPermitidas, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    if (!organizacionId) {
                        return [2 /*return*/, []]; // Si no hay organización, no hay restricciones
                    }
                    return [4 /*yield*/, prisma_1.prisma.organizacion_etapas_tipo.findMany({
                            where: {
                                organizacion_id: organizacionId,
                                activo: true
                            },
                            select: {
                                etapa_tipo_id: true
                            }
                        })];
                case 1:
                    etapasTipoPermitidas = _a.sent();
                    return [2 /*return*/, etapasTipoPermitidas.map(function (et) { return et.etapa_tipo_id; })];
                case 2:
                    error_5 = _a.sent();
                    console.error('Error obteniendo etapas_tipo permitidas para organización:', error_5);
                    return [2 /*return*/, []]; // En caso de error, retornar array vacío (sin restricciones)
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función helper para obtener condiciones de filtrado de carpetas por organización
function getCarpetasFilterConditions(user) {
    return __awaiter(this, void 0, void 0, function () {
        var carpetasPermitidas, carpetasIds, error_6;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    // Si el usuario es superadmin, no aplicar ningún filtro
                    if (((_a = user.rol) === null || _a === void 0 ? void 0 : _a.nombre) === 'Superadmin') {
                        console.log('🔒 Usuario superadmin detectado - sin filtros de carpetas');
                        return [2 /*return*/, {}];
                    }
                    if (!user.organizacion_id) {
                        return [2 /*return*/, {}]; // Si no hay organización, no hay restricciones
                    }
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.findMany({
                            where: {
                                organizacion_id: user.organizacion_id,
                                activo: true
                            },
                            select: {
                                carpeta_id: true
                            }
                        })];
                case 1:
                    carpetasPermitidas = _b.sent();
                    carpetasIds = carpetasPermitidas.map(function (oc) { return oc.carpeta_id; });
                    // Si no hay carpetas específicas asignadas a la organización, no aplicar restricciones
                    if (carpetasIds.length === 0) {
                        return [2 /*return*/, {}];
                    }
                    // Retornar condiciones para filtrar carpetas por las asignadas a la organización
                    return [2 /*return*/, {
                            id: { in: carpetasIds }
                        }];
                case 2:
                    error_6 = _b.sent();
                    console.error('Error obteniendo condiciones de filtrado de carpetas:', error_6);
                    return [2 /*return*/, {}]; // En caso de error, no aplicar restricciones
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función helper para obtener permisos de etapas para una entidad específica
function getEtapasPermisosParaEntidad(entidadTipo, entidadId) {
    return __awaiter(this, void 0, void 0, function () {
        var permisos, error_7;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.etapas_permisos.findMany({
                            where: {
                                entidad_tipo: entidadTipo,
                                entidad_id: entidadId,
                                activo: true
                            },
                            include: {
                                etapa_tipo: true
                            }
                        })];
                case 1:
                    permisos = _a.sent();
                    return [2 /*return*/, permisos];
                case 2:
                    error_7 = _a.sent();
                    console.error('Error obteniendo permisos de etapas para entidad:', error_7);
                    return [2 /*return*/, []];
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función helper para crear un permiso de etapa
function crearEtapaPermiso(etapaTipoId, entidadTipo, entidadId, accion, condiciones) {
    return __awaiter(this, void 0, void 0, function () {
        var permiso, error_8;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.etapas_permisos.create({
                            data: {
                                etapa_tipo_id: etapaTipoId,
                                entidad_tipo: entidadTipo,
                                entidad_id: entidadId,
                                accion: accion,
                                condiciones: condiciones || {}
                            },
                            include: {
                                etapa_tipo: true
                            }
                        })];
                case 1:
                    permiso = _a.sent();
                    return [2 /*return*/, permiso];
                case 2:
                    error_8 = _a.sent();
                    console.error('Error creando permiso de etapa:', error_8);
                    throw error_8;
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función helper para eliminar un permiso de etapa
function eliminarEtapaPermiso(etapaTipoId, entidadTipo, entidadId, accion) {
    return __awaiter(this, void 0, void 0, function () {
        var error_9;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.etapas_permisos.deleteMany({
                            where: {
                                etapa_tipo_id: etapaTipoId,
                                entidad_tipo: entidadTipo,
                                entidad_id: entidadId,
                                accion: accion
                            }
                        })];
                case 1:
                    _a.sent();
                    return [2 /*return*/, true];
                case 2:
                    error_9 = _a.sent();
                    console.error('Error eliminando permiso de etapa:', error_9);
                    return [2 /*return*/, false];
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función helper para obtener las etapas permitidas para un usuario
function getEtapasPermitidasParaUsuario(user) {
    return __awaiter(this, void 0, void 0, function () {
        var orConditions, permisos, etapasTipoIds, error_10;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    // Si el usuario es superadmin, no aplicar ningún filtro
                    if (((_a = user.rol) === null || _a === void 0 ? void 0 : _a.nombre) === 'Superadmin') {
                        console.log('🔒 Usuario superadmin detectado - sin filtros de etapas');
                        return [2 /*return*/, []];
                    }
                    orConditions = [];
                    // Solo agregar condiciones si la organización existe
                    if (user.organizacion_id == null) {
                        return [2 /*return*/, []];
                    }
                    return [4 /*yield*/, prisma_1.prisma.etapas_permisos.findMany({
                            where: {
                                activo: true,
                                entidad_id: user.organizacion_id
                            },
                            select: {
                                etapa_tipo_id: true
                            }
                        })];
                case 1:
                    permisos = _b.sent();
                    etapasTipoIds = Array.from(new Set(permisos.map(function (p) { return p.etapa_tipo_id; })));
                    console.log('🔒 Etapas permitidas para usuario:', etapasTipoIds);
                    return [2 /*return*/, etapasTipoIds];
                case 2:
                    error_10 = _b.sent();
                    console.error('Error obteniendo etapas permitidas para usuario:', error_10);
                    return [2 /*return*/, []];
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Función helper para obtener permisos de carpetas para una entidad específica
function getCarpetasPermisosParaEntidad(entidadTipo, entidadId) {
    return __awaiter(this, void 0, void 0, function () {
        var permisos, permisos, error_11;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 5, , 6]);
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 2];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.findMany({
                            where: {
                                organizacion_id: entidadId,
                                activo: true
                            },
                            include: {
                                carpeta: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        descripcion: true,
                                        s3_path: true
                                    }
                                },
                                organizacion: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        tipo: true
                                    }
                                }
                            }
                        })];
                case 1:
                    permisos = _a.sent();
                    return [2 /*return*/, permisos.map(function (permiso) { return ({
                            id: permiso.id,
                            carpeta_id: permiso.carpeta_id,
                            entidad_tipo: 'organizacion',
                            entidad_id: permiso.organizacion_id,
                            accion: permiso.tipo_acceso,
                            condiciones: {},
                            activo: permiso.activo,
                            propietario: permiso.propietario || false,
                            created_at: permiso.created_at,
                            updated_at: permiso.updated_at,
                            carpeta: permiso.carpeta,
                            organizacion: permiso.organizacion
                        }); })];
                case 2: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.findMany({
                        where: {
                            usuario_id: entidadId,
                            activo: true
                        },
                        include: {
                            carpeta: {
                                select: {
                                    id: true,
                                    nombre: true,
                                    descripcion: true,
                                    s3_path: true
                                }
                            },
                            usuario: {
                                select: {
                                    id: true,
                                    nombre_completo: true,
                                    correo_electronico: true
                                }
                            }
                        }
                    })];
                case 3:
                    permisos = _a.sent();
                    return [2 /*return*/, permisos.map(function (permiso) { return ({
                            id: permiso.id,
                            carpeta_id: permiso.carpeta_id,
                            entidad_tipo: 'usuario',
                            entidad_id: permiso.usuario_id,
                            accion: permiso.tipo_acceso,
                            condiciones: {},
                            activo: permiso.activo,
                            propietario: permiso.propietario || false,
                            created_at: permiso.created_at,
                            updated_at: permiso.updated_at,
                            carpeta: permiso.carpeta,
                            usuario: permiso.usuario
                        }); })];
                case 4: return [3 /*break*/, 6];
                case 5:
                    error_11 = _a.sent();
                    console.error('Error obteniendo permisos de carpetas para entidad:', error_11);
                    return [2 /*return*/, []];
                case 6: return [2 /*return*/];
            }
        });
    });
}
// Función helper para crear un permiso de carpeta
function crearCarpetaPermiso(carpetaId_1, entidadTipo_1, entidadId_1, accion_1, condiciones_1) {
    return __awaiter(this, arguments, void 0, function (carpetaId, entidadTipo, entidadId, accion, condiciones, permiso_padre) {
        var permiso, permiso, error_12;
        if (permiso_padre === void 0) { permiso_padre = false; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 5, , 6]);
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 2];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.create({
                            data: {
                                organizacion_id: entidadId,
                                carpeta_id: carpetaId,
                                tipo_acceso: accion,
                                activo: true,
                                propietario: true,
                                permiso_padre: permiso_padre
                            },
                            include: {
                                carpeta: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        descripcion: true,
                                        s3_path: true
                                    }
                                },
                                organizacion: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        tipo: true
                                    }
                                }
                            }
                        })];
                case 1:
                    permiso = _a.sent();
                    return [2 /*return*/, {
                            id: permiso.id,
                            carpeta_id: permiso.carpeta_id,
                            entidad_tipo: 'organizacion',
                            entidad_id: permiso.organizacion_id,
                            accion: permiso.tipo_acceso,
                            condiciones: {},
                            activo: permiso.activo,
                            propietario: permiso.propietario || false,
                            created_at: permiso.created_at.toISOString(),
                            updated_at: permiso.updated_at.toISOString(),
                            carpeta: permiso.carpeta,
                            organizacion: permiso.organizacion
                        }];
                case 2: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.create({
                        data: {
                            usuario_id: entidadId,
                            carpeta_id: carpetaId,
                            tipo_acceso: accion,
                            activo: true,
                            propietario: true,
                            permiso_padre: permiso_padre
                        },
                        include: {
                            carpeta: {
                                select: {
                                    id: true,
                                    nombre: true,
                                    descripcion: true,
                                    s3_path: true
                                }
                            },
                            usuario: {
                                select: {
                                    id: true,
                                    nombre_completo: true,
                                    correo_electronico: true
                                }
                            }
                        }
                    })];
                case 3:
                    permiso = _a.sent();
                    return [2 /*return*/, {
                            id: permiso.id,
                            carpeta_id: permiso.carpeta_id,
                            entidad_tipo: 'usuario',
                            entidad_id: permiso.usuario_id,
                            accion: permiso.tipo_acceso,
                            condiciones: {},
                            activo: permiso.activo,
                            propietario: permiso.propietario || false,
                            created_at: permiso.created_at.toISOString(),
                            updated_at: permiso.updated_at.toISOString(),
                            carpeta: permiso.carpeta,
                            usuario: permiso.usuario
                        }];
                case 4: return [3 /*break*/, 6];
                case 5:
                    error_12 = _a.sent();
                    console.error('Error creando permiso de carpeta:', error_12);
                    throw error_12;
                case 6: return [2 /*return*/];
            }
        });
    });
}
// Función helper para eliminar un permiso de carpeta
function eliminarCarpetaPermiso(carpetaId, entidadTipo, entidadId, accion) {
    return __awaiter(this, void 0, void 0, function () {
        var error_13;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 5, , 6]);
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 2];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.deleteMany({
                            where: {
                                carpeta_id: carpetaId,
                                organizacion_id: entidadId,
                                tipo_acceso: accion
                            }
                        })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 4];
                case 2: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.deleteMany({
                        where: {
                            carpeta_id: carpetaId,
                            usuario_id: entidadId,
                            tipo_acceso: accion
                        }
                    })];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4: return [2 /*return*/, true];
                case 5:
                    error_13 = _a.sent();
                    console.error('Error eliminando permiso de carpeta:', error_13);
                    return [2 /*return*/, false];
                case 6: return [2 /*return*/];
            }
        });
    });
}
// Función helper para obtener las carpetas permitidas para un usuario
function getCarpetasPermitidasParaUsuario(user) {
    return __awaiter(this, void 0, void 0, function () {
        var carpetasIds, permisosOrganizacion, permisosUsuario, carpetasUnicas, error_14;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 4, , 5]);
                    // Si el usuario es superadmin, no aplicar ningún filtro
                    if (((_a = user.rol) === null || _a === void 0 ? void 0 : _a.nombre) === 'Superadmin') {
                        console.log('🔒 Usuario superadmin detectado - sin filtros de carpetas permitidas');
                        return [2 /*return*/, []];
                    }
                    carpetasIds = [];
                    if (!user.organizacion_id) return [3 /*break*/, 2];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.findMany({
                            where: {
                                organizacion_id: user.organizacion_id,
                                activo: true,
                                permiso_padre: true
                            },
                            select: {
                                carpeta_id: true
                            }
                        })];
                case 1:
                    permisosOrganizacion = _b.sent();
                    carpetasIds.push.apply(carpetasIds, permisosOrganizacion.map(function (p) { return p.carpeta_id; }));
                    _b.label = 2;
                case 2: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.findMany({
                        where: {
                            usuario_id: user.id,
                            activo: true,
                            permiso_padre: true
                        },
                        select: {
                            carpeta_id: true
                        }
                    })];
                case 3:
                    permisosUsuario = _b.sent();
                    carpetasIds.push.apply(carpetasIds, permisosUsuario.map(function (p) { return p.carpeta_id; }));
                    carpetasUnicas = Array.from(new Set(carpetasIds));
                    return [2 /*return*/, carpetasUnicas];
                case 4:
                    error_14 = _b.sent();
                    console.error('Error obteniendo carpetas permitidas para usuario:', error_14);
                    return [2 /*return*/, []];
                case 5: return [2 /*return*/];
            }
        });
    });
}
// Función helper para obtener todas las carpetas hijas de una carpeta de forma recursiva
function obtenerCarpetasHijasRecursivas(carpetaId) {
    return __awaiter(this, void 0, void 0, function () {
        var carpetasHijas, carpetasDirectas, _i, carpetasDirectas_1, carpeta, subCarpetas, error_15;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 6, , 7]);
                    carpetasHijas = [];
                    return [4 /*yield*/, prisma_1.prisma.carpetas.findMany({
                            where: {
                                carpeta_padre_id: carpetaId,
                                activa: true
                            },
                            select: { id: true }
                        })];
                case 1:
                    carpetasDirectas = _a.sent();
                    // Agregar IDs de carpetas hijas directas
                    carpetasHijas.push.apply(carpetasHijas, carpetasDirectas.map(function (c) { return c.id; }));
                    _i = 0, carpetasDirectas_1 = carpetasDirectas;
                    _a.label = 2;
                case 2:
                    if (!(_i < carpetasDirectas_1.length)) return [3 /*break*/, 5];
                    carpeta = carpetasDirectas_1[_i];
                    return [4 /*yield*/, obtenerCarpetasHijasRecursivas(carpeta.id)];
                case 3:
                    subCarpetas = _a.sent();
                    carpetasHijas.push.apply(carpetasHijas, subCarpetas);
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [2 /*return*/, carpetasHijas];
                case 6:
                    error_15 = _a.sent();
                    console.error('Error obteniendo carpetas hijas recursivas:', error_15);
                    return [2 /*return*/, []];
                case 7: return [2 /*return*/];
            }
        });
    });
}
// Función helper para crear permisos de carpeta con propagación a carpetas hijas
function crearCarpetaPermisoConHijas(carpetaId_1, entidadTipo_1, entidadId_1, accion_1, condiciones_1) {
    return __awaiter(this, arguments, void 0, function (carpetaId, entidadTipo, entidadId, accion, condiciones, incluirCarpetasHijas) {
        var permiso_padre, permiso, carpetasHijasAfectadas, carpetasHijas, _i, carpetasHijas_1, carpetaHijaId, permisoExistente, error_16, error_17;
        if (incluirCarpetasHijas === void 0) { incluirCarpetasHijas = false; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 14, , 15]);
                    permiso_padre = true;
                    return [4 /*yield*/, crearCarpetaPermiso(carpetaId, entidadTipo, entidadId, accion, condiciones, permiso_padre)];
                case 1:
                    permiso = _a.sent();
                    carpetasHijasAfectadas = [];
                    if (!incluirCarpetasHijas) return [3 /*break*/, 13];
                    return [4 /*yield*/, obtenerCarpetasHijasRecursivas(carpetaId)];
                case 2:
                    carpetasHijas = _a.sent();
                    _i = 0, carpetasHijas_1 = carpetasHijas;
                    _a.label = 3;
                case 3:
                    if (!(_i < carpetasHijas_1.length)) return [3 /*break*/, 13];
                    carpetaHijaId = carpetasHijas_1[_i];
                    _a.label = 4;
                case 4:
                    _a.trys.push([4, 11, , 12]);
                    permisoExistente = null;
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 6];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.findFirst({
                            where: {
                                carpeta_id: carpetaHijaId,
                                organizacion_id: entidadId
                            }
                        })];
                case 5:
                    permisoExistente = _a.sent();
                    return [3 /*break*/, 8];
                case 6: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.findFirst({
                        where: {
                            carpeta_id: carpetaHijaId,
                            usuario_id: entidadId
                        }
                    })];
                case 7:
                    permisoExistente = _a.sent();
                    _a.label = 8;
                case 8:
                    if (!!permisoExistente) return [3 /*break*/, 10];
                    return [4 /*yield*/, crearCarpetaPermiso(carpetaHijaId, entidadTipo, entidadId, accion, condiciones)];
                case 9:
                    _a.sent();
                    carpetasHijasAfectadas.push(carpetaHijaId);
                    _a.label = 10;
                case 10: return [3 /*break*/, 12];
                case 11:
                    error_16 = _a.sent();
                    console.error("Error creando permiso para carpeta hija ".concat(carpetaHijaId, ":"), error_16);
                    return [3 /*break*/, 12];
                case 12:
                    _i++;
                    return [3 /*break*/, 3];
                case 13: return [2 /*return*/, { permiso: permiso, carpetasHijasAfectadas: carpetasHijasAfectadas }];
                case 14:
                    error_17 = _a.sent();
                    console.error('Error creando permiso de carpeta con hijas:', error_17);
                    throw error_17;
                case 15: return [2 /*return*/];
            }
        });
    });
}
// Función para propagar permisos existentes a carpetas hijas
function propagarPermisosACarpetasHijas(carpetaId, entidadTipo, entidadId, accion) {
    return __awaiter(this, void 0, void 0, function () {
        var permisosCreados, errores, permisosExistentes, whereCondition, whereCondition, carpetasHijas, _i, permisosExistentes_1, permiso, accionPermiso, _a, carpetasHijas_2, carpetaHijaId, permisoExistente, error_18, error_19;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 19, , 20]);
                    permisosCreados = [];
                    errores = [];
                    permisosExistentes = [];
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 2];
                    whereCondition = {
                        carpeta_id: carpetaId,
                        organizacion_id: entidadId,
                        activo: true
                    };
                    if (accion)
                        whereCondition.tipo_acceso = accion;
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.findMany({
                            where: whereCondition
                        })];
                case 1:
                    permisosExistentes = _b.sent();
                    return [3 /*break*/, 4];
                case 2:
                    whereCondition = {
                        carpeta_id: carpetaId,
                        usuario_id: entidadId,
                        activo: true
                    };
                    if (accion)
                        whereCondition.tipo_acceso = accion;
                    return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.findMany({
                            where: whereCondition
                        })];
                case 3:
                    permisosExistentes = _b.sent();
                    _b.label = 4;
                case 4:
                    if (permisosExistentes.length === 0) {
                        errores.push('No se encontraron permisos existentes para propagar');
                        return [2 /*return*/, { permisosCreados: permisosCreados, errores: errores }];
                    }
                    return [4 /*yield*/, obtenerCarpetasHijasRecursivas(carpetaId)];
                case 5:
                    carpetasHijas = _b.sent();
                    _i = 0, permisosExistentes_1 = permisosExistentes;
                    _b.label = 6;
                case 6:
                    if (!(_i < permisosExistentes_1.length)) return [3 /*break*/, 18];
                    permiso = permisosExistentes_1[_i];
                    accionPermiso = entidadTipo === 'organizacion' ? permiso.tipo_acceso : permiso.tipo_acceso;
                    _a = 0, carpetasHijas_2 = carpetasHijas;
                    _b.label = 7;
                case 7:
                    if (!(_a < carpetasHijas_2.length)) return [3 /*break*/, 17];
                    carpetaHijaId = carpetasHijas_2[_a];
                    _b.label = 8;
                case 8:
                    _b.trys.push([8, 15, , 16]);
                    permisoExistente = null;
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 10];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.findFirst({
                            where: {
                                carpeta_id: carpetaHijaId,
                                organizacion_id: entidadId,
                                tipo_acceso: accionPermiso
                            }
                        })];
                case 9:
                    permisoExistente = _b.sent();
                    return [3 /*break*/, 12];
                case 10: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.findFirst({
                        where: {
                            carpeta_id: carpetaHijaId,
                            usuario_id: entidadId,
                            tipo_acceso: accionPermiso
                        }
                    })];
                case 11:
                    permisoExistente = _b.sent();
                    _b.label = 12;
                case 12:
                    if (!!permisoExistente) return [3 /*break*/, 14];
                    return [4 /*yield*/, crearCarpetaPermiso(carpetaHijaId, entidadTipo, entidadId, accionPermiso)];
                case 13:
                    _b.sent();
                    permisosCreados.push(carpetaHijaId);
                    _b.label = 14;
                case 14: return [3 /*break*/, 16];
                case 15:
                    error_18 = _b.sent();
                    errores.push("Error creando permiso para carpeta hija ".concat(carpetaHijaId, ": ").concat(error_18));
                    return [3 /*break*/, 16];
                case 16:
                    _a++;
                    return [3 /*break*/, 7];
                case 17:
                    _i++;
                    return [3 /*break*/, 6];
                case 18: return [2 /*return*/, { permisosCreados: permisosCreados, errores: errores }];
                case 19:
                    error_19 = _b.sent();
                    console.error('Error propagando permisos a carpetas hijas:', error_19);
                    throw error_19;
                case 20: return [2 /*return*/];
            }
        });
    });
}
// Función para actualizar un permiso de carpeta con propagación a carpetas hijas
function actualizarCarpetaPermisoConHijas(carpetaId_1, entidadTipo_1, entidadId_1, accion_1, condiciones_1) {
    return __awaiter(this, arguments, void 0, function (carpetaId, entidadTipo, entidadId, accion, condiciones, incluirCarpetasHijas) {
        var permisoExistente, permisoActualizado, carpetasHijasAfectadas, carpetasHijas, _i, carpetasHijas_3, carpetaHijaId, permisoHijoExistente, error_20, error_21;
        if (incluirCarpetasHijas === void 0) { incluirCarpetasHijas = false; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 26, , 27]);
                    permisoExistente = null;
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 2];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.findFirst({
                            where: {
                                carpeta_id: carpetaId,
                                organizacion_id: entidadId
                            },
                            include: {
                                carpeta: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        descripcion: true,
                                        s3_path: true
                                    }
                                },
                                organizacion: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        tipo: true
                                    }
                                }
                            }
                        })];
                case 1:
                    permisoExistente = _a.sent();
                    return [3 /*break*/, 4];
                case 2: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.findFirst({
                        where: {
                            carpeta_id: carpetaId,
                            usuario_id: entidadId
                        },
                        include: {
                            carpeta: {
                                select: {
                                    id: true,
                                    nombre: true,
                                    descripcion: true,
                                    s3_path: true
                                }
                            },
                            usuario: {
                                select: {
                                    id: true,
                                    nombre_completo: true,
                                    correo_electronico: true
                                }
                            }
                        }
                    })];
                case 3:
                    permisoExistente = _a.sent();
                    _a.label = 4;
                case 4:
                    if (!permisoExistente) {
                        throw new Error('Permiso no encontrado');
                    }
                    permisoActualizado = void 0;
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 6];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.update({
                            where: { id: permisoExistente.id },
                            data: {
                                tipo_acceso: accion,
                                updated_at: new Date()
                            },
                            include: {
                                carpeta: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        descripcion: true,
                                        s3_path: true
                                    }
                                },
                                organizacion: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        tipo: true
                                    }
                                }
                            }
                        })];
                case 5:
                    permisoActualizado = _a.sent();
                    permisoActualizado = {
                        id: permisoActualizado.id,
                        carpeta_id: permisoActualizado.carpeta_id,
                        entidad_tipo: 'organizacion',
                        entidad_id: permisoActualizado.organizacion_id,
                        accion: permisoActualizado.tipo_acceso,
                        condiciones: {},
                        activo: permisoActualizado.activo,
                        propietario: permisoActualizado.propietario || false,
                        created_at: permisoActualizado.created_at.toISOString(),
                        updated_at: permisoActualizado.updated_at.toISOString(),
                        carpeta: permisoActualizado.carpeta,
                        organizacion: permisoActualizado.organizacion
                    };
                    return [3 /*break*/, 8];
                case 6: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.update({
                        where: { id: permisoExistente.id },
                        data: {
                            tipo_acceso: accion,
                            updated_at: new Date()
                        },
                        include: {
                            carpeta: {
                                select: {
                                    id: true,
                                    nombre: true,
                                    descripcion: true,
                                    s3_path: true
                                }
                            },
                            usuario: {
                                select: {
                                    id: true,
                                    nombre_completo: true,
                                    correo_electronico: true
                                }
                            }
                        }
                    })];
                case 7:
                    permisoActualizado = _a.sent();
                    permisoActualizado = {
                        id: permisoActualizado.id,
                        carpeta_id: permisoActualizado.carpeta_id,
                        entidad_tipo: 'usuario',
                        entidad_id: permisoActualizado.usuario_id,
                        accion: permisoActualizado.tipo_acceso,
                        condiciones: {},
                        activo: permisoActualizado.activo,
                        propietario: permisoActualizado.propietario || false,
                        created_at: permisoActualizado.created_at.toISOString(),
                        updated_at: permisoActualizado.updated_at.toISOString(),
                        carpeta: permisoActualizado.carpeta,
                        usuario: permisoActualizado.usuario
                    };
                    _a.label = 8;
                case 8:
                    carpetasHijasAfectadas = [];
                    if (!incluirCarpetasHijas) return [3 /*break*/, 25];
                    return [4 /*yield*/, obtenerCarpetasHijasRecursivas(carpetaId)];
                case 9:
                    carpetasHijas = _a.sent();
                    _i = 0, carpetasHijas_3 = carpetasHijas;
                    _a.label = 10;
                case 10:
                    if (!(_i < carpetasHijas_3.length)) return [3 /*break*/, 25];
                    carpetaHijaId = carpetasHijas_3[_i];
                    _a.label = 11;
                case 11:
                    _a.trys.push([11, 23, , 24]);
                    permisoHijoExistente = null;
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 13];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.findFirst({
                            where: {
                                carpeta_id: carpetaHijaId,
                                organizacion_id: entidadId
                            }
                        })];
                case 12:
                    permisoHijoExistente = _a.sent();
                    return [3 /*break*/, 15];
                case 13: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.findFirst({
                        where: {
                            carpeta_id: carpetaHijaId,
                            usuario_id: entidadId
                        }
                    })];
                case 14:
                    permisoHijoExistente = _a.sent();
                    _a.label = 15;
                case 15:
                    if (!permisoHijoExistente) return [3 /*break*/, 20];
                    if (!(entidadTipo === 'organizacion')) return [3 /*break*/, 17];
                    return [4 /*yield*/, prisma_1.prisma.organizacion_carpetas.update({
                            where: { id: permisoHijoExistente.id },
                            data: {
                                tipo_acceso: accion,
                                updated_at: new Date()
                            }
                        })];
                case 16:
                    _a.sent();
                    return [3 /*break*/, 19];
                case 17: return [4 /*yield*/, prisma_1.prisma.usuarios_carpetas.update({
                        where: { id: permisoHijoExistente.id },
                        data: {
                            tipo_acceso: accion,
                            updated_at: new Date()
                        }
                    })];
                case 18:
                    _a.sent();
                    _a.label = 19;
                case 19: return [3 /*break*/, 22];
                case 20: return [4 /*yield*/, crearCarpetaPermiso(carpetaHijaId, entidadTipo, entidadId, accion, condiciones)];
                case 21:
                    _a.sent();
                    _a.label = 22;
                case 22:
                    carpetasHijasAfectadas.push(carpetaHijaId);
                    return [3 /*break*/, 24];
                case 23:
                    error_20 = _a.sent();
                    console.error("Error actualizando permiso para carpeta hija ".concat(carpetaHijaId, ":"), error_20);
                    return [3 /*break*/, 24];
                case 24:
                    _i++;
                    return [3 /*break*/, 10];
                case 25: return [2 /*return*/, { permiso: permisoActualizado, carpetasHijasAfectadas: carpetasHijasAfectadas }];
                case 26:
                    error_21 = _a.sent();
                    console.error('Error actualizando permiso de carpeta con hijas:', error_21);
                    throw error_21;
                case 27: return [2 /*return*/];
            }
        });
    });
}
