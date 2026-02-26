import sql from 'mssql';

const tunnelHostname = process.env.CLOUDFLARE_TUNNEL_HOSTNAME;
const useTunnel = !!tunnelHostname;
const tunnelLocalPort = parseInt(process.env.CLOUDFLARE_TUNNEL_LOCAL_PORT || '11433', 10);

const isConfigured = !!(
  process.env.AZURE_SQL_DATABASE &&
  process.env.AZURE_SQL_USER &&
  process.env.AZURE_SQL_PASSWORD &&
  (process.env.AZURE_SQL_SERVER || useTunnel)
);

if (!isConfigured) {
  console.warn('Azure SQL connection not configured. Set AZURE_SQL_SERVER, AZURE_SQL_DATABASE, AZURE_SQL_USER, and AZURE_SQL_PASSWORD to enable.');
}

const serverHost = useTunnel ? 'localhost' : (process.env.AZURE_SQL_SERVER || '');
const serverPort = useTunnel ? tunnelLocalPort : parseInt(process.env.AZURE_SQL_PORT || '1433', 10);

const azureConfig: sql.config = {
  server: serverHost,
  database: process.env.AZURE_SQL_DATABASE || '',
  user: process.env.AZURE_SQL_USER || '',
  password: process.env.AZURE_SQL_PASSWORD || '',
  port: serverPort,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    connectTimeout: 15000,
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

export async function testAzureConnection(): Promise<{ connected: boolean; message: string; mode?: string; debug?: any }> {
  if (!isConfigured) {
    return { connected: false, message: 'Azure SQL credentials not configured. Add AZURE_SQL_SERVER, AZURE_SQL_DATABASE, AZURE_SQL_USER, and AZURE_SQL_PASSWORD in Secrets.' };
  }
  const mode = useTunnel ? 'Cloudflare Tunnel' : 'Direct';
  const target = `${serverHost}:${serverPort}`;

  if (useTunnel) {
    const net = await import('net');
    const portCheck = await new Promise<{ open: boolean; error?: string }>((resolve) => {
      const sock = net.createConnection({ host: 'localhost', port: tunnelLocalPort }, () => {
        sock.destroy();
        resolve({ open: true });
      });
      sock.setTimeout(3000);
      sock.on('error', (err) => resolve({ open: false, error: err.message }));
      sock.on('timeout', () => { sock.destroy(); resolve({ open: false, error: 'timeout' }); });
    });
    if (!portCheck.open) {
      return { connected: false, message: `Cloudflare Tunnel proxy not running on localhost:${tunnelLocalPort}. Start the Cloudflare Tunnel workflow.`, mode, debug: portCheck };
    }
  }

  try {
    const pool = await getAzureSqlPool();
    await pool.request().query('SELECT 1 AS test');
    return { connected: true, message: `Connected via ${mode} to ${target} / ${process.env.AZURE_SQL_DATABASE}`, mode };
  } catch (err: any) {
    azurePool = null;
    return { connected: false, message: `Connection failed (${mode}): ${err.message}`, mode, debug: { target, code: err.code, originalError: err.originalError?.message } };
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
