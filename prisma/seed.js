// prisma/seed.js
// npx prisma db seed

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🧹 Limpiando datos existentes...')
  
  // Eliminar datos en orden inverso a las dependencias
  // (primero las tablas que dependen de otras)
  
  await prisma.usuarios.deleteMany({})
  await prisma.rol_formularios.deleteMany({})
  await prisma.formularios.deleteMany({})
  await prisma.roles.deleteMany({})

  console.log('✅ Datos existentes eliminados')
  console.log('📝 Insertando datos iniciales...')

  // Crear roles básicos
  const roles = await prisma.roles.createMany({
    data: [
      { nombre: 'Superadmin', descripcion: 'Propietario con acceso total, puede editar, eliminar, compartir a todos los roles y cambiar permisos/propietarios para etapas 1-6' },
      { nombre: 'Administrador', descripcion: 'Acceso completo al sistema' },

      { nombre: 'Analista Asesor Upload', descripcion: 'Analista asesor con permisos de subir/bajar archivos para la etapa correspondiente' },
      { nombre: 'Analista Asesor View', descripcion: 'Analista asesor con permisos de solo lectura para la etapa correspondiente' },
    
      // Roles de USUARIO ÁREA GESTIÓN divididos en lectura y escritura
      { nombre: 'LECTURA USUARIO ÁREA GESTIÓN', descripcion: 'Usuario del área de gestión con permisos de solo lectura' },
      { nombre: 'ESCRITURA USUARIO ÁREA GESTIÓN', descripcion: 'Usuario del área de gestión con permisos de lectura y escritura' },
      // Roles de USUARIO ÁREA PLANOS divididos en lectura y escritura
      { nombre: 'LECTURA USUARIO ÁREA PLANOS', descripcion: 'Usuario del área de planos con permisos de solo lectura' },
      { nombre: 'ESCRITURA USUARIO ÁREA PLANOS', descripcion: 'Usuario del área de planos con permisos de lectura y escritura' },
      // Roles de USUARIO CONTROL divididos en lectura y escritura
      { nombre: 'LECTURA USUARIO CONTROL', descripcion: 'Usuario de control con permisos de solo lectura' },
      { nombre: 'ESCRITURA USUARIO CONTROL', descripcion: 'Usuario de control con permisos de lectura y escritura' },
      // Roles de USUARIO JURIDICA divididos en lectura y escritura
      { nombre: 'LECTURA USUARIO JURIDICA', descripcion: 'Usuario del área jurídica con permisos de solo lectura' },
      { nombre: 'ESCRITURA USUARIO JURIDICA', descripcion: 'Usuario del área jurídica con permisos de lectura y escritura' },
      // Roles de USUARIO TASACIONES divididos en lectura y escritura
      { nombre: 'LECTURA USUARIO TASACIONES', descripcion: 'Usuario del área de tasaciones con permisos de solo lectura' },
      { nombre: 'ESCRITURA USUARIO TASACIONES', descripcion: 'Usuario del área de tasaciones con permisos de lectura y escritura' },
      // Roles de ASISTENTES ADMINISTRATIVAS divididos en lectura y escritura
      { nombre: 'LECTURA ASISTENTES ADMINISTRATIVAS', descripcion: 'Asistentes administrativas con permisos de solo lectura' },
      { nombre: 'ESCRITURA ASISTENTES ADMINISTRATIVAS', descripcion: 'Asistentes administrativas con permisos de lectura y escritura' },
      { nombre: 'JEFE DEPARTAMENTO', descripcion: 'Jefe de departamento con permisos de gestión y supervisión' }
    ]
  })

  const hashedSuperadminPassword = await bcrypt.hash('superadmin123', 10);

  // Obtener perfil superadmin
  const superadminPerfil = await prisma.roles.findFirst({
    where: { nombre: 'Superadmin' }
  });

  const superadminUser = await prisma.usuarios.create({
    data: {
      nombre_completo: 'Super Administrador',
      correo_electronico: 'superadmin@sistema.cl',
      password: hashedSuperadminPassword,
      rol_id: superadminPerfil.id,
      activo: true
    }
  });

  // Crear formularios
  console.log('📋 Creando formularios...')
  const formularioGestionGeneral = await prisma.formularios.create({
    data: { titulo: 'Gestión General del sistema', titulo_id: 'gestion_general_del_sistema', descripcion: 'Formulario de gestión general del sistema' }
  });

  const formularioSolicitudBBDD = await prisma.formularios.create({
    data: { titulo: 'Solicitud de creación de BBDD', titulo_id: 'solicitud_de_creacion_de_bbdd', descripcion: 'Formulario para solicitar la creación de bases de datos' }
  });

  const formularioPlanoDefinitivo = await prisma.formularios.create({
    data: { titulo: 'Formulario de ingreso de plano definitivo', titulo_id: 'formulario_de_ingreso_de_plano_definitivo', descripcion: 'Formulario para el ingreso de planos definitivos' }
  });

  const formularioPlanoNuevo = await prisma.formularios.create({
    data: { titulo: 'Formulario de ingreso de plano nuevo', titulo_id: 'formulario_de_ingreso_de_plano_nuevo', descripcion: 'Formulario para el ingreso de planos nuevos' }
  });

  // Formularios de Gestión
  const formularioIngresoProyecto = await prisma.formularios.create({
    data: { titulo: 'Ingreso Proyecto', titulo_id: 'ingreso_proyecto', descripcion: 'Formulario de ingreso de proyecto (ING_PROYECTO)' }
  });

  const formularioInformeEjecutivo = await prisma.formularios.create({
    data: { titulo: 'Informe Ejecutivo', titulo_id: 'informe_ejecutivo', descripcion: 'Formulario de informe ejecutivo (INFORME_EJECUTIVO)' }
  });

  const formularioIngresoIngenieria = await prisma.formularios.create({
    data: { titulo: 'Ingreso Ingeniería', titulo_id: 'ingreso_ingenieria', descripcion: 'Formulario de ingreso de ingeniería (ING_INGENIERIA)' }
  });

  // Formularios de Admin
  const formularioCalculoReajuste = await prisma.formularios.create({
    data: { titulo: 'Cálculo Reajuste', titulo_id: 'calculo_reajuste', descripcion: 'Formulario de cálculo de reajuste (CALCULO_REAJUSTE)' }
  });

  const formularioCargaEtapaLote = await prisma.formularios.create({
    data: { titulo: 'CARGA_ETAPA_LOTE', titulo_id: 'carga_etapa_lote', descripcion: 'Formulario de carga de etapa por lote' }
  });

  // Formularios de Control
  const formularioIngresoBoletaVC = await prisma.formularios.create({
    data: { titulo: 'Ingreso Boleta VC', titulo_id: 'ingreso_boleta_vc', descripcion: 'Formulario de ingreso de boleta VC (ing_boleta_vc)' }
  });

  const formularioAntiguoIngresoBoletas = await prisma.formularios.create({
    data: { titulo: 'antiguo INGRESO BOLETAS', titulo_id: 'antiguo_ingreso_boletas', descripcion: 'Formulario antiguo de ingreso de boletas' }
  });

  const formularioDatosNotarios = await prisma.formularios.create({
    data: { titulo: 'DATOS_NOTARIOS', titulo_id: 'datos_notarios', descripcion: 'Formulario de datos notarios' }
  });

  const formularioIngresoBoletas = await prisma.formularios.create({
    data: { titulo: 'INGRESO DE BOLETAS', titulo_id: 'ingreso_de_boletas', descripcion: 'Formulario de ingreso de boletas' }
  });

  const formularioMonto = await prisma.formularios.create({
    data: { titulo: 'Monto', titulo_id: 'monto', descripcion: 'Formulario de monto' }
  });

  const formularioNotario2 = await prisma.formularios.create({
    data: { titulo: 'NOTARIO_2', titulo_id: 'notario_2', descripcion: 'Formulario notario 2' }
  });

  const formularioNotarioVC = await prisma.formularios.create({
    data: { titulo: 'NOTARIO_VC', titulo_id: 'notario_vc', descripcion: 'Formulario notario VC' }
  });

  // Formularios adicionales de Control
  const formularioIngPeritojud = await prisma.formularios.create({
    data: { titulo: 'ing_peritojud', titulo_id: 'ing_peritojud', descripcion: 'Formulario de ingreso perito judicial' }
  });

  const formularioIngPeritojudVC = await prisma.formularios.create({
    data: { titulo: 'ing_peritojud_vc', titulo_id: 'ing_peritojud_vc', descripcion: 'Formulario de ingreso perito judicial VC' }
  });

  const formularioIngBolPerit = await prisma.formularios.create({
    data: { titulo: 'ing_bol_perit', titulo_id: 'ing_bol_perit', descripcion: 'Formulario de ingreso boleta perito' }
  });

  const formularioIngBoletaVC = await prisma.formularios.create({
    data: { titulo: 'ing_boleta_vc', titulo_id: 'ing_boleta_vc', descripcion: 'Formulario de ingreso boleta VC' }
  });

  const formularioIngFormDiarios = await prisma.formularios.create({
    data: { titulo: 'ING_FORM_DIARIOS', titulo_id: 'ing_form_diarios', descripcion: 'Formulario de ingreso de formularios diarios' }
  });

  const formularioIngFormDiariosVC = await prisma.formularios.create({
    data: { titulo: 'ING_FORM_DIARIOS_VC', titulo_id: 'ing_form_diarios_vc', descripcion: 'Formulario de ingreso de formularios diarios VC' }
  });

  const formularioIngPublicaciones = await prisma.formularios.create({
    data: { titulo: 'Ing_publicaciones', titulo_id: 'ing_publicaciones', descripcion: 'Formulario de ingreso de publicaciones' }
  });

  const formularioPublicacionesVC = await prisma.formularios.create({
    data: { titulo: 'Publicaciones VC', titulo_id: 'publicaciones_vc', descripcion: 'Formulario de publicaciones VC' }
  });

  const formularioIngresoJudicial = await prisma.formularios.create({
    data: { titulo: 'Ingreso Judicial', titulo_id: 'ingreso_judicial', descripcion: 'Formulario de ingreso judicial (ING_JUDIC)' }
  });

  const formularioDecretoRectificados = await prisma.formularios.create({
    data: { titulo: 'Decreto Rectificados', titulo_id: 'decreto_rectificados', descripcion: 'Formulario de decreto rectificados (VISTA_DECRETOS)' }
  });

  // Formularios de Jurídica
  const formularioIngresoJuridica = await prisma.formularios.create({
    data: { titulo: 'Ingreso Jurídica', titulo_id: 'ingreso_juridica', descripcion: 'Formulario de ingreso jurídica (ING_JURID)' }
  });

  const formularioReclamoLote = await prisma.formularios.create({
    data: { titulo: 'Reclamo Lote', titulo_id: 'reclamo_lote', descripcion: 'Formulario de reclamo por lote (Z_VISTA_JUD_RECLAMO)' }
  });

  const formularioIngresoReclamo = await prisma.formularios.create({
    data: { titulo: 'Ingreso Reclamo', titulo_id: 'ingreso_reclamo', descripcion: 'Formulario de ingreso de reclamo' }
  });

  // Formularios adicionales de Jurídica
  const formularioModificacionReclamosConsulta = await prisma.formularios.create({
    data: { titulo: 'Modificación Reclamos (Consulta)', titulo_id: 'modificacion_reclamos_consulta', descripcion: 'Formulario de modificación de reclamos en modo consulta (Z_modif_reclam)' }
  });

  const formularioModificacionReclamosModifica = await prisma.formularios.create({
    data: { titulo: 'Modificación Reclamos (Modifica)', titulo_id: 'modificacion_reclamos_modifica', descripcion: 'Formulario de modificación de reclamos en modo modificación (Z_reclamos_por_rol)' }
  });

  const formularioBotonDatosVC = await prisma.formularios.create({
    data: { titulo: 'Formulario botón Datos VC - tramitación VC', titulo_id: 'formulario_boton_datos_vc_tramitacion_vc', descripcion: 'Formulario botón de datos VC para tramitación VC (*Validar con área)' }
  });

  const formularioIngresoConvenio = await prisma.formularios.create({
    data: { titulo: 'Ingreso Convenio', titulo_id: 'ingreso_convenio', descripcion: 'Formulario de ingreso de convenio (ING_CONVENIO)' }
  });

  // Obtener roles para asignar formularios
  const rolAdministrador = await prisma.roles.findFirst({
    where: { nombre: 'Administrador' }
  });

  const rolEscrituraGestion = await prisma.roles.findFirst({
    where: { nombre: 'ESCRITURA USUARIO ÁREA GESTIÓN' }
  });

  const rolEscrituraControl = await prisma.roles.findFirst({
    where: { nombre: 'ESCRITURA USUARIO CONTROL' }
  });

  const rolEscrituraJuridica = await prisma.roles.findFirst({
    where: { nombre: 'ESCRITURA USUARIO JURIDICA' }
  });

  // Asignar formularios a roles con tipo_acceso "escritura"
  console.log('🔗 Asignando formularios a roles...')
  await prisma.rol_formularios.createMany({
    data: [
      // Superadmin tiene escritura en TODOS los formularios
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioGestionGeneral.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioSolicitudBBDD.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioPlanoDefinitivo.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioPlanoNuevo.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngresoProyecto.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioInformeEjecutivo.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngresoIngenieria.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioCalculoReajuste.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioCargaEtapaLote.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngresoBoletaVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioAntiguoIngresoBoletas.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioDatosNotarios.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngresoBoletas.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioMonto.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioNotario2.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioNotarioVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngPeritojud.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngPeritojudVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngBolPerit.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngBoletaVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngFormDiarios.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngFormDiariosVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngPublicaciones.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioPublicacionesVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngresoJudicial.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioDecretoRectificados.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngresoJuridica.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioReclamoLote.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngresoReclamo.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioModificacionReclamosConsulta.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioModificacionReclamosModifica.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioBotonDatosVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: superadminPerfil.id,
        formulario_id: formularioIngresoConvenio.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      // Administrador tiene escritura en Gestión General del sistema
      {
        rol_id: rolAdministrador.id,
        formulario_id: formularioGestionGeneral.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      // ESCRITURA USUARIO ÁREA GESTIÓN tiene escritura en los otros tres formularios
      {
        rol_id: rolEscrituraGestion.id,
        formulario_id: formularioSolicitudBBDD.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraGestion.id,
        formulario_id: formularioPlanoDefinitivo.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraGestion.id,
        formulario_id: formularioPlanoNuevo.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      // Formularios de Gestión asignados a ESCRITURA USUARIO ÁREA GESTIÓN
      {
        rol_id: rolEscrituraGestion.id,
        formulario_id: formularioIngresoProyecto.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraGestion.id,
        formulario_id: formularioInformeEjecutivo.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraGestion.id,
        formulario_id: formularioIngresoIngenieria.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      // Formularios de Admin asignados a Administrador
      {
        rol_id: rolAdministrador.id,
        formulario_id: formularioCalculoReajuste.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolAdministrador.id,
        formulario_id: formularioCargaEtapaLote.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      // Formularios de Control asignados a ESCRITURA USUARIO CONTROL
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngresoBoletaVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioAntiguoIngresoBoletas.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioDatosNotarios.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngresoBoletas.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioMonto.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioNotario2.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioNotarioVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      // Formularios adicionales de Control asignados a ESCRITURA USUARIO CONTROL
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngPeritojud.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngPeritojudVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngBolPerit.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngBoletaVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngFormDiarios.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngFormDiariosVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngPublicaciones.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioPublicacionesVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioIngresoJudicial.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraControl.id,
        formulario_id: formularioDecretoRectificados.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      // Formularios de Jurídica asignados a ESCRITURA USUARIO JURIDICA
      {
        rol_id: rolEscrituraJuridica.id,
        formulario_id: formularioIngresoJuridica.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraJuridica.id,
        formulario_id: formularioReclamoLote.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraJuridica.id,
        formulario_id: formularioIngresoReclamo.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      // Formularios adicionales de Jurídica asignados a ESCRITURA USUARIO JURIDICA
      {
        rol_id: rolEscrituraJuridica.id,
        formulario_id: formularioModificacionReclamosConsulta.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraJuridica.id,
        formulario_id: formularioModificacionReclamosModifica.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraJuridica.id,
        formulario_id: formularioBotonDatosVC.id,
        tipo_acceso: 'escritura',
        activo: true
      },
      {
        rol_id: rolEscrituraJuridica.id,
        formulario_id: formularioIngresoConvenio.id,
        tipo_acceso: 'escritura',
        activo: true
      }
    ]
  })

  console.log('✅ termino archivo seed')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Error en seed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })