import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability';
import { Prisma } from '@prisma/client';
import { prisma } from './prisma';

// Definir los subjects (recursos) que CASL puede manejar
export type Subjects = 
  | 'usuarios' 
  | 'proyectos' 
  | 'documentos' 
  | 'carpetas' 
  | 'etapas_registro' 
  | 'etapas_tipo'
  | 'organizaciones'
  | 'alertas' 
  | 'concesiones'
  | 'empresas'
  | 'asesores'
  | 'carpetas_permisos'
  | 'usuarios_carpetas'
  | 'organizacion_carpetas'
  | 'roles'
  | 'tareas'
  | 'formularios'
  | 'all';

// Definir las acciones que se pueden realizar
export type Actions = 
  | 'create' 
  | 'read' 
  | 'update' 
  | 'delete' 
  | 'manage';

// Definir las condiciones para los permisos
export type AppAbility = MongoAbility<[Actions, Subjects]>;

// Definir el tipo de usuario con sus relaciones
export type UserWithRelations = Prisma.usuariosGetPayload<{
  include: {
    organizacion: true;
    rol: true;
  };
}> & {
  rol_id: number;
};

// Función para crear las habilidades basadas en el usuario
export async function createAbilityFor(user: UserWithRelations): Promise<AppAbility> {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  // Cargar permisos desde la base de datos
  //await loadPermissionsFromDatabase(user, can);




  return build();
}

// Función para cargar permisos desde la base de datos
async function loadPermissionsFromDatabase(user: UserWithRelations, can: any) {
  try {
    // 1. Cargar permisos del rol del usuario
    console.log('🎯 user.rol_id por aqui', user.rol_id);
    const permisosRol = await (prisma as any).rol_permisos.findMany({
      where: {
        rol_id: user.rol_id,
        activo: true
      },
      include: {
        permiso: true
      }
    });

    // Aplicar permisos del rol
    for (const rolPermiso of permisosRol) {
      const permiso = rolPermiso.permiso;
      const accion = permiso.accion as Actions;
      const recurso = permiso.recurso as Subjects;
      
      // Usar las condiciones del rol_permisos si existen, sino las del permiso base
      let condiciones = rolPermiso.condiciones || permiso.condiciones || {};
      
      // Reemplazar variables dinámicas en las condiciones
      condiciones = processDynamicConditions(condiciones, user);
      
      // Aplicar el permiso
      if (condiciones && Object.keys(condiciones).length > 0) {
        can(accion, recurso, condiciones);
      } else {
        can(accion, recurso);
      }
    }

    // 2. Cargar permisos directos del usuario (tienen prioridad sobre los del rol)
    const permisosUsuario = await prisma.usuario_permisos.findMany({
      where: {
        usuario_id: user.id,
        activo: true
      }
    });

    // Aplicar permisos directos del usuario
    for (const permiso of permisosUsuario) {
      const accion = permiso.accion as Actions;
      const recurso = permiso.recurso as Subjects;
      
      // Procesar condiciones dinámicas
      let condiciones = permiso.condiciones || {};
      
      // Reemplazar variables dinámicas en las condiciones
      condiciones = processDynamicConditions(condiciones, user);
      
      // Aplicar el permiso (los permisos directos sobrescriben los del rol)
      if (condiciones && Object.keys(condiciones).length > 0) {
        can(accion, recurso, condiciones);
      } else {
        can(accion, recurso);
      }
    }

  } catch (error) {
    console.error('Error cargando permisos desde la base de datos:', error);
    // Fallback a permisos básicos en caso de error
    can('read', 'proyectos', { creado_por: user.id });
  }
}

// Función para procesar condiciones dinámicas
function processDynamicConditions(condiciones: any, user: UserWithRelations): any {
  if (!condiciones || typeof condiciones !== 'object') {
    return condiciones;
  }

  const processed = JSON.parse(JSON.stringify(condiciones));
  
  // Función recursiva para reemplazar variables
  function replaceVariables(obj: any): any {
    if (typeof obj === 'string') {
      // Reemplazar variables de usuario
      return obj
        .replace(/\$user\.id/g, user.id.toString())
    }
    
    if (Array.isArray(obj)) {
      return obj.map(replaceVariables);
    }
    
    if (obj && typeof obj === 'object') {
      const result: any = {};
      for (const [key, value] of Object.entries(obj)) {
        result[key] = replaceVariables(value);
      }
      return result;
    }
    
    return obj;
  }
  
  return replaceVariables(processed);
}

