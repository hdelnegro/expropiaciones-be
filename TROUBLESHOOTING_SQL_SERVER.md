# Solución de Problemas - SQL Server Connection

## Errores Comunes

### Error 1: Timeout de Conexión
```
"ok": false,
"error": "Failed to connect to localhost\SQLEXPRESS in 30000ms"
```

**Causa:** SQL Server Browser no está corriendo (necesario para instancias nombradas como `\SQLEXPRESS`)

**Solución:** Usar la instancia predeterminada o iniciar SQL Server Browser (requiere permisos de administrador)

### Error 2: Pool Configuration
```
Error: Tarn: unsupported option opt.evictionRunIntervalMillis
```

**Causa:** Opción no soportada en la configuración del pool de conexiones

**Solución:** ✅ Ya corregido en `src/lib/mssql.ts`

## Problema Identificado

SQL Server no está corriendo, SQL Server Browser está detenido, o la configuración no es correcta.

## Soluciones

### Opción 1: Verificar SQL Server Express

**Paso 1: Verificar si SQL Server está instalado**
```powershell
Get-Service -Name "*SQL*"
```

**Paso 2: Si SQL Server Express está instalado, iniciarlo**
```powershell
Start-Service MSSQL`$SQLEXPRESS
```

**Paso 3: Verificar que esté corriendo**
```powershell
Get-Service -Name "*SQL*" | Where-Object {$_.Status -eq "Running"}
```

### Opción 2: Configurar Autenticación de Windows

Si estás usando autenticación de Windows, tu `.env` debería tener:
```env
MSSQL_SERVER=localhost\SQLEXPRESS
MSSQL_USER=DESKTOP-8800D64\corel
MSSQL_PASSWORD=  # Dejar vacío para autenticación Windows
```

### Opción 3: Habilitar TCP/IP en SQL Server

**Paso 1: Abrir SQL Server Configuration Manager**

**Paso 2: Ir a SQL Server Network Configuration > Protocols for SQLEXPRESS**

**Paso 3: Habilitar TCP/IP**

**Paso 4: Clic derecho en TCP/IP > Properties > IP Addresses**

**Paso 5: En "IPAll" establecer:**
- TCP Dynamic Ports: (dejar vacío o usar 1433)
- TCP Port: 1433

**Paso 6: Reiniciar el servicio SQL Server**

### Opción 4: Usar Docker (Más fácil para Desarrollo)

Si no tienes SQL Server instalado, usa Docker:

```powershell
docker run --name sqlserver-formulario `
  -e "ACCEPT_EULA=Y" `
  -e "SA_PASSWORD=TuContraseña123!" `
  -p 1433:1433 `
  -d mcr.microsoft.com/mssql/server:2022-latest
```

Luego actualiza tu `.env`:
```env
MSSQL_SERVER=localhost
MSSQL_USER=sa
MSSQL_PASSWORD=TuContraseña123!
MSSQL_DATABASE=master
MSSQL_PORT=1433
MSSQL_ENCRYPT=false
MSSQL_TRUST_SERVER_CERT=true
```

### Opción 5: Iniciar SQL Server Browser (Para usar \SQLEXPRESS)

Si tienes instancias nombradas como `\SQLEXPRESS` y quieres usarlas, necesitas SQL Server Browser:

**Requiere permisos de administrador:**
```powershell
# Ejecutar PowerShell como Administrador
Start-Service SQLBrowser
Set-Service SQLBrowser -StartupType Automatic
```

**Importante:** Si usas `\SQLEXPRESS` con SQL Server Browser, **NO especifiques el puerto** en el `.env`:
```env
MSSQL_SERVER=localhost\SQLEXPRESS
MSSQL_PORT=  # Dejar vacío o comentar esta línea
```

### Opción 6: Verificar el Nombre de la Instancia

SQL Server puede tener múltiples instancias. Verifica cuáles tienes:

```powershell
# Ver todas las instancias de SQL Server
Get-Service -Name "*SQL*" | Where-Object {$_.Status -eq "Running"}

# Ver instancias registradas
Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\Instance Names\SQL' | Select-Object *
```

Si ves `MSSQLSERVER` corriendo, esa es la instancia predeterminada y puedes conectarte con:
```env
MSSQL_SERVER=localhost
MSSQL_PORT=1433
```

## Configuración Recomendada para Desarrollo Local

### ✅ Opción Recomendada: Instancia Predeterminada (MSSQLSERVER)

**Para autenticación SQL Server (usuario SA):**
```env
MSSQL_SERVER=localhost
MSSQL_USER=sa
MSSQL_PASSWORD=tu_contraseña_sa
MSSQL_DATABASE=Base15_VCSQL
MSSQL_PORT=1433
MSSQL_ENCRYPT=false
MSSQL_TRUST_SERVER_CERT=true
```

### Alternativa: Instancia Nombrada (\SQLEXPRESS)

**Requiere SQL Server Browser corriendo**

**Para autenticación de Windows:**
```env
MSSQL_SERVER=localhost\SQLEXPRESS
MSSQL_USER=DESKTOP-8800D64\corel
MSSQL_PASSWORD=
MSSQL_DATABASE=Base15_VCSQL
# NO especificar MSSQL_PORT cuando usas \SQLEXPRESS
MSSQL_ENCRYPT=false
MSSQL_TRUST_SERVER_CERT=true
```

**Para autenticación SQL Server (usuario SA):**
```env
MSSQL_SERVER=localhost\SQLEXPRESS
MSSQL_USER=sa
MSSQL_PASSWORD=tu_contraseña_sa
MSSQL_DATABASE=Base15_VCSQL
# NO especificar MSSQL_PORT cuando usas \SQLEXPRESS
MSSQL_ENCRYPT=false
MSSQL_TRUST_SERVER_CERT=true
```

## Comandos Útiles para Diagnosticar

**Ver todos los servicios SQL:**
```powershell
Get-Service | Where-Object {$_.DisplayName -like "*SQL*"}
```

**Ver qué está escuchando en el puerto 1433:**
```powershell
netstat -ano | findstr :1433
```

**Verificar conectividad:**
```powershell
Test-NetConnection -ComputerName localhost -Port 1433
```

**Conectar usando sqlcmd:**
```powershell
sqlcmd -S localhost\SQLEXPRESS -E
```

## Próximos Pasos

1. Verifica si SQL Server está instalado y corriendo
2. Si está instalado, inicia el servicio
3. Verifica que el puerto 1433 esté abierto
4. Prueba la conexión con `sqlcmd`
5. Actualiza tu `.env` con la configuración correcta
6. Reinicia tu aplicación backend

## Si Nada Funciona

Considera usar Docker con SQL Server (Opción 4) como la solución más rápida y confiable para desarrollo local.

