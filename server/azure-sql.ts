import sql from 'mssql';

const useTunnel = !!process.env.CLOUDFLARE_TUNNEL_HOSTNAME;

const isConfigured = !!(
  process.env.AZURE_SQL_DATABASE &&
  process.env.AZURE_SQL_USER &&
  process.env.AZURE_SQL_PASSWORD &&
  (process.env.AZURE_SQL_SERVER || useTunnel)
);

if (!isConfigured) {
  console.warn('Azure SQL connection not configured. Set AZURE_SQL_SERVER, AZURE_SQL_DATABASE, AZURE_SQL_USER, and AZURE_SQL_PASSWORD to enable.');
}

const tunnelLocalPort = parseInt(process.env.CLOUDFLARE_TUNNEL_LOCAL_PORT || '11433', 10);

const azureConfig: sql.config = {
  server: useTunnel ? '127.0.0.1' : (process.env.AZURE_SQL_SERVER || ''),
  database: process.env.AZURE_SQL_DATABASE || '',
  user: process.env.AZURE_SQL_USER || '',
  password: process.env.AZURE_SQL_PASSWORD || '',
  port: useTunnel ? tunnelLocalPort : parseInt(process.env.AZURE_SQL_PORT || '1433', 10),
  options: {
    encrypt: useTunnel ? false : true,
    trustServerCertificate: true,
  },
  connectionTimeout: 10000,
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

export async function testAzureConnection(): Promise<{ connected: boolean; message: string; mode?: string }> {
  if (!isConfigured) {
    return { connected: false, message: 'Azure SQL credentials not configured. Add AZURE_SQL_SERVER, AZURE_SQL_DATABASE, AZURE_SQL_USER, and AZURE_SQL_PASSWORD in Secrets.' };
  }
  const mode = useTunnel ? 'Cloudflare Tunnel' : 'Direct';
  if (useTunnel) {
    const net = await import('net');
    const portOpen = await new Promise<boolean>((resolve) => {
      const sock = net.createConnection({ host: '127.0.0.1', port: tunnelLocalPort }, () => { sock.destroy(); resolve(true); });
      sock.setTimeout(3000);
      sock.on('error', () => resolve(false));
      sock.on('timeout', () => { sock.destroy(); resolve(false); });
    });
    if (!portOpen) {
      return { connected: false, message: `Cloudflare Tunnel proxy not running on localhost:${tunnelLocalPort}. Start the Cloudflare Tunnel workflow.`, mode };
    }
  }
  try {
    const pool = await getAzureSqlPool();
    await pool.request().query('SELECT 1 AS test');
    const target = useTunnel
      ? `localhost:${tunnelLocalPort} → ${process.env.CLOUDFLARE_TUNNEL_HOSTNAME}`
      : process.env.AZURE_SQL_SERVER;
    return { connected: true, message: `Connected via ${mode} to ${target} / ${process.env.AZURE_SQL_DATABASE}`, mode };
  } catch (err: any) {
    azurePool = null;
    return { connected: false, message: `Connection failed (${mode}): ${err.message}`, mode };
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