// Función para cargar restricciones de etapas_tipo por organización
async function loadOrganizacionEtapasTipoRestrictions(user: UserWithRelations, can: any) {
  try {
    // Solo aplicar restricciones si el usuario tiene una organización asignada
    if (!user.organizacion_id) {
      return;
    }

    // Obtener las etapas_tipo permitidas para la organización del usuario
    const etapasTipoPermitidas = await prisma.organizacion_etapas_tipo.findMany({
      where: {
        organizacion_id: user.organizacion_id,
        activo: true
      },
      include: {
        etapa_tipo: true
      }
    });

    // Si no hay etapas_tipo específicas asignadas a la organización, 
    // permitir acceso a todas las etapas_tipo (comportamiento por defecto)
    if (etapasTipoPermitidas.length === 0) {
      can('read', 'etapas_tipo');
      can('create', 'etapas_registro');
      return;
    }

    // Obtener los IDs de las etapas_tipo permitidas
    const etapasTipoIds = etapasTipoPermitidas.map(et => et.etapa_tipo_id);

    // Aplicar restricciones: solo permitir acceso a las etapas_tipo asignadas a la organización
    can('read', 'etapas_tipo', { id: { $in: etapasTipoIds } } as any);
    
    // Para etapas_registro, solo permitir crear con etapas_tipo permitidas
    can('create', 'etapas_registro', { 
      etapa_tipo_id: { $in: etapasTipoIds } 
    } as any);
    
    // Para leer etapas_registro, solo las que usan etapas_tipo permitidas
    can('read', 'etapas_registro', { 
      etapa_tipo_id: { $in: etapasTipoIds } 
    } as any);

    // Para carpetas, solo permitir acceso a las que pertenecen a etapas_tipo permitidas
    can('read', 'carpetas', { 
      etapa_tipo_id: { $in: etapasTipoIds } 
    } as any);

    // Para documentos, solo permitir acceso a los que están en carpetas de etapas_tipo permitidas
    can('read', 'documentos', { 
      carpeta: {
        etapa_tipo_id: { $in: etapasTipoIds }
      }
    } as any);

  } catch (error) {
    console.error('Error cargando restricciones de etapas_tipo por organización:', error);
    // En caso de error, permitir acceso a todas las etapas_tipo (fallback)
    can('read', 'etapas_tipo');
    can('create', 'etapas_registro');
  }
}

