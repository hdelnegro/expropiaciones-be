import sql from 'mssql';

type SqlServerConfig = {
  user?: string;
  password?: string;
  server: string;
  database?: string;
  port?: number;
  options?: {
    encrypt?: boolean;
    trustServerCertificate?: boolean;
    connectTimeout?: number;
    requestTimeout?: number;
    enableArithAbort?: boolean;
    connectionRetryCount?: number;
  };
  pool?: {
    max?: number;
    min?: number;
    idleTimeoutMillis?: number;
  };
};

let connectionPool: sql.ConnectionPool | null = null;

function getConfigFromEnv(): SqlServerConfig {
  return {
    user: process.env.MSSQL_USER,
    password: process.env.MSSQL_PASSWORD,
    server: process.env.MSSQL_SERVER || 'localhost',
    database: process.env.MSSQL_DATABASE,
    port: process.env.MSSQL_PORT ? Number(process.env.MSSQL_PORT) : 1433,
    options: {
      encrypt: process.env.MSSQL_ENCRYPT === 'true',
      trustServerCertificate: process.env.MSSQL_TRUST_SERVER_CERT === 'true' || process.env.MSSQL_TRUST_SERVER_CERT === undefined,
      connectTimeout: process.env.MSSQL_CONNECT_TIMEOUT ? Number(process.env.MSSQL_CONNECT_TIMEOUT) : 30000,
      requestTimeout: process.env.MSSQL_REQUEST_TIMEOUT ? Number(process.env.MSSQL_REQUEST_TIMEOUT) : 30000,
      enableArithAbort: true,
      connectionRetryCount: process.env.MSSQL_RETRY_COUNT ? Number(process.env.MSSQL_RETRY_COUNT) : 3,
    },
    pool: {
      max: process.env.MSSQL_POOL_MAX ? Number(process.env.MSSQL_POOL_MAX) : 10,
      min: process.env.MSSQL_POOL_MIN ? Number(process.env.MSSQL_POOL_MIN) : 0,
      idleTimeoutMillis: process.env.MSSQL_POOL_IDLE ? Number(process.env.MSSQL_POOL_IDLE) : 30000,
    },
  };
}

export async function getSqlServerPool(): Promise<sql.ConnectionPool> {
  if (connectionPool && connectionPool.connected) {
    return connectionPool;
  }

  // Cerrar pool anterior si existe pero no está conectado
  if (connectionPool) {
    try {
      await connectionPool.close();
    } catch (error) {
      console.error('Error cerrando pool anterior:', error);
    }
    connectionPool = null;
  }

  const config = getConfigFromEnv();
  console.log('Intentando conectar a SQL Server:', {
    server: config.server,
    database: config.database,
    user: config.user,
    port: config.port
  });

  try {
    connectionPool = new sql.ConnectionPool(config as sql.config);
    const pool = await connectionPool.connect();
    console.log('Conexión a SQL Server establecida exitosamente');
    return pool;
  } catch (error) {
    console.error('Error conectando a SQL Server:', error);
    connectionPool = null;
    throw error;
  }
}

export async function closeSqlServerPool(): Promise<void> {
  if (connectionPool) {
    await connectionPool.close();
    connectionPool = null;
  }
}

export { sql };


