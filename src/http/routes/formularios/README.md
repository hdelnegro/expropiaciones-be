# Formularios - Documentación

## Formulario: Ingreso Plano Nuevo

### Endpoint de Envío
**POST** `/formularios/submit`

### Estructura del Request Body

```json
{
  "nombreFormulario": "plano_nuevo",
  "campos": {
    "fecha_solicitud": "2025-10-31",
    "solicitante": "Juan Pérez",
    "alias_proyecto": "Proyecto Alpha",
    "cod_nivel_1": "N1-001",
    "nombre_nivel_1": "Nivel 1 - Principal",
    "cod_nivel_2": "N2-005",
    "nombre_nivel_2": "Nivel 2 - Secundario",
    "obra": "Construcción Edificio A",
    "origen": "Departamento de Ingeniería",
    "id_lotes": "L001, L002, L003",
    "cantidad_total_lotes": 3,
    "fecha_ingreso_plano_nuevo": "2025-11-01",
    "estado_plano": "R",
    "vbo_administrador_bdd_lotes": "Admin BDD - María García",
    "adjunto": "https://example.com/archivo.pdf",
    "observaciones": "Este es un plano nuevo para revisión inicial"
  }
}
```

### Campos del Formulario

| Campo | Tipo | Descripción | Requerido |
|-------|------|-------------|-----------|
| `fecha_solicitud` | DATE | Fecha en que se solicita el plano | No |
| `solicitante` | STRING | Nombre de la persona que solicita | No |
| `alias_proyecto` | STRING | Alias o nombre del proyecto | No |
| `cod_nivel_1` | STRING | Código del nivel 1 | No |
| `nombre_nivel_1` | STRING | Nombre descriptivo del nivel 1 | No |
| `cod_nivel_2` | STRING | Código del nivel 2 | No |
| `nombre_nivel_2` | STRING | Nombre descriptivo del nivel 2 | No |
| `obra` | STRING | Nombre o descripción de la obra | No |
| `origen` | STRING | Origen o procedencia del plano | No |
| `id_lotes` | STRING | IDs de los lotes involucrados | No |
| `cantidad_total_lotes` | INTEGER | Cantidad total de lotes | No |
| `fecha_ingreso_plano_nuevo` | DATE | Fecha de ingreso del plano nuevo | No |
| `estado_plano` | STRING | Estado del plano (R, C, A, D) | No |
| `vbo_administrador_bdd_lotes` | STRING | Vº Bº del administrador de BDD | No |
| `adjunto` | STRING | URL o path del archivo adjunto | No |
| `observaciones` | TEXT | Observaciones adicionales | No |

### Estados del Plano

- **R**: Recibido
- **C**: Completado
- **A**: Aprobado
- **D**: Desaprobado/Rechazado

### Response Exitoso (200 OK)

```json
{
  "ok": true,
  "message": "Formulario plano_nuevo procesado exitosamente",
  "id": 1,
  "data": {
    "fecha_solicitud": "2025-10-31",
    "solicitante": "Juan Pérez",
    "alias_proyecto": "Proyecto Alpha",
    // ... todos los campos enviados
  }
}
```

### Obtener un Formulario por ID
**GET** `/formularios/plano_nuevo/{id}`

**Ejemplo:**
```
GET /formularios/plano_nuevo/1
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "id": 1,
    "fecha_solicitud": "2025-10-31T00:00:00.000Z",
    "solicitante": "Juan Pérez",
    "alias_proyecto": "Proyecto Alpha",
    // ... todos los campos
    "fecha_creacion": "2025-10-31T12:00:00.000Z"
  }
}
```

### Listar todos los Formularios
**GET** `/formularios/plano_nuevo?limit=50&offset=0`

**Query Parameters:**
- `limit`: Número máximo de registros a retornar (default: 50)
- `offset`: Número de registros a saltar (default: 0)

**Response:**
```json
{
  "ok": true,
  "data": [
    {
      "id": 1,
      "fecha_solicitud": "2025-10-31T00:00:00.000Z",
      "solicitante": "Juan Pérez",
      // ... campos completos
    },
    {
      "id": 2,
      // ... otro registro
    }
  ],
  "total": 150
}
```

## Tabla en SQL Server

El formulario crea automáticamente la siguiente tabla en SQL Server:

**Nombre de tabla:** `dbo.FormulariosPlanoNuevo`

**Estructura:**
```sql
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
  fecha_creacion DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
```

## Ejemplo de Uso con cURL

```bash
# Enviar un nuevo formulario
curl -X POST http://localhost:3000/formularios/submit \
  -H "Content-Type: application/json" \
  -d '{
    "nombreFormulario": "plano_nuevo",
    "campos": {
      "fecha_solicitud": "2025-10-31",
      "solicitante": "Juan Pérez",
      "alias_proyecto": "Proyecto Alpha",
      "cod_nivel_1": "N1-001",
      "estado_plano": "R",
      "observaciones": "Plano inicial para revisión"
    }
  }'

# Obtener un formulario específico
curl http://localhost:3000/formularios/plano_nuevo/1

# Listar formularios con paginación
curl "http://localhost:3000/formularios/plano_nuevo?limit=10&offset=0"
```

## Ejemplo de Uso con JavaScript/TypeScript

```typescript
// Enviar formulario
const response = await fetch('http://localhost:3000/formularios/submit', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    nombreFormulario: 'plano_nuevo',
    campos: {
      fecha_solicitud: '2025-10-31',
      solicitante: 'Juan Pérez',
      alias_proyecto: 'Proyecto Alpha',
      cod_nivel_1: 'N1-001',
      nombre_nivel_1: 'Nivel Principal',
      estado_plano: 'R',
      cantidad_total_lotes: 5,
      observaciones: 'Primer envío del plano'
    }
  })
});

const data = await response.json();
console.log('ID del formulario creado:', data.id);

// Obtener formulario por ID
const formulario = await fetch('http://localhost:3000/formularios/plano_nuevo/1')
  .then(res => res.json());

console.log(formulario.data);

// Listar formularios
const lista = await fetch('http://localhost:3000/formularios/plano_nuevo?limit=20&offset=0')
  .then(res => res.json());

console.log(`Total de formularios: ${lista.total}`);
console.log(`Registros en esta página: ${lista.data.length}`);
```

## Notas Importantes

1. **Creación Automática de Tabla**: La tabla se crea automáticamente en SQL Server la primera vez que se envía un formulario de este tipo.

2. **Fechas**: Las fechas deben enviarse en formato ISO 8601 (`YYYY-MM-DD`) o como objetos Date válidos.

3. **Campos Opcionales**: Todos los campos son opcionales (pueden ser `null` o no enviarse).

4. **Adjuntos**: El campo `adjunto` está preparado para almacenar URLs o rutas de archivos. Si necesitas subir archivos, deberás implementar un endpoint separado para la carga de archivos.

5. **Estados**: El campo `estado_plano` está diseñado para valores cortos (R, C, A, D). Asegúrate de usar estos códigos consistentemente.

6. **Paginación**: Los endpoints de listado soportan paginación mediante `limit` y `offset`.

7. **Swagger UI**: Todos los endpoints están documentados en Swagger UI en `/docs`.