// Función para cargar permisos específicos de etapas por entidad
async function loadEtapasPermisos(user: UserWithRelations, can: any) {
  try {
    // Construir condiciones OR solo para entidades que existen
    const orConditions: any[] = [];
    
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
      return;
    }

    // Obtener todos los permisos de etapas que aplican al usuario
    const permisosEtapas = await prisma.etapas_permisos.findMany({
      where: {
        activo: true,
        OR: orConditions
      },
      include: {
        etapa_tipo: true
      }
    });

    console.log('🎯 Permisos de etapas encontrados:', permisosEtapas.length);

    // Agrupar permisos por etapa_tipo_id y acción
    const permisosAgrupados = new Map<string, any[]>();
    
    for (const permiso of permisosEtapas) {
      const key = `${permiso.etapa_tipo_id}_${permiso.accion}`;
      if (!permisosAgrupados.has(key)) {
        permisosAgrupados.set(key, []);
      }
      permisosAgrupados.get(key)!.push(permiso);
    }

    // Aplicar permisos agrupados
    for (const [key, permisos] of Array.from(permisosAgrupados.entries())) {
      const [etapaTipoId, accion] = key.split('_');
      const etapaTipoIdNum = parseInt(etapaTipoId);
      
      // Procesar condiciones de todos los permisos para esta etapa y acción
      const condicionesCombinadas = [];
      
      for (const permiso of permisos) {
        let condiciones = permiso.condiciones || {};
        
        // Procesar condiciones dinámicas
        condiciones = processDynamicConditions(condiciones, user);
        
        if (condiciones && Object.keys(condiciones).length > 0) {
          condicionesCombinadas.push({
            etapa_tipo_id: etapaTipoIdNum,
            ...condiciones
          });
        } else {
          condicionesCombinadas.push({
            etapa_tipo_id: etapaTipoIdNum
          });
        }
      }

      // Aplicar el permiso con las condiciones combinadas
      if (condicionesCombinadas.length === 1) {
        can(accion, 'etapas_tipo', condicionesCombinadas[0]);
        can(accion, 'etapas_registro', condicionesCombinadas[0]);
      } else if (condicionesCombinadas.length > 1) {
        can(accion, 'etapas_tipo', { OR: condicionesCombinadas });
        can(accion, 'etapas_registro', { OR: condicionesCombinadas });
      }
    }

    // Si no hay permisos específicos, aplicar lógica de fallback
    if (permisosEtapas.length === 0) {
      console.log('🎯 No se encontraron permisos específicos de etapas, aplicando lógica de fallback');
      // La lógica de fallback se maneja en loadOrganizacionEtapasTipoRestrictions
    }

  } catch (error) {
    console.error('Error cargando permisos de etapas por entidad:', error);
    // En caso de error, no aplicar restricciones adicionales
    // La lógica de fallback se maneja en loadOrganizacionEtapasTipoRestrictions
  }
}

// Función para cargar permisos específicos de carpetas por entidad
async function loadCarpetasPermisos(user: UserWithRelations, can: any) {
  try {
    // Construir condiciones OR solo para entidades que existen
    const orConditions: any[] = [];
    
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
      return;
    }

    // Obtener todos los permisos de carpetas que aplican al usuario
    const permisosCarpetas = await prisma.carpetas_permisos.findMany({
      where: {
        activo: true,
        OR: orConditions
      },
      include: {
        carpeta: true
      }
    });

    console.log('🎯 Permisos de carpetas encontrados:', permisosCarpetas.length);

    // Agrupar permisos por carpeta_id y acción
    const permisosAgrupados = new Map<string, any[]>();
    
    for (const permiso of permisosCarpetas) {
      const key = `${permiso.carpeta_id}_${permiso.accion}`;
      if (!permisosAgrupados.has(key)) {
        permisosAgrupados.set(key, []);
      }
      permisosAgrupados.get(key)!.push(permiso);
    }

    // Aplicar permisos agrupados
    for (const [key, permisos] of Array.from(permisosAgrupados.entries())) {
      const [carpetaId, accion] = key.split('_');
      const carpetaIdNum = parseInt(carpetaId);
      
      // Procesar condiciones de todos los permisos para esta carpeta y acción
      const condicionesCombinadas = [];
      
      for (const permiso of permisos) {
        let condiciones = permiso.condiciones || {};
        
        // Procesar condiciones dinámicas
        condiciones = processDynamicConditions(condiciones, user);
        
        if (condiciones && Object.keys(condiciones).length > 0) {
          condicionesCombinadas.push({
            id: carpetaIdNum,
            ...condiciones
          });
        } else {
          condicionesCombinadas.push({
            id: carpetaIdNum
          });
        }
      }

      // Aplicar el permiso con las condiciones combinadas
      if (condicionesCombinadas.length === 1) {
        can(accion, 'carpetas', condicionesCombinadas[0]);
      } else if (condicionesCombinadas.length > 1) {
        can(accion, 'carpetas', { OR: condicionesCombinadas });
      }
    }

    // Si no hay permisos específicos, aplicar lógica de fallback
    if (permisosCarpetas.length === 0) {
      console.log('🎯 No se encontraron permisos específicos de carpetas, aplicando lógica de fallback');
      // La lógica de fallback se maneja en getCarpetasFilterConditions
    }

  } catch (error) {
    console.error('Error cargando permisos de carpetas por entidad:', error);
    // En caso de error, no aplicar restricciones adicionales
    // La lógica de fallback se maneja en getCarpetasFilterConditions
  }
}

