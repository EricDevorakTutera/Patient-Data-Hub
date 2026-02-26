import sql from 'mssql';

const tunnelHostname = process.env.CLOUDFLARE_TUNNEL_HOSTNAME;
const useTunnel = !!tunnelHostname;
const tunnelLocalPort = parseInt(process.env.CLOUDFLARE_TUNNEL_LOCAL_PORT || '11433', 10);

const isConfigured = !!(
  process.env.AZURE_SQL2_DATABASE &&
  process.env.AZURE_SQL2_USER &&
  process.env.AZURE_SQL2_PASSWORD &&
  (process.env.AZURE_SQL2_SERVER || useTunnel)
);

if (!isConfigured) {
  console.warn('Azure SQL2 connection not configured. Set AZURE_SQL2_SERVER, AZURE_SQL2_DATABASE, AZURE_SQL2_USER, and AZURE_SQL2_PASSWORD to enable.');
}

const rawServer = process.env.AZURE_SQL2_SERVER || '';
const serverHost = useTunnel ? 'localhost' : rawServer.replace(/^[a-zA-Z]+:\/\//, '');
const serverPort = useTunnel ? tunnelLocalPort : parseInt(process.env.AZURE_SQL2_PORT || '1433', 10);

const azureConfig2: sql.config = {
  server: serverHost,
  database: process.env.AZURE_SQL2_DATABASE || '',
  user: process.env.AZURE_SQL2_USER || '',
  password: process.env.AZURE_SQL2_PASSWORD || '',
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

let azurePool2: sql.ConnectionPool | null = null;

export function isAzureSql2Configured(): boolean {
  return isConfigured;
}

export async function getAzureSql2Pool(): Promise<sql.ConnectionPool> {
  if (!azurePool2) {
    azurePool2 = await sql.connect(azureConfig2);
  }
  return azurePool2;
}

export async function testAzure2Connection(): Promise<{ connected: boolean; message: string; mode?: string; debug?: any }> {
  if (!isConfigured) {
    return { connected: false, message: 'Azure SQL2 credentials not configured. Add AZURE_SQL2_SERVER, AZURE_SQL2_DATABASE, AZURE_SQL2_USER, and AZURE_SQL2_PASSWORD in Secrets.' };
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
    const pool = await getAzureSql2Pool();
    await pool.request().query('SELECT 1 AS test');
    return { connected: true, message: `Connected via ${mode} to ${target} / ${process.env.AZURE_SQL2_DATABASE}`, mode };
  } catch (err: any) {
    azurePool2 = null;
    return { connected: false, message: `Connection failed (${mode}): ${err.message}`, mode, debug: { target, code: err.code, originalError: err.originalError?.message } };
  }
}

export async function queryAzureSql2<T = any>(queryText: string, params?: Record<string, any>): Promise<T[]> {
  const pool = await getAzureSql2Pool();
  const request = pool.request();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      request.input(key, value);
    });
  }

  const result = await request.query(queryText);
  return result.recordset;
}

export async function getAzure2Tables(): Promise<string[]> {
  const pool = await getAzureSql2Pool();
  const result = await pool.request().query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME"
  );
  return result.recordset.map((r: any) => r.TABLE_NAME);
}
