import sql from 'mssql';

const isConfigured = !!(
  process.env.AZURE_SQL_SERVER &&
  process.env.AZURE_SQL_DATABASE &&
  process.env.AZURE_SQL_USER &&
  process.env.AZURE_SQL_PASSWORD
);

if (!isConfigured) {
  console.warn('Azure SQL connection not configured. Set AZURE_SQL_SERVER, AZURE_SQL_DATABASE, AZURE_SQL_USER, and AZURE_SQL_PASSWORD to enable.');
}

const azureConfig: sql.config = {
  server: process.env.AZURE_SQL_SERVER || '',
  database: process.env.AZURE_SQL_DATABASE || '',
  user: process.env.AZURE_SQL_USER || '',
  password: process.env.AZURE_SQL_PASSWORD || '',
  port: parseInt(process.env.AZURE_SQL_PORT || '1433', 10),
  options: {
    encrypt: true,
    trustServerCertificate: true,
  },
  connectionTimeout: 15000,
  requestTimeout: 30000,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let azurePool: sql.ConnectionPool | null = null;

export function isAzureSqlConfigured(): boolean {
  return isConfigured;
}

export async function getAzureSqlPool(): Promise<sql.ConnectionPool> {
  if (!azurePool) {
    azurePool = await sql.connect(azureConfig);
  }
  return azurePool;
}

export async function testAzureConnection(): Promise<{ connected: boolean; message: string }> {
  if (!isConfigured) {
    return { connected: false, message: 'Azure SQL credentials not configured. Add AZURE_SQL_SERVER, AZURE_SQL_DATABASE, AZURE_SQL_USER, and AZURE_SQL_PASSWORD in Secrets.' };
  }
  try {
    const pool = await getAzureSqlPool();
    await pool.request().query('SELECT 1 AS test');
    return { connected: true, message: `Connected to ${process.env.AZURE_SQL_SERVER} / ${process.env.AZURE_SQL_DATABASE}` };
  } catch (err: any) {
    azurePool = null;
    return { connected: false, message: `Connection failed: ${err.message}` };
  }
}

export async function queryAzureSql<T = any>(queryText: string, params?: Record<string, any>): Promise<T[]> {
  const pool = await getAzureSqlPool();
  const request = pool.request();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      request.input(key, value);
    });
  }

  const result = await request.query(queryText);
  return result.recordset;
}

export async function getAzureTables(): Promise<string[]> {
  const pool = await getAzureSqlPool();
  const result = await pool.request().query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME"
  );
  return result.recordset.map((r: any) => r.TABLE_NAME);
}

export { sql };