// Función helper para verificar permisos
export function checkPermission(
  ability: AppAbility, 
  action: Actions, 
  subject: Subjects, 
  conditions?: any
): boolean {
  return ability.can(action, subject, conditions);
}

// Función helper para obtener condiciones de filtrado para Prisma
export function getPrismaConditions(
  ability: AppAbility, 
  action: Actions, 
  subject: Subjects
): any {
  const rules = ability.rulesFor(action, subject);
  
  if (rules.length === 0) {
    return { id: -1 }; // Condición que nunca se cumple
  }

  // Filtrar solo las reglas que tienen condiciones específicas
  const rulesWithConditions = rules.filter(rule => rule.conditions && Object.keys(rule.conditions).length > 0);
  
  // Si no hay reglas con condiciones específicas, significa que el usuario puede acceder a todos los registros
  if (rulesWithConditions.length === 0) {
    return {}; // Sin filtros adicionales
  }

  // Convertir las reglas de CASL a condiciones de Prisma
  const conditions = rulesWithConditions.map(rule => rule.conditions);

  if (conditions.length === 1) {
    return conditions[0];
  }

  // Si hay múltiples condiciones, usar OR
  return { OR: conditions };
}

// Función helper para obtener las etapas_tipo permitidas para una organización
export async function getEtapasTipoPermitidasParaOrganizacion(organizacionId: number): Promise<number[]> {
  try {
    if (!organizacionId) {
      return []; // Si no hay organización, no hay restricciones
    }

    const etapasTipoPermitidas = await prisma.organizacion_etapas_tipo.findMany({
      where: {
        organizacion_id: organizacionId,
        activo: true
      },
      select: {
        etapa_tipo_id: true
      }
    });

    return etapasTipoPermitidas.map(et => et.etapa_tipo_id);
  } catch (error) {
    console.error('Error obteniendo etapas_tipo permitidas para organización:', error);
    return []; // En caso de error, retornar array vacío (sin restricciones)
  }
}

// Función helper para obtener condiciones de filtrado de carpetas por organización
export async function getCarpetasFilterConditions(user: UserWithRelations): Promise<any> {
  try {
    // Si el usuario es superadmin, no aplicar ningún filtro
    if (user.rol?.nombre === 'Superadmin') {
      console.log('🔒 Usuario superadmin detectado - sin filtros de carpetas');
      return {};
    }

    if (!user.organizacion_id) {
      return {}; // Si no hay organización, no hay restricciones
    }

    // Obtener carpetas permitidas para la organización del usuario
    const carpetasPermitidas = await prisma.organizacion_carpetas.findMany({
      where: {
        organizacion_id: user.organizacion_id,
        activo: true
      },
      select: {
        carpeta_id: true
      }
    });

    const carpetasIds = carpetasPermitidas.map(oc => oc.carpeta_id);

    // Si no hay carpetas específicas asignadas a la organización, no aplicar restricciones
    if (carpetasIds.length === 0) {
      return {};
    }

    // Retornar condiciones para filtrar carpetas por las asignadas a la organización
    return {
      id: { in: carpetasIds }
    };
  } catch (error) {
    console.error('Error obteniendo condiciones de filtrado de carpetas:', error);
    return {}; // En caso de error, no aplicar restricciones
  }
}

// Función helper para obtener permisos de etapas para una entidad específica
export async function getEtapasPermisosParaEntidad(
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number
): Promise<any[]> {
  try {
    const permisos = await prisma.etapas_permisos.findMany({
      where: {
        entidad_tipo: entidadTipo,
        entidad_id: entidadId,
        activo: true
      },
      include: {
        etapa_tipo: true
      }
    });

    return permisos;
  } catch (error) {
    console.error('Error obteniendo permisos de etapas para entidad:', error);
    return [];
  }
}

// Función helper para crear un permiso de etapa
export async function crearEtapaPermiso(
  etapaTipoId: number,
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number,
  accion: string,
  condiciones?: any
): Promise<any> {
  try {
    const permiso = await prisma.etapas_permisos.create({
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
    });

    return permiso;
  } catch (error) {
    console.error('Error creando permiso de etapa:', error);
    throw error;
  }
}

