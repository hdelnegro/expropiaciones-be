import { prisma } from './prisma';

export async function registrarAuditoria(
  usuarioId: number,
  accion: string,
  entidad: string,
  entidadId: number,
  descripcion: string,
  datosAnteriores?: any,
  datosNuevos?: any
) {
  try {
    return await prisma.auditorias.create({
      data: {
        usuario_id: usuarioId,
        accion,
        entidad,
        entidad_id: entidadId,
        descripcion,
        // Los datos anteriores y nuevos se pueden incluir en la descripción
        // o agregar campos JSON a la tabla si se necesita más detalle
      }
    });
  } catch (error) {
    console.error('Error registrando auditoría:', error);
    // No lanzar error para no interrumpir el flujo principal
    return null;
  }
}

// Función específica para cambios de organización de usuarios
export async function registrarCambioOrganizacionUsuario(
  usuarioId: number,
  usuarioAuditor: number,
  organizacionAnterior: { id: number | null; nombre: string | null },
  organizacionNueva: { id: number | null; nombre: string | null }
) {
  const nombreAnterior = organizacionAnterior?.nombre || 'Sin organización';
  const nombreNuevo = organizacionNueva?.nombre || 'Sin organización';
  
  return await registrarAuditoria(
    usuarioAuditor,
    'cambio_organizacion',
    'usuarios',
    usuarioId,
    `Usuario cambió de organización de "${nombreAnterior}" a "${nombreNuevo}"`
  );
}

// Función específica para cambios de nombre de usuarios
export async function registrarCambioNombreUsuario(
  usuarioId: number,
  usuarioAuditor: number,
  nombreAnterior: string | null,
  nombreNuevo: string | null
) {
  return await registrarAuditoria(
    usuarioAuditor,
    'cambio_nombre',
    'usuarios',
    usuarioId,
    `Usuario cambió nombre de "${nombreAnterior || 'Sin nombre'}" a "${nombreNuevo || 'Sin nombre'}"`
  );
}

// Función específica para cambios de rol de usuarios
export async function registrarCambioRolUsuario(
  usuarioId: number,
  usuarioAuditor: number,
  rolAnterior: { id: number; nombre: string },
  rolNuevo: { id: number; nombre: string },
  nombreUsuario?: string
) {
  // Si no se proporciona el nombre del usuario, intentar obtenerlo de la base de datos
  let nombreUsuarioTexto = nombreUsuario;
  if (!nombreUsuarioTexto) {
    try {
      const usuario = await prisma.usuarios.findUnique({
        where: { id: usuarioId },
        select: { nombre_completo: true }
      });
      nombreUsuarioTexto = usuario?.nombre_completo || `Usuario ID ${usuarioId}`;
    } catch (error) {
      nombreUsuarioTexto = `Usuario ID ${usuarioId}`;
    }
  }

  return await registrarAuditoria(
    usuarioAuditor,
    'cambio_rol',
    'usuarios',
    usuarioId,
    `Usuario "${nombreUsuarioTexto}" cambió rol de "${rolAnterior.nombre}" a "${rolNuevo.nombre}"`
  );
}

// Función específica para cambios de nombre de organizaciones
export async function registrarCambioNombreOrganizacion(
  organizacionId: number,
  usuarioAuditor: number,
  nombreAnterior: string,
  nombreNuevo: string
) {
  return await registrarAuditoria(
    usuarioAuditor,
    'cambio_nombre_organizacion',
    'organizaciones',
    organizacionId,
    `Organización cambió nombre de "${nombreAnterior}" a "${nombreNuevo}"`
  );
}

// Función específica para cambios de organización padre
export async function registrarCambioOrganizacionPadre(
  organizacionId: number,
  usuarioAuditor: number,
  padreAnterior: { id: number | null; nombre: string | null },
  padreNuevo: { id: number | null; nombre: string | null }
) {
  const nombreAnterior = padreAnterior?.nombre || 'Sin organización padre';
  const nombreNuevo = padreNuevo?.nombre || 'Sin organización padre';
  
  return await registrarAuditoria(
    usuarioAuditor,
    'cambio_organizacion_padre',
    'organizaciones',
    organizacionId,
    `Organización cambió padre de "${nombreAnterior}" a "${nombreNuevo}"`
  );
}

// Función específica para cambios de estado de organizaciones
export async function registrarCambioEstadoOrganizacion(
  organizacionId: number,
  usuarioAuditor: number,
  estadoAnterior: boolean,
  estadoNuevo: boolean
) {
  const estadoAnteriorTexto = estadoAnterior ? 'Activa' : 'Inactiva';
  const estadoNuevoTexto = estadoNuevo ? 'Activa' : 'Inactiva';
  
  return await registrarAuditoria(
    usuarioAuditor,
    'cambio_estado_organizacion',
    'organizaciones',
    organizacionId,
    `Organización cambió estado de "${estadoAnteriorTexto}" a "${estadoNuevoTexto}"`
  );
}
