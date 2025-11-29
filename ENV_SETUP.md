# Configuración de Variables de Entorno

## Archivo .env requerido

Crea un archivo `.env` en la raíz del proyecto `formulario-backend/` con las siguientes variables:

```env
# PostgreSQL Configuration
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/formulario?schema=public"

# SQL Server Configuration
MSSQL_USER="sa"
MSSQL_PASSWORD="tu_contraseña_sql_server"
MSSQL_SERVER="localhost"
MSSQL_DATABASE="nombre_base_datos"
MSSQL_PORT="1433"
MSSQL_ENCRYPT="false"
MSSQL_TRUST_SERVER_CERT="true"

# JWT Secret
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

## Setup para Desarrollo Local

### 1. PostgreSQL

**Opción A: Docker**
```bash
docker run --name postgres-formulario \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=formulario \
  -p 5432:5432 \
  -d postgres:15-alpine
```

**Opción B: Instalación Local**
- Instala PostgreSQL en tu máquina
- Crea una base de datos: `formulario`
- Ajusta las credenciales en el `DATABASE_URL`

### 2. SQL Server

**Opción A: Docker**
```bash
docker run --name sqlserver-formulario \
  -e "ACCEPT_EULA=Y" \
  -e "SA_PASSWORD=TuContraseña123!" \
  -p 1433:1433 \
  -d mcr.microsoft.com/mssql/server:2022-latest
```

**Opcional: Docker Compose**
Crea un archivo `docker-compose.yml` en `formulario-backend/`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: postgres-formulario
    environment:
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: formulario
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  sqlserver:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: sqlserver-formulario
    environment:
      ACCEPT_EULA: "Y"
      SA_PASSWORD: "TuContraseña123!"
    ports:
      - "1433:1433"
    volumes:
      - sqlserver_data:/var/opt/mssql

volumes:
  postgres_data:
  sqlserver_data:
```

Luego ejecuta:
```bash
docker-compose up -d
```

### 3. Ejecutar el proyecto

```bash
cd formulario-backend
npm install
npm run dev
```

El servidor estará corriendo en `http://localhost:3000`

## Verificación

Una vez configurado, puedes verificar la conexión:
- Documentación API: http://localhost:3000/docs
- Health check: http://localhost:3000/health