// Función helper para eliminar un permiso de etapa
export async function eliminarEtapaPermiso(
  etapaTipoId: number,
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number,
  accion: string
): Promise<boolean> {
  try {
    await prisma.etapas_permisos.deleteMany({
      where: {
        etapa_tipo_id: etapaTipoId,
        entidad_tipo: entidadTipo,
        entidad_id: entidadId,
        accion: accion
      }
    });

    return true;
  } catch (error) {
    console.error('Error eliminando permiso de etapa:', error);
    return false;
  }
}

// Función helper para obtener las etapas permitidas para un usuario
export async function getEtapasPermitidasParaUsuario(user: UserWithRelations): Promise<number[]> {
  try {
    // Si el usuario es superadmin, no aplicar ningún filtro
    if (user.rol?.nombre === 'Superadmin') {
      console.log('🔒 Usuario superadmin detectado - sin filtros de etapas');
      return [];
    }

    // Construir condiciones OR solo para entidades que existen
    const orConditions: any[] = [];
    
    // Solo agregar condiciones si la organización existe
    if (user.organizacion_id == null) {
      return [];
    }
    
    // Siempre incluir permisos específicos del usuario
    /*orConditions.push({
      entidad_tipo: 'usuario',
      entidad_id: user.id
    });*/

    const permisos = await prisma.etapas_permisos.findMany({
      where: {
        activo: true,
        entidad_id: user.organizacion_id
      },
      select: {
        etapa_tipo_id: true
      }
    });

    // Obtener IDs únicos de etapas_tipo
    const etapasTipoIds = Array.from(new Set(permisos.map(p => p.etapa_tipo_id)));
    console.log('🔒 Etapas permitidas para usuario:', etapasTipoIds);
    return etapasTipoIds;
  } catch (error) {
    console.error('Error obteniendo etapas permitidas para usuario:', error);
    return [];
  }
}

// Función helper para obtener permisos de carpetas para una entidad específica
export async function getCarpetasPermisosParaEntidad(
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number
): Promise<any[]> {
  try {
    if (entidadTipo === 'organizacion') {
      const permisos = await (prisma as any).organizacion_carpetas.findMany({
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
      });

      return permisos.map(permiso => ({
        id: permiso.id,
        carpeta_id: permiso.carpeta_id,
        entidad_tipo: 'organizacion',
        entidad_id: permiso.organizacion_id,
        accion: permiso.tipo_acceso,
        condiciones: {},
        activo: permiso.activo,
        propietario: (permiso as any).propietario || false,
        created_at: permiso.created_at,
        updated_at: permiso.updated_at,
        carpeta: permiso.carpeta,
        organizacion: permiso.organizacion
      }));
    } else {
      const permisos = await (prisma as any).usuarios_carpetas.findMany({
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
      });

      return permisos.map(permiso => ({
        id: permiso.id,
        carpeta_id: permiso.carpeta_id,
        entidad_tipo: 'usuario',
        entidad_id: permiso.usuario_id,
        accion: permiso.tipo_acceso,
        condiciones: {},
        activo: permiso.activo,
        propietario: (permiso as any).propietario || false,
        created_at: permiso.created_at,
        updated_at: permiso.updated_at,
        carpeta: permiso.carpeta,
        usuario: permiso.usuario
      }));
    }
  } catch (error) {
    console.error('Error obteniendo permisos de carpetas para entidad:', error);
    return [];
  }
}

