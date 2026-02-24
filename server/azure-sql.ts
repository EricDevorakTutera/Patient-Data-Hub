import sql from 'mssql';

if (!process.env.AZURE_SQL_SERVER || 
    !process.env.AZURE_SQL_DATABASE || 
    !process.env.AZURE_SQL_USER || 
    !process.env.AZURE_SQL_PASSWORD) {
  console.warn('Azure SQL connection not configured. Set AZURE_SQL_SERVER, AZURE_SQL_DATABASE, AZURE_SQL_USER, and AZURE_SQL_PASSWORD to enable.');
}

const azureConfig: sql.config = {
  server: process.env.AZURE_SQL_SERVER || '',
  database: process.env.AZURE_SQL_DATABASE || '',
  user: process.env.AZURE_SQL_USER || '',
  password: process.env.AZURE_SQL_PASSWORD || '',
  options: {
    encrypt: true,
    trustServerCertificate: false,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let azurePool: sql.ConnectionPool | null = null;

export async function getAzureSqlPool(): Promise<sql.ConnectionPool> {
  if (!azurePool) {
    azurePool = await sql.connect(azureConfig);
  }
  return azurePool;
}

export async function queryAzureSql<T = any>(query: string, params?: Record<string, any>): Promise<T[]> {
  const pool = await getAzureSqlPool();
  const request = pool.request();
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      request.input(key, value);
    });
  }
  
  const result = await request.query(query);
  return result.recordset;
}

export { sql };
