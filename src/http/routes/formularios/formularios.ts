import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { getSqlServerPool, sql } from '@/lib/mssql';

// Schema para los campos del formulario (dinámico)
const FormularioSchema = z.object({
  nombreFormulario: z.string().min(1, 'El nombre del formulario es requerido'),
  campos: z.record(z.any()).describe('Objeto JSON con los campos del formulario'),
});

export async function formulariosRoutes(app: FastifyInstance) {
  // Endpoint para crear/insertar datos de formularios
  app
    .withTypeProvider<ZodTypeProvider>()
    .post(
      '/formularios/submit',
      {
        preHandler: [app.authenticate],
        schema: {
          tags: ['Formularios'],
          summary: 'Envía datos de un formulario',
          description: 'Recibe el nombre del formulario y los campos en JSON, e inserta los datos en SQL Server según el tipo de formulario.',
          body: FormularioSchema,
          response: {
            200: z.object({
              ok: z.literal(true),
              message: z.string(),
              id: z.number().int().optional(),
              data: z.record(z.any()).optional(),
            }),
            400: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
            403: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
            500: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        try {
          const { nombreFormulario, campos } = request.body;
          const pool = await getSqlServerPool();

          // Ejecutar la lógica según el tipo de formulario
          let result;
          
          switch (nombreFormulario.toLowerCase()) {
            case 'contacto':
              result = await insertFormularioContacto(pool, campos);
              break;
            
            case 'registro':
              result = await insertFormularioRegistro(pool, campos);
              break;
            
            case 'solicitud':
              result = await insertFormularioSolicitud(pool, campos);
              break;

            case 'encuesta':
              result = await insertFormularioEncuesta(pool, campos);
              break;
            
            case 'plano_nuevo':
            case 'ingreso_plano_nuevo':
              result = await insertFormularioPlanoNuevo(pool, campos);
              break;
            
            case 'publicaciones':
            case 'ingreso_publicaciones':
            case 'ingreso_datos_publicaciones':
              result = await insertFormularioPublicaciones(pool, campos);
              break;
            
            case 'solicitud_creacion_bbdd':
              result = await insertFormularioSolicitudCreacionBBDD(pool, campos);
              break;
            
            case 'estudio_lotes_stand_by':
            case 'lotes_stand_by':
            case 'estudio_lotes_sb':
              result = await insertFormularioEstudioLotesStandBy(pool, campos);
              break;
            
            default:
              // Formulario genérico
              result = await insertFormularioGenerico(pool, nombreFormulario, campos);
              break;
          }

          return reply.send({
            ok: true,
            message: `Formulario ${nombreFormulario} procesado exitosamente`,
            id: result.id,
            data: result.data,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Error desconocido';
          return reply.status(500).send({ ok: false, error: message });
        }
      }
    );

  // Endpoint para obtener datos de un formulario por ID
  app
    .withTypeProvider<ZodTypeProvider>()
    .get(
      '/formularios/:nombreFormulario/:id',
      {
        preHandler: [app.authenticate, app.authorize.require('read', 'formularios')],
        schema: {
          tags: ['Formularios'],
          summary: 'Obtiene datos de un formulario específico',
          description: 'Recupera los datos de un formulario por su nombre e ID.',
          params: z.object({
            nombreFormulario: z.string(),
            id: z.string().transform(Number),
          }),
          response: {
            200: z.object({
              ok: z.literal(true),
              data: z.record(z.any()),
            }),
            403: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
            404: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
            500: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        try {
          const { nombreFormulario, id } = request.params;
          const pool = await getSqlServerPool();

          let result;
          
          switch (nombreFormulario.toLowerCase()) {
            case 'contacto':
              result = await getFormularioContacto(pool, id);
              break;
            
            case 'registro':
              result = await getFormularioRegistro(pool, id);
              break;
            
            case 'solicitud':
              result = await getFormularioSolicitud(pool, id);
              break;

            case 'encuesta':
              result = await getFormularioEncuesta(pool, id);
              break;
            
            case 'plano_nuevo':
            case 'ingreso_plano_nuevo':
              result = await getFormularioPlanoNuevo(pool, id);
              break;
            
            case 'publicaciones':
            case 'ingreso_publicaciones':
            case 'ingreso_datos_publicaciones':
              result = await getFormularioPublicaciones(pool, id);
              break;
            
            case 'solicitud_creacion_bbdd':
              result = await getFormularioSolicitudCreacionBBDD(pool, id);
              break;
            
            case 'estudio_lotes_stand_by':
            case 'lotes_stand_by':
            case 'estudio_lotes_sb':
              result = await getFormularioEstudioLotesStandBy(pool, id);
              break;
            
            default:
              result = await getFormularioGenerico(pool, nombreFormulario, id);
              break;
          }

          if (!result) {
            return reply.status(404).send({
              ok: false,
              error: `No se encontró el formulario ${nombreFormulario} con ID ${id}`,
            });
          }

          return reply.send({
            ok: true,
            data: result,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Error desconocido';
          return reply.status(500).send({ ok: false, error: message });
        }
      }
    );

  // Endpoint para listar todos los registros de un formulario
  app
    .withTypeProvider<ZodTypeProvider>()
    .get(
      '/formularios/:nombreFormulario',
      {
        preHandler: [app.authenticate],
        schema: {
          tags: ['Formularios'],
          summary: 'Lista todos los registros de un formulario',
          description: 'Recupera todos los registros de un tipo de formulario específico.',
          params: z.object({
            nombreFormulario: z.string(),
          }),
          querystring: z.object({
            limit: z.string().transform(Number).optional().default('50'),
            offset: z.string().transform(Number).optional().default('0'),
          }),
          response: {
            200: z.object({
              ok: z.literal(true),
              data: z.array(z.record(z.any())),
              total: z.number().int(),
            }),
            403: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
            500: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        try {
          const { nombreFormulario } = request.params;
          const { limit, offset } = request.query;
          const pool = await getSqlServerPool();

          let result;
          
          switch (nombreFormulario.toLowerCase()) {
            case 'contacto':
              result = await listFormulariosContacto(pool, limit, offset);
              break;
            
            case 'registro':
              result = await listFormulariosRegistro(pool, limit, offset);
              break;
            
            case 'solicitud':
              result = await listFormulariosSolicitud(pool, limit, offset);
              break;

            case 'encuesta':
              result = await listFormulariosEncuesta(pool, limit, offset);
              break;
            
            case 'plano_nuevo':
            case 'ingreso_plano_nuevo':
              result = await listFormulariosPlanoNuevo(pool, limit, offset);
              break;
            
            case 'publicaciones':
            case 'ingreso_publicaciones':
            case 'ingreso_datos_publicaciones':
              result = await listFormulariosPublicaciones(pool, limit, offset);
              break;
            
            case 'solicitud_creacion_bbdd':
              result = await listFormulariosSolicitudCreacionBBDD(pool, limit, offset);
              break;
            
            case 'estudio_lotes_stand_by':
            case 'lotes_stand_by':
            case 'estudio_lotes_sb':
              result = await listFormulariosEstudioLotesStandBy(pool, limit, offset);
              break;
            
            default:
              result = await listFormulariosGenerico(pool, nombreFormulario, limit, offset);
              break;
          }

          return reply.send({
            ok: true,
            data: result.data,
            total: result.total,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Error desconocido';
          return reply.status(500).send({ ok: false, error: message });
        }
      }
    );
}

// ==================== FUNCIONES DE INSERCIÓN ====================

// Formulario de Contacto
async function insertFormularioContacto(pool: any, campos: Record<string, any>) {
  const { nombre, email, telefono, mensaje, asunto } = campos;

  // Crear tabla si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = 'FormulariosContacto' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.FormulariosContacto (
        id INT IDENTITY(1,1) PRIMARY KEY,
        nombre NVARCHAR(200) NOT NULL,
        email NVARCHAR(200) NOT NULL,
        telefono NVARCHAR(50),
        asunto NVARCHAR(300),
        mensaje NVARCHAR(MAX),
        fecha_creacion DATETIME2 NOT NULL CONSTRAINT DF_FormulariosContacto_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  const result = await pool
    .request()
    .input('nombre', sql.NVarChar(200), nombre || '')
    .input('email', sql.NVarChar(200), email || '')
    .input('telefono', sql.NVarChar(50), telefono || null)
    .input('asunto', sql.NVarChar(300), asunto || null)
    .input('mensaje', sql.NVarChar(sql.MAX), mensaje || null)
    .query(`
      INSERT INTO dbo.FormulariosContacto (nombre, email, telefono, asunto, mensaje)
      VALUES (@nombre, @email, @telefono, @asunto, @mensaje);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// Formulario de Registro
async function insertFormularioRegistro(pool: any, campos: Record<string, any>) {
  const { nombre_completo, email, telefono, fecha_nacimiento, direccion, ciudad, pais, codigo_postal } = campos;

  // Crear tabla si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = 'FormulariosRegistro' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.FormulariosRegistro (
        id INT IDENTITY(1,1) PRIMARY KEY,
        nombre_completo NVARCHAR(300) NOT NULL,
        email NVARCHAR(200) NOT NULL,
        telefono NVARCHAR(50),
        fecha_nacimiento DATE,
        direccion NVARCHAR(500),
        ciudad NVARCHAR(100),
        pais NVARCHAR(100),
        codigo_postal NVARCHAR(20),
        fecha_registro DATETIME2 NOT NULL CONSTRAINT DF_FormulariosRegistro_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  const result = await pool
    .request()
    .input('nombre_completo', sql.NVarChar(300), nombre_completo || '')
    .input('email', sql.NVarChar(200), email || '')
    .input('telefono', sql.NVarChar(50), telefono || null)
    .input('fecha_nacimiento', sql.Date, fecha_nacimiento ? new Date(fecha_nacimiento) : null)
    .input('direccion', sql.NVarChar(500), direccion || null)
    .input('ciudad', sql.NVarChar(100), ciudad || null)
    .input('pais', sql.NVarChar(100), pais || null)
    .input('codigo_postal', sql.NVarChar(20), codigo_postal || null)
    .query(`
      INSERT INTO dbo.FormulariosRegistro 
        (nombre_completo, email, telefono, fecha_nacimiento, direccion, ciudad, pais, codigo_postal)
      VALUES 
        (@nombre_completo, @email, @telefono, @fecha_nacimiento, @direccion, @ciudad, @pais, @codigo_postal);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// Formulario de Solicitud
async function insertFormularioSolicitud(pool: any, campos: Record<string, any>) {
  const { nombre, email, tipo_solicitud, descripcion, prioridad, archivo_adjunto } = campos;

  // Crear tabla si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = 'FormulariosSolicitud' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.FormulariosSolicitud (
        id INT IDENTITY(1,1) PRIMARY KEY,
        nombre NVARCHAR(200) NOT NULL,
        email NVARCHAR(200) NOT NULL,
        tipo_solicitud NVARCHAR(100),
        descripcion NVARCHAR(MAX),
        prioridad NVARCHAR(20),
        archivo_adjunto NVARCHAR(500),
        estado NVARCHAR(50) DEFAULT 'Pendiente',
        fecha_solicitud DATETIME2 NOT NULL CONSTRAINT DF_FormulariosSolicitud_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  const result = await pool
    .request()
    .input('nombre', sql.NVarChar(200), nombre || '')
    .input('email', sql.NVarChar(200), email || '')
    .input('tipo_solicitud', sql.NVarChar(100), tipo_solicitud || null)
    .input('descripcion', sql.NVarChar(sql.MAX), descripcion || null)
    .input('prioridad', sql.NVarChar(20), prioridad || 'Media')
    .input('archivo_adjunto', sql.NVarChar(500), archivo_adjunto || null)
    .query(`
      INSERT INTO dbo.FormulariosSolicitud 
        (nombre, email, tipo_solicitud, descripcion, prioridad, archivo_adjunto)
      VALUES 
        (@nombre, @email, @tipo_solicitud, @descripcion, @prioridad, @archivo_adjunto);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// Formulario de Encuesta
async function insertFormularioEncuesta(pool: any, campos: Record<string, any>) {
  const { nombre_encuesta, respuestas, email_participante, comentarios_adicionales } = campos;

  // Crear tabla si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = 'FormulariosEncuesta' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.FormulariosEncuesta (
        id INT IDENTITY(1,1) PRIMARY KEY,
        nombre_encuesta NVARCHAR(200) NOT NULL,
        email_participante NVARCHAR(200),
        respuestas NVARCHAR(MAX),
        comentarios_adicionales NVARCHAR(MAX),
        fecha_respuesta DATETIME2 NOT NULL CONSTRAINT DF_FormulariosEncuesta_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  // Convertir respuestas a JSON string si es un objeto
  const respuestasJson = typeof respuestas === 'object' ? JSON.stringify(respuestas) : respuestas;

  const result = await pool
    .request()
    .input('nombre_encuesta', sql.NVarChar(200), nombre_encuesta || '')
    .input('email_participante', sql.NVarChar(200), email_participante || null)
    .input('respuestas', sql.NVarChar(sql.MAX), respuestasJson || null)
    .input('comentarios_adicionales', sql.NVarChar(sql.MAX), comentarios_adicionales || null)
    .query(`
      INSERT INTO dbo.FormulariosEncuesta 
        (nombre_encuesta, email_participante, respuestas, comentarios_adicionales)
      VALUES 
        (@nombre_encuesta, @email_participante, @respuestas, @comentarios_adicionales);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// Formulario de Ingreso Plano Nuevo
async function insertFormularioPlanoNuevo(pool: any, campos: Record<string, any>) {
  const {
    fecha_solicitud,
    solicitante,
    alias_proyecto,
    cod_nivel_1,
    nombre_nivel_1,
    cod_nivel_2,
    nombre_nivel_2,
    obra,
    origen,
    id_lotes,
    cantidad_total_lotes,
    fecha_ingreso_plano_nuevo,
    estado_plano,
    vbo_administrador_bdd_lotes,
    adjunto,
    observaciones
  } = campos;

  // Crear tabla si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = 'FormulariosPlanoNuevo' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.FormulariosPlanoNuevo (
        id INT IDENTITY(1,1) PRIMARY KEY,
        fecha_solicitud DATE,
        solicitante NVARCHAR(300),
        alias_proyecto NVARCHAR(300),
        cod_nivel_1 NVARCHAR(100),
        nombre_nivel_1 NVARCHAR(300),
        cod_nivel_2 NVARCHAR(100),
        nombre_nivel_2 NVARCHAR(300),
        obra NVARCHAR(300),
        origen NVARCHAR(300),
        id_lotes NVARCHAR(500),
        cantidad_total_lotes INT,
        fecha_ingreso_plano_nuevo DATE,
        estado_plano NVARCHAR(10),
        vbo_administrador_bdd_lotes NVARCHAR(300),
        adjunto NVARCHAR(MAX),
        observaciones NVARCHAR(MAX),
        fecha_creacion DATETIME2 NOT NULL CONSTRAINT DF_FormulariosPlanoNuevo_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  const result = await pool
    .request()
    .input('fecha_solicitud', sql.Date, fecha_solicitud ? new Date(fecha_solicitud) : null)
    .input('solicitante', sql.NVarChar(300), solicitante || null)
    .input('alias_proyecto', sql.NVarChar(300), alias_proyecto || null)
    .input('cod_nivel_1', sql.NVarChar(100), cod_nivel_1 || null)
    .input('nombre_nivel_1', sql.NVarChar(300), nombre_nivel_1 || null)
    .input('cod_nivel_2', sql.NVarChar(100), cod_nivel_2 || null)
    .input('nombre_nivel_2', sql.NVarChar(300), nombre_nivel_2 || null)
    .input('obra', sql.NVarChar(300), obra || null)
    .input('origen', sql.NVarChar(300), origen || null)
    .input('id_lotes', sql.NVarChar(500), id_lotes || null)
    .input('cantidad_total_lotes', sql.Int, cantidad_total_lotes || null)
    .input('fecha_ingreso_plano_nuevo', sql.Date, fecha_ingreso_plano_nuevo ? new Date(fecha_ingreso_plano_nuevo) : null)
    .input('estado_plano', sql.NVarChar(10), estado_plano || null)
    .input('vbo_administrador_bdd_lotes', sql.NVarChar(300), vbo_administrador_bdd_lotes || null)
    .input('adjunto', sql.NVarChar(sql.MAX), adjunto || null)
    .input('observaciones', sql.NVarChar(sql.MAX), observaciones || null)
    .query(`
      INSERT INTO dbo.FormulariosPlanoNuevo 
        (fecha_solicitud, solicitante, alias_proyecto, cod_nivel_1, nombre_nivel_1, 
         cod_nivel_2, nombre_nivel_2, obra, origen, id_lotes, cantidad_total_lotes,
         fecha_ingreso_plano_nuevo, estado_plano, vbo_administrador_bdd_lotes, adjunto, observaciones)
      VALUES 
        (@fecha_solicitud, @solicitante, @alias_proyecto, @cod_nivel_1, @nombre_nivel_1,
         @cod_nivel_2, @nombre_nivel_2, @obra, @origen, @id_lotes, @cantidad_total_lotes,
         @fecha_ingreso_plano_nuevo, @estado_plano, @vbo_administrador_bdd_lotes, @adjunto, @observaciones);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// Formulario de Ingreso de Datos Publicaciones
async function insertFormularioPublicaciones(pool: any, campos: Record<string, any>) {
  const {
    cod_diario,
    cod_proy,
    n_factura,
    f_factura,
    monto_factura,
    decreto,
    rol,
    n_td5,
    f_td5,
    resol,
    fecha_resolucion,
    n_gr,
    f_gr,
    observacion
  } = campos;

  // Crear tabla si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = 'FormulariosPublicaciones' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.FormulariosPublicaciones (
        id INT IDENTITY(1,1) PRIMARY KEY,
        cod_diario NVARCHAR(50),
        cod_proy NVARCHAR(50),
        n_factura NVARCHAR(50),
        f_factura DATE,
        monto_factura NVARCHAR(50),
        decreto NVARCHAR(200),
        rol NVARCHAR(200),
        n_td5 NVARCHAR(50),
        f_td5 DATE,
        resol NVARCHAR(50),
        fecha_resolucion DATE,
        n_gr NVARCHAR(50),
        f_gr DATE,
        observacion NVARCHAR(MAX),
        fecha_creacion DATETIME2 NOT NULL CONSTRAINT DF_FormulariosPublicaciones_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  const result = await pool
    .request()
    .input('cod_diario', sql.NVarChar(50), cod_diario || null)
    .input('cod_proy', sql.NVarChar(50), cod_proy || null)
    .input('n_factura', sql.NVarChar(50), n_factura || null)
    .input('f_factura', sql.Date, f_factura ? new Date(f_factura) : null)
    .input('monto_factura', sql.NVarChar(50), monto_factura || null)
    .input('decreto', sql.NVarChar(200), decreto || null)
    .input('rol', sql.NVarChar(200), rol || null)
    .input('n_td5', sql.NVarChar(50), n_td5 || null)
    .input('f_td5', sql.Date, f_td5 ? new Date(f_td5) : null)
    .input('resol', sql.NVarChar(50), resol || null)
    .input('fecha_resolucion', sql.Date, fecha_resolucion ? new Date(fecha_resolucion) : null)
    .input('n_gr', sql.NVarChar(50), n_gr || null)
    .input('f_gr', sql.Date, f_gr ? new Date(f_gr) : null)
    .input('observacion', sql.NVarChar(sql.MAX), observacion || null)
    .query(`
      INSERT INTO dbo.FormulariosPublicaciones 
        (cod_diario, cod_proy, n_factura, f_factura, monto_factura, decreto, rol, 
         n_td5, f_td5, resol, fecha_resolucion, n_gr, f_gr, observacion)
      VALUES 
        (@cod_diario, @cod_proy, @n_factura, @f_factura, @monto_factura, @decreto, @rol,
         @n_td5, @f_td5, @resol, @fecha_resolucion, @n_gr, @f_gr, @observacion);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// Formulario de Solicitud de creación de BBDD (Proyecto y Concesión)
async function insertFormularioSolicitudCreacionBBDD(pool: any, campos: Record<string, any>) {
  const {
    fecha_solicitud,
    solicitante,
    correo_solicitante,
    area_cargo,
    codigo_proyecto,
    alias,
    nombre_proyecto,
    fecha_adjudicacion,
    decreto,
    fecha_decreto_adjudicacion,
    fecha_publicacion_decreto,
    fecha_publicacion_decreto_conv_1,
    observaciones_convenio_1,
    fecha_publicacion_decreto_conv_2,
    observaciones_convenio_2,
    fecha_publicacion_decreto_conv_3,
    observaciones_convenio_3,
    fecha_publicacion_decreto_conv_4,
    observaciones_convenio_4,
    fecha_publicacion_decreto_conv_5,
    observaciones_convenio_5,
    nombre_razon_social,
    composicion_societaria,
    n_orden_dgop_expropiaciones,
    fecha_valida,
    observaciones_generales,
    nombre_if_construccion,
    nombre_if_explotacion,
    nombre_encargado_proyecto,
    iniciales_encargado_proyecto,
    telefono,
    correo_electronico,
    partida_presupuestaria,
    codigo_bip,
    referencia_ifs_anteriores
  } = campos;

  // Crear tabla si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = 'FormulariosProyectoConcesion' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.FormulariosProyectoConcesion (
        id INT IDENTITY(1,1) PRIMARY KEY,
        fecha_solicitud DATE,
        solicitante NVARCHAR(300),
        correo_solicitante NVARCHAR(200),
        area_cargo NVARCHAR(200),
        codigo_proyecto NVARCHAR(100),
        alias NVARCHAR(300),
        nombre_proyecto NVARCHAR(500),
        fecha_adjudicacion DATE,
        decreto NVARCHAR(200),
        fecha_decreto_adjudicacion DATE,
        fecha_publicacion_decreto DATE,
        fecha_publicacion_decreto_conv_1 DATE,
        observaciones_convenio_1 NVARCHAR(MAX),
        fecha_publicacion_decreto_conv_2 DATE,
        observaciones_convenio_2 NVARCHAR(MAX),
        fecha_publicacion_decreto_conv_3 DATE,
        observaciones_convenio_3 NVARCHAR(MAX),
        fecha_publicacion_decreto_conv_4 DATE,
        observaciones_convenio_4 NVARCHAR(MAX),
        fecha_publicacion_decreto_conv_5 DATE,
        observaciones_convenio_5 NVARCHAR(MAX),
        nombre_razon_social NVARCHAR(500),
        composicion_societaria NVARCHAR(500),
        n_orden_dgop_expropiaciones NVARCHAR(100),
        fecha_valida DATE,
        observaciones_generales NVARCHAR(MAX),
        nombre_if_construccion NVARCHAR(300),
        nombre_if_explotacion NVARCHAR(300),
        nombre_encargado_proyecto NVARCHAR(300),
        iniciales_encargado_proyecto NVARCHAR(50),
        telefono NVARCHAR(50),
        correo_electronico NVARCHAR(200),
        partida_presupuestaria NVARCHAR(100),
        codigo_bip NVARCHAR(100),
        referencia_ifs_anteriores NVARCHAR(500),
        fecha_creacion DATETIME2 NOT NULL CONSTRAINT DF_FormulariosProyectoConcesion_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  const result = await pool
    .request()
    .input('fecha_solicitud', sql.Date, fecha_solicitud ? new Date(fecha_solicitud) : null)
    .input('solicitante', sql.NVarChar(300), solicitante || null)
    .input('correo_solicitante', sql.NVarChar(200), correo_solicitante || null)
    .input('area_cargo', sql.NVarChar(200), area_cargo || null)
    .input('codigo_proyecto', sql.NVarChar(100), codigo_proyecto || null)
    .input('alias', sql.NVarChar(300), alias || null)
    .input('nombre_proyecto', sql.NVarChar(500), nombre_proyecto || null)
    .input('fecha_adjudicacion', sql.Date, fecha_adjudicacion ? new Date(fecha_adjudicacion) : null)
    .input('decreto', sql.NVarChar(200), decreto || null)
    .input('fecha_decreto_adjudicacion', sql.Date, fecha_decreto_adjudicacion ? new Date(fecha_decreto_adjudicacion) : null)
    .input('fecha_publicacion_decreto', sql.Date, fecha_publicacion_decreto ? new Date(fecha_publicacion_decreto) : null)
    .input('fecha_publicacion_decreto_conv_1', sql.Date, fecha_publicacion_decreto_conv_1 ? new Date(fecha_publicacion_decreto_conv_1) : null)
    .input('observaciones_convenio_1', sql.NVarChar(sql.MAX), observaciones_convenio_1 || null)
    .input('fecha_publicacion_decreto_conv_2', sql.Date, fecha_publicacion_decreto_conv_2 ? new Date(fecha_publicacion_decreto_conv_2) : null)
    .input('observaciones_convenio_2', sql.NVarChar(sql.MAX), observaciones_convenio_2 || null)
    .input('fecha_publicacion_decreto_conv_3', sql.Date, fecha_publicacion_decreto_conv_3 ? new Date(fecha_publicacion_decreto_conv_3) : null)
    .input('observaciones_convenio_3', sql.NVarChar(sql.MAX), observaciones_convenio_3 || null)
    .input('fecha_publicacion_decreto_conv_4', sql.Date, fecha_publicacion_decreto_conv_4 ? new Date(fecha_publicacion_decreto_conv_4) : null)
    .input('observaciones_convenio_4', sql.NVarChar(sql.MAX), observaciones_convenio_4 || null)
    .input('fecha_publicacion_decreto_conv_5', sql.Date, fecha_publicacion_decreto_conv_5 ? new Date(fecha_publicacion_decreto_conv_5) : null)
    .input('observaciones_convenio_5', sql.NVarChar(sql.MAX), observaciones_convenio_5 || null)
    .input('nombre_razon_social', sql.NVarChar(500), nombre_razon_social || null)
    .input('composicion_societaria', sql.NVarChar(500), composicion_societaria || null)
    .input('n_orden_dgop_expropiaciones', sql.NVarChar(100), n_orden_dgop_expropiaciones || null)
    .input('fecha_valida', sql.Date, fecha_valida ? new Date(fecha_valida) : null)
    .input('observaciones_generales', sql.NVarChar(sql.MAX), observaciones_generales || null)
    .input('nombre_if_construccion', sql.NVarChar(300), nombre_if_construccion || null)
    .input('nombre_if_explotacion', sql.NVarChar(300), nombre_if_explotacion || null)
    .input('nombre_encargado_proyecto', sql.NVarChar(300), nombre_encargado_proyecto || null)
    .input('iniciales_encargado_proyecto', sql.NVarChar(50), iniciales_encargado_proyecto || null)
    .input('telefono', sql.NVarChar(50), telefono || null)
    .input('correo_electronico', sql.NVarChar(200), correo_electronico || null)
    .input('partida_presupuestaria', sql.NVarChar(100), partida_presupuestaria || null)
    .input('codigo_bip', sql.NVarChar(100), codigo_bip || null)
    .input('referencia_ifs_anteriores', sql.NVarChar(500), referencia_ifs_anteriores || null)
    .query(`
      INSERT INTO dbo.FormulariosProyectoConcesion 
        (fecha_solicitud, solicitante, correo_solicitante, area_cargo, codigo_proyecto, alias, nombre_proyecto,
         fecha_adjudicacion, decreto, fecha_decreto_adjudicacion, fecha_publicacion_decreto,
         fecha_publicacion_decreto_conv_1, observaciones_convenio_1,
         fecha_publicacion_decreto_conv_2, observaciones_convenio_2,
         fecha_publicacion_decreto_conv_3, observaciones_convenio_3,
         fecha_publicacion_decreto_conv_4, observaciones_convenio_4,
         fecha_publicacion_decreto_conv_5, observaciones_convenio_5,
         nombre_razon_social, composicion_societaria, n_orden_dgop_expropiaciones, fecha_valida,
         observaciones_generales, nombre_if_construccion, nombre_if_explotacion,
         nombre_encargado_proyecto, iniciales_encargado_proyecto, telefono, correo_electronico,
         partida_presupuestaria, codigo_bip, referencia_ifs_anteriores)
      VALUES 
        (@fecha_solicitud, @solicitante, @correo_solicitante, @area_cargo, @codigo_proyecto, @alias, @nombre_proyecto,
         @fecha_adjudicacion, @decreto, @fecha_decreto_adjudicacion, @fecha_publicacion_decreto,
         @fecha_publicacion_decreto_conv_1, @observaciones_convenio_1,
         @fecha_publicacion_decreto_conv_2, @observaciones_convenio_2,
         @fecha_publicacion_decreto_conv_3, @observaciones_convenio_3,
         @fecha_publicacion_decreto_conv_4, @observaciones_convenio_4,
         @fecha_publicacion_decreto_conv_5, @observaciones_convenio_5,
         @nombre_razon_social, @composicion_societaria, @n_orden_dgop_expropiaciones, @fecha_valida,
         @observaciones_generales, @nombre_if_construccion, @nombre_if_explotacion,
         @nombre_encargado_proyecto, @iniciales_encargado_proyecto, @telefono, @correo_electronico,
         @partida_presupuestaria, @codigo_bip, @referencia_ifs_anteriores);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// Formulario de Estudio Lotes Stand By
async function insertFormularioEstudioLotesStandBy(pool: any, campos: Record<string, any>) {
  const {
    id_lote,
    codigo_nivel_1,
    codigo_nivel_2,
    lote,
    etapa_lote,
    rol_sii,
    comuna,
    fecha_ingreso_plano_definitivo,
    superficie_terreno,
    superficie_edificada,
    resolucion_nombramiento_peritos,
    fecha_resolucion,
    resolucion_modificatoris,
    fecha_resolucion_modificatoria,
    decreto_vc,
    fecha_decreto_vc,
    fecha_publicacion_decreto_vc,
    fecha_guia_remision_vc,
    td5,
    fecha_td5,
    codigo_comision,
    decreto_vj,
    fecha_decreto_vj,
    fecha_publicacion_vj,
    fecha_consignacion,
    juzgado,
    rol,
    vencimiento_20_dias,
    fecha_compromiso_pago,
    fecha_compromiso_entrega,
    ano_fisco,
    observacion_lote,
    observacion_tasacion,
    observacion_convenio,
    observacion_legal,
    observacion_sb,
    nombre_solicitante,
    fecha_inicio_stand_by,
    adjunto
  } = campos;

  // Crear tabla si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = 'FormulariosEstudioLotesStandBy' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.FormulariosEstudioLotesStandBy (
        id INT IDENTITY(1,1) PRIMARY KEY,
        id_lote NVARCHAR(100),
        codigo_nivel_1 NVARCHAR(100),
        codigo_nivel_2 NVARCHAR(100),
        lote NVARCHAR(50),
        etapa_lote NVARCHAR(50),
        rol_sii NVARCHAR(100),
        comuna NVARCHAR(200),
        fecha_ingreso_plano_definitivo DATE,
        superficie_terreno DECIMAL(18,2),
        superficie_edificada DECIMAL(18,2),
        resolucion_nombramiento_peritos NVARCHAR(100),
        fecha_resolucion DATE,
        resolucion_modificatoris NVARCHAR(100),
        fecha_resolucion_modificatoria DATE,
        decreto_vc NVARCHAR(200),
        fecha_decreto_vc DATE,
        fecha_publicacion_decreto_vc DATE,
        fecha_guia_remision_vc DATE,
        td5 NVARCHAR(100),
        fecha_td5 DATE,
        codigo_comision NVARCHAR(100),
        decreto_vj NVARCHAR(200),
        fecha_decreto_vj DATE,
        fecha_publicacion_vj DATE,
        fecha_consignacion DATE,
        juzgado NVARCHAR(200),
        rol NVARCHAR(100),
        vencimiento_20_dias DATE,
        fecha_compromiso_pago DATE,
        fecha_compromiso_entrega DATE,
        ano_fisco NVARCHAR(50),
        observacion_lote NVARCHAR(MAX),
        observacion_tasacion NVARCHAR(MAX),
        observacion_convenio NVARCHAR(MAX),
        observacion_legal NVARCHAR(MAX),
        observacion_sb NVARCHAR(MAX),
        nombre_solicitante NVARCHAR(300),
        fecha_inicio_stand_by DATE,
        adjunto NVARCHAR(MAX),
        fecha_creacion DATETIME2 NOT NULL CONSTRAINT DF_FormulariosEstudioLotesStandBy_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  const result = await pool
    .request()
    .input('id_lote', sql.NVarChar(100), id_lote || null)
    .input('codigo_nivel_1', sql.NVarChar(100), codigo_nivel_1 || null)
    .input('codigo_nivel_2', sql.NVarChar(100), codigo_nivel_2 || null)
    .input('lote', sql.NVarChar(50), lote || null)
    .input('etapa_lote', sql.NVarChar(50), etapa_lote || null)
    .input('rol_sii', sql.NVarChar(100), rol_sii || null)
    .input('comuna', sql.NVarChar(200), comuna || null)
    .input('fecha_ingreso_plano_definitivo', sql.Date, fecha_ingreso_plano_definitivo ? new Date(fecha_ingreso_plano_definitivo) : null)
    .input('superficie_terreno', sql.Decimal(18,2), superficie_terreno ? parseFloat(superficie_terreno.toString().replace(/,/g, '')) : null)
    .input('superficie_edificada', sql.Decimal(18,2), superficie_edificada ? parseFloat(superficie_edificada.toString().replace(/,/g, '')) : null)
    .input('resolucion_nombramiento_peritos', sql.NVarChar(100), resolucion_nombramiento_peritos || null)
    .input('fecha_resolucion', sql.Date, fecha_resolucion ? new Date(fecha_resolucion) : null)
    .input('resolucion_modificatoris', sql.NVarChar(100), resolucion_modificatoris || null)
    .input('fecha_resolucion_modificatoria', sql.Date, fecha_resolucion_modificatoria ? new Date(fecha_resolucion_modificatoria) : null)
    .input('decreto_vc', sql.NVarChar(200), decreto_vc || null)
    .input('fecha_decreto_vc', sql.Date, fecha_decreto_vc ? new Date(fecha_decreto_vc) : null)
    .input('fecha_publicacion_decreto_vc', sql.Date, fecha_publicacion_decreto_vc ? new Date(fecha_publicacion_decreto_vc) : null)
    .input('fecha_guia_remision_vc', sql.Date, fecha_guia_remision_vc ? new Date(fecha_guia_remision_vc) : null)
    .input('td5', sql.NVarChar(100), td5 || null)
    .input('fecha_td5', sql.Date, fecha_td5 ? new Date(fecha_td5) : null)
    .input('codigo_comision', sql.NVarChar(100), codigo_comision || null)
    .input('decreto_vj', sql.NVarChar(200), decreto_vj || null)
    .input('fecha_decreto_vj', sql.Date, fecha_decreto_vj ? new Date(fecha_decreto_vj) : null)
    .input('fecha_publicacion_vj', sql.Date, fecha_publicacion_vj ? new Date(fecha_publicacion_vj) : null)
    .input('fecha_consignacion', sql.Date, fecha_consignacion ? new Date(fecha_consignacion) : null)
    .input('juzgado', sql.NVarChar(200), juzgado || null)
    .input('rol', sql.NVarChar(100), rol || null)
    .input('vencimiento_20_dias', sql.Date, vencimiento_20_dias ? new Date(vencimiento_20_dias) : null)
    .input('fecha_compromiso_pago', sql.Date, fecha_compromiso_pago ? new Date(fecha_compromiso_pago) : null)
    .input('fecha_compromiso_entrega', sql.Date, fecha_compromiso_entrega ? new Date(fecha_compromiso_entrega) : null)
    .input('ano_fisco', sql.NVarChar(50), ano_fisco || null)
    .input('observacion_lote', sql.NVarChar(sql.MAX), observacion_lote || null)
    .input('observacion_tasacion', sql.NVarChar(sql.MAX), observacion_tasacion || null)
    .input('observacion_convenio', sql.NVarChar(sql.MAX), observacion_convenio || null)
    .input('observacion_legal', sql.NVarChar(sql.MAX), observacion_legal || null)
    .input('observacion_sb', sql.NVarChar(sql.MAX), observacion_sb || null)
    .input('nombre_solicitante', sql.NVarChar(300), nombre_solicitante || null)
    .input('fecha_inicio_stand_by', sql.Date, fecha_inicio_stand_by ? new Date(fecha_inicio_stand_by) : null)
    .input('adjunto', sql.NVarChar(sql.MAX), adjunto || null)
    .query(`
      INSERT INTO dbo.FormulariosEstudioLotesStandBy 
        (id_lote, codigo_nivel_1, codigo_nivel_2, lote, etapa_lote, rol_sii, comuna,
         fecha_ingreso_plano_definitivo, superficie_terreno, superficie_edificada,
         resolucion_nombramiento_peritos, fecha_resolucion, resolucion_modificatoris, fecha_resolucion_modificatoria,
         decreto_vc, fecha_decreto_vc, fecha_publicacion_decreto_vc, fecha_guia_remision_vc, td5, fecha_td5, codigo_comision,
         decreto_vj, fecha_decreto_vj, fecha_publicacion_vj, fecha_consignacion,
         juzgado, rol, vencimiento_20_dias, fecha_compromiso_pago, fecha_compromiso_entrega, ano_fisco,
         observacion_lote, observacion_tasacion, observacion_convenio, observacion_legal, observacion_sb,
         nombre_solicitante, fecha_inicio_stand_by, adjunto)
      VALUES 
        (@id_lote, @codigo_nivel_1, @codigo_nivel_2, @lote, @etapa_lote, @rol_sii, @comuna,
         @fecha_ingreso_plano_definitivo, @superficie_terreno, @superficie_edificada,
         @resolucion_nombramiento_peritos, @fecha_resolucion, @resolucion_modificatoris, @fecha_resolucion_modificatoria,
         @decreto_vc, @fecha_decreto_vc, @fecha_publicacion_decreto_vc, @fecha_guia_remision_vc, @td5, @fecha_td5, @codigo_comision,
         @decreto_vj, @fecha_decreto_vj, @fecha_publicacion_vj, @fecha_consignacion,
         @juzgado, @rol, @vencimiento_20_dias, @fecha_compromiso_pago, @fecha_compromiso_entrega, @ano_fisco,
         @observacion_lote, @observacion_tasacion, @observacion_convenio, @observacion_legal, @observacion_sb,
         @nombre_solicitante, @fecha_inicio_stand_by, @adjunto);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// Formulario Genérico (para cualquier otro tipo)
async function insertFormularioGenerico(pool: any, nombreFormulario: string, campos: Record<string, any>) {
  const tableName = `Formularios_${nombreFormulario.replace(/[^a-zA-Z0-9]/g, '_')}`;

  // Crear tabla genérica si no existe
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1 FROM sys.tables t
      JOIN sys.schemas s ON t.schema_id = s.schema_id
      WHERE t.name = '${tableName}' AND s.name = 'dbo'
    )
    BEGIN
      CREATE TABLE dbo.${tableName} (
        id INT IDENTITY(1,1) PRIMARY KEY,
        datos NVARCHAR(MAX) NOT NULL,
        fecha_creacion DATETIME2 NOT NULL CONSTRAINT DF_${tableName}_fecha DEFAULT SYSUTCDATETIME()
      );
    END
  `);

  // Guardar todos los campos como JSON
  const datosJson = JSON.stringify(campos);

  const result = await pool
    .request()
    .input('datos', sql.NVarChar(sql.MAX), datosJson)
    .query(`
      INSERT INTO dbo.${tableName} (datos)
      VALUES (@datos);
      SELECT SCOPE_IDENTITY() AS id;
    `);

  return { id: result.recordset[0].id, data: campos };
}

// ==================== FUNCIONES DE CONSULTA ====================

async function getFormularioContacto(pool: any, id: number) {
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM dbo.FormulariosContacto WHERE id = @id');
  
  return result.recordset[0] || null;
}

async function getFormularioRegistro(pool: any, id: number) {
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM dbo.FormulariosRegistro WHERE id = @id');
  
  return result.recordset[0] || null;
}

async function getFormularioSolicitud(pool: any, id: number) {
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM dbo.FormulariosSolicitud WHERE id = @id');
  
  return result.recordset[0] || null;
}

async function getFormularioEncuesta(pool: any, id: number) {
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM dbo.FormulariosEncuesta WHERE id = @id');
  
  const record = result.recordset[0];
  if (record && record.respuestas) {
    try {
      record.respuestas = JSON.parse(record.respuestas);
    } catch (e) {
      // Si no se puede parsear, dejar como string
    }
  }
  return record || null;
}

async function getFormularioPlanoNuevo(pool: any, id: number) {
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM dbo.FormulariosPlanoNuevo WHERE id = @id');
  
  return result.recordset[0] || null;
}

async function getFormularioPublicaciones(pool: any, id: number) {
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM dbo.FormulariosPublicaciones WHERE id = @id');
  
  return result.recordset[0] || null;
}

async function getFormularioSolicitudCreacionBBDD(pool: any, id: number) {
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM dbo.FormulariosProyectoConcesion WHERE id = @id');
  
  return result.recordset[0] || null;
}

async function getFormularioEstudioLotesStandBy(pool: any, id: number) {
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM dbo.FormulariosEstudioLotesStandBy WHERE id = @id');
  
  return result.recordset[0] || null;
}

async function getFormularioGenerico(pool: any, nombreFormulario: string, id: number) {
  const tableName = `Formularios_${nombreFormulario.replace(/[^a-zA-Z0-9]/g, '_')}`;
  
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(`SELECT * FROM dbo.${tableName} WHERE id = @id`);
  
  const record = result.recordset[0];
  if (record && record.datos) {
    try {
      record.datos = JSON.parse(record.datos);
    } catch (e) {
      // Si no se puede parsear, dejar como string
    }
  }
  return record || null;
}

// ==================== FUNCIONES DE LISTADO ====================

async function listFormulariosContacto(pool: any, limit: number, offset: number) {
  const countResult = await pool.request().query('SELECT COUNT(*) as total FROM dbo.FormulariosContacto');
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.FormulariosContacto 
      ORDER BY fecha_creacion DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  return { data: result.recordset, total };
}

async function listFormulariosRegistro(pool: any, limit: number, offset: number) {
  const countResult = await pool.request().query('SELECT COUNT(*) as total FROM dbo.FormulariosRegistro');
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.FormulariosRegistro 
      ORDER BY fecha_registro DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  return { data: result.recordset, total };
}

async function listFormulariosSolicitud(pool: any, limit: number, offset: number) {
  const countResult = await pool.request().query('SELECT COUNT(*) as total FROM dbo.FormulariosSolicitud');
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.FormulariosSolicitud 
      ORDER BY fecha_solicitud DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  return { data: result.recordset, total };
}

async function listFormulariosEncuesta(pool: any, limit: number, offset: number) {
  const countResult = await pool.request().query('SELECT COUNT(*) as total FROM dbo.FormulariosEncuesta');
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.FormulariosEncuesta 
      ORDER BY fecha_respuesta DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  // Parsear respuestas JSON
  result.recordset.forEach((record: any) => {
    if (record.respuestas) {
      try {
        record.respuestas = JSON.parse(record.respuestas);
      } catch (e) {
        // Si no se puede parsear, dejar como string
      }
    }
  });

  return { data: result.recordset, total };
}

async function listFormulariosPlanoNuevo(pool: any, limit: number, offset: number) {
  const countResult = await pool.request().query('SELECT COUNT(*) as total FROM dbo.FormulariosPlanoNuevo');
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.FormulariosPlanoNuevo 
      ORDER BY fecha_creacion DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  return { data: result.recordset, total };
}

async function listFormulariosPublicaciones(pool: any, limit: number, offset: number) {
  const countResult = await pool.request().query('SELECT COUNT(*) as total FROM dbo.FormulariosPublicaciones');
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.FormulariosPublicaciones 
      ORDER BY fecha_creacion DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  return { data: result.recordset, total };
}

async function listFormulariosSolicitudCreacionBBDD(pool: any, limit: number, offset: number) {
  const countResult = await pool.request().query('SELECT COUNT(*) as total FROM dbo.FormulariosProyectoConcesion');
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.FormulariosProyectoConcesion 
      ORDER BY fecha_creacion DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  return { data: result.recordset, total };
}

async function listFormulariosEstudioLotesStandBy(pool: any, limit: number, offset: number) {
  const countResult = await pool.request().query('SELECT COUNT(*) as total FROM dbo.FormulariosEstudioLotesStandBy');
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.FormulariosEstudioLotesStandBy 
      ORDER BY fecha_creacion DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  return { data: result.recordset, total };
}

async function listFormulariosGenerico(pool: any, nombreFormulario: string, limit: number, offset: number) {
  const tableName = `Formularios_${nombreFormulario.replace(/[^a-zA-Z0-9]/g, '_')}`;
  
  const countResult = await pool.request().query(`SELECT COUNT(*) as total FROM dbo.${tableName}`);
  const total = countResult.recordset[0].total;

  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(`
      SELECT * FROM dbo.${tableName} 
      ORDER BY fecha_creacion DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);
  
  // Parsear datos JSON
  result.recordset.forEach((record: any) => {
    if (record.datos) {
      try {
        record.datos = JSON.parse(record.datos);
      } catch (e) {
        // Si no se puede parsear, dejar como string
      }
    }
  });

  return { data: result.recordset, total };
}