// Función helper para crear un permiso de carpeta
export async function crearCarpetaPermiso(
  carpetaId: number,
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number,
  accion: string,
  condiciones?: any,
  permiso_padre: boolean = false
): Promise<any> {
  try {
    if (entidadTipo === 'organizacion') {
      const permiso = await (prisma as any).organizacion_carpetas.create({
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
      });

      return {
        id: permiso.id,
        carpeta_id: permiso.carpeta_id,
        entidad_tipo: 'organizacion',
        entidad_id: permiso.organizacion_id,
        accion: permiso.tipo_acceso,
        condiciones: {},
        activo: permiso.activo,
        propietario: (permiso as any).propietario || false,
        created_at: permiso.created_at.toISOString(),
        updated_at: permiso.updated_at.toISOString(),
        carpeta: permiso.carpeta,
        organizacion: permiso.organizacion
      };
    } else {
      const permiso = await (prisma as any).usuarios_carpetas.create({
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
      });

      return {
        id: permiso.id,
        carpeta_id: permiso.carpeta_id,
        entidad_tipo: 'usuario',
        entidad_id: permiso.usuario_id,
        accion: permiso.tipo_acceso,
        condiciones: {},
        activo: permiso.activo,
        propietario: (permiso as any).propietario || false,
        created_at: permiso.created_at.toISOString(),
        updated_at: permiso.updated_at.toISOString(),
        carpeta: permiso.carpeta,
        usuario: permiso.usuario
      };
    }
  } catch (error) {
    console.error('Error creando permiso de carpeta:', error);
    throw error;
  }
}

// Función helper para eliminar un permiso de carpeta
export async function eliminarCarpetaPermiso(
  carpetaId: number,
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number,
  accion: string
): Promise<boolean> {
  try {
    if (entidadTipo === 'organizacion') {
      await (prisma as any).organizacion_carpetas.deleteMany({
        where: {
          carpeta_id: carpetaId,
          organizacion_id: entidadId,
          tipo_acceso: accion
        }
      });
    } else {
      await (prisma as any).usuarios_carpetas.deleteMany({
        where: {
          carpeta_id: carpetaId,
          usuario_id: entidadId,
          tipo_acceso: accion
        }
      });
    }

    return true;
  } catch (error) {
    console.error('Error eliminando permiso de carpeta:', error);
    return false;
  }
}

// Función helper para obtener las carpetas permitidas para un usuario
export async function getCarpetasPermitidasParaUsuario(user: UserWithRelations): Promise<number[]> {
  try {
    // Si el usuario es superadmin, no aplicar ningún filtro
    if (user.rol?.nombre === 'Superadmin') {
      console.log('🔒 Usuario superadmin detectado - sin filtros de carpetas permitidas');
      return [];
    }

    const carpetasIds: number[] = [];

    // Obtener carpetas permitidas por organización
    if (user.organizacion_id) {
      const permisosOrganizacion = await (prisma as any).organizacion_carpetas.findMany({
        where: {
          organizacion_id: user.organizacion_id,
          activo: true,
          permiso_padre: true
        },
        select: {
          carpeta_id: true
        }
      });
      
      carpetasIds.push(...permisosOrganizacion.map(p => p.carpeta_id));
    }

    // Obtener carpetas permitidas específicamente para el usuario
    const permisosUsuario = await (prisma as any).usuarios_carpetas.findMany({
      where: {
        usuario_id: user.id,
        activo: true,
        permiso_padre: true
      },
      select: {
        carpeta_id: true
      }
    });
    
    carpetasIds.push(...permisosUsuario.map(p => p.carpeta_id));

    // Obtener IDs únicos de carpetas
    const carpetasUnicas = Array.from(new Set(carpetasIds));
    
    return carpetasUnicas;
  } catch (error) {
    console.error('Error obteniendo carpetas permitidas para usuario:', error);
    return [];
  }
}

// Función helper para obtener todas las carpetas hijas de una carpeta de forma recursiva
export async function obtenerCarpetasHijasRecursivas(carpetaId: number): Promise<number[]> {
  try {
    const carpetasHijas: number[] = [];
    
    // Obtener carpetas hijas directas
    const carpetasDirectas = await prisma.carpetas.findMany({
      where: {
        carpeta_padre_id: carpetaId,
        activa: true
      },
      select: { id: true }
    });
    
    // Agregar IDs de carpetas hijas directas
    carpetasHijas.push(...carpetasDirectas.map(c => c.id));
    
    // Recursivamente obtener carpetas hijas de cada carpeta hija
    for (const carpeta of carpetasDirectas) {
      const subCarpetas = await obtenerCarpetasHijasRecursivas(carpeta.id);
      carpetasHijas.push(...subCarpetas);
    }
    
    return carpetasHijas;
  } catch (error) {
    console.error('Error obteniendo carpetas hijas recursivas:', error);
    return [];
  }
}

// Función helper para crear permisos de carpeta con propagación a carpetas hijas
export async function crearCarpetaPermisoConHijas(
  carpetaId: number,
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number,
  accion: string,
  condiciones?: any,
  incluirCarpetasHijas: boolean = false
): Promise<{ permiso: any, carpetasHijasAfectadas: number[] }> {
  try {

    const permiso_padre = true;
    // Crear el permiso principal
    const permiso = await crearCarpetaPermiso(carpetaId, entidadTipo, entidadId, accion, condiciones, permiso_padre);
    
    const carpetasHijasAfectadas: number[] = [];
    
    // Si se solicita incluir carpetas hijas, propagar el permiso
    if (incluirCarpetasHijas) {
      const carpetasHijas = await obtenerCarpetasHijasRecursivas(carpetaId);
      
      for (const carpetaHijaId of carpetasHijas) {
        try {
          // Verificar que no existe ya un permiso duplicado para esta carpeta hija
          let permisoExistente = null;
          if (entidadTipo === 'organizacion') {
            permisoExistente = await (prisma as any).organizacion_carpetas.findFirst({
              where: {
                carpeta_id: carpetaHijaId,
                organizacion_id: entidadId
              }
            });
          } else {
            permisoExistente = await (prisma as any).usuarios_carpetas.findFirst({
              where: {
                carpeta_id: carpetaHijaId,
                usuario_id: entidadId
              }
            });
          }
          
          // Solo crear el permiso si no existe
          if (!permisoExistente) {
            await crearCarpetaPermiso(carpetaHijaId, entidadTipo, entidadId, accion, condiciones);
            carpetasHijasAfectadas.push(carpetaHijaId);
          }
        } catch (error) {
          console.error(`Error creando permiso para carpeta hija ${carpetaHijaId}:`, error);
        }
      }
    }
    
    return { permiso, carpetasHijasAfectadas };
  } catch (error) {
    console.error('Error creando permiso de carpeta con hijas:', error);
    throw error;
  }
}

// Función para propagar permisos existentes a carpetas hijas
export async function propagarPermisosACarpetasHijas(
  carpetaId: number,
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number,
  accion?: string
): Promise<{ permisosCreados: number[], errores: string[] }> {
  try {
    const permisosCreados: number[] = [];
    const errores: string[] = [];
    
    // Obtener permisos existentes para la carpeta padre
    let permisosExistentes: any[] = [];
    
    if (entidadTipo === 'organizacion') {
      const whereCondition: any = {
        carpeta_id: carpetaId,
        organizacion_id: entidadId,
        activo: true
      };
      if (accion) whereCondition.tipo_acceso = accion;
      
      permisosExistentes = await (prisma as any).organizacion_carpetas.findMany({
        where: whereCondition
      });
    } else {
      const whereCondition: any = {
        carpeta_id: carpetaId,
        usuario_id: entidadId,
        activo: true
      };
      if (accion) whereCondition.tipo_acceso = accion;
      
      permisosExistentes = await (prisma as any).usuarios_carpetas.findMany({
        where: whereCondition
      });
    }
    
    if (permisosExistentes.length === 0) {
      errores.push('No se encontraron permisos existentes para propagar');
      return { permisosCreados, errores };
    }
    
    // Obtener carpetas hijas
    const carpetasHijas = await obtenerCarpetasHijasRecursivas(carpetaId);
    
    // Propagar cada permiso existente a las carpetas hijas
    for (const permiso of permisosExistentes) {
      const accionPermiso = entidadTipo === 'organizacion' ? permiso.tipo_acceso : permiso.tipo_acceso;
      
      for (const carpetaHijaId of carpetasHijas) {
        try {
          // Verificar que no existe ya un permiso duplicado
          let permisoExistente = null;
          if (entidadTipo === 'organizacion') {
            permisoExistente = await (prisma as any).organizacion_carpetas.findFirst({
              where: {
                carpeta_id: carpetaHijaId,
                organizacion_id: entidadId,
                tipo_acceso: accionPermiso
              }
            });
          } else {
            permisoExistente = await (prisma as any).usuarios_carpetas.findFirst({
              where: {
                carpeta_id: carpetaHijaId,
                usuario_id: entidadId,
                tipo_acceso: accionPermiso
              }
            });
          }
          
          // Solo crear el permiso si no existe
          if (!permisoExistente) {
            await crearCarpetaPermiso(carpetaHijaId, entidadTipo, entidadId, accionPermiso);
            permisosCreados.push(carpetaHijaId);
          }
        } catch (error) {
          errores.push(`Error creando permiso para carpeta hija ${carpetaHijaId}: ${error}`);
        }
      }
    }
    
    return { permisosCreados, errores };
  } catch (error) {
    console.error('Error propagando permisos a carpetas hijas:', error);
    throw error;
  }
}

// Función para actualizar un permiso de carpeta con propagación a carpetas hijas
export async function actualizarCarpetaPermisoConHijas(
  carpetaId: number,
  entidadTipo: 'organizacion' | 'usuario',
  entidadId: number,
  accion: string,
  condiciones?: any,
  incluirCarpetasHijas: boolean = false
): Promise<{ permiso: any, carpetasHijasAfectadas: number[] }> {
  try {
    // Buscar el permiso existente
    let permisoExistente = null;
    if (entidadTipo === 'organizacion') {
      permisoExistente = await (prisma as any).organizacion_carpetas.findFirst({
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
      });
    } else {
      permisoExistente = await (prisma as any).usuarios_carpetas.findFirst({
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
      });
    }

    if (!permisoExistente) {
      throw new Error('Permiso no encontrado');
    }

    // Actualizar el permiso principal
    let permisoActualizado;
    if (entidadTipo === 'organizacion') {
      permisoActualizado = await (prisma as any).organizacion_carpetas.update({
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
      });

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
    } else {
      permisoActualizado = await (prisma as any).usuarios_carpetas.update({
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
      });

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
    }
    
    const carpetasHijasAfectadas: number[] = [];
    
    // Si se solicita incluir carpetas hijas, actualizar permisos en carpetas hijas
    if (incluirCarpetasHijas) {
      const carpetasHijas = await obtenerCarpetasHijasRecursivas(carpetaId);
      
      for (const carpetaHijaId of carpetasHijas) {
        try {
          // Buscar permiso existente en carpeta hija
          let permisoHijoExistente = null;
          if (entidadTipo === 'organizacion') {
            permisoHijoExistente = await (prisma as any).organizacion_carpetas.findFirst({
              where: {
                carpeta_id: carpetaHijaId,
                organizacion_id: entidadId
              }
            });
          } else {
            permisoHijoExistente = await (prisma as any).usuarios_carpetas.findFirst({
              where: {
                carpeta_id: carpetaHijaId,
                usuario_id: entidadId
              }
            });
          }
          
          // Si existe, actualizarlo; si no, crearlo
          if (permisoHijoExistente) {
            if (entidadTipo === 'organizacion') {
              await (prisma as any).organizacion_carpetas.update({
                where: { id: permisoHijoExistente.id },
                data: {
                  tipo_acceso: accion,
                  updated_at: new Date()
                }
              });
            } else {
              await (prisma as any).usuarios_carpetas.update({
                where: { id: permisoHijoExistente.id },
                data: {
                  tipo_acceso: accion,
                  updated_at: new Date()
                }
              });
            }
          } else {
            await crearCarpetaPermiso(carpetaHijaId, entidadTipo, entidadId, accion, condiciones);
          }
          carpetasHijasAfectadas.push(carpetaHijaId);
        } catch (error) {
          console.error(`Error actualizando permiso para carpeta hija ${carpetaHijaId}:`, error);
        }
      }
    }
    
    return { permiso: permisoActualizado, carpetasHijasAfectadas };
  } catch (error) {
    console.error('Error actualizando permiso de carpeta con hijas:', error);
    throw error;
  }
}