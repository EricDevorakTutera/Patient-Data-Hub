import net from 'net';
import tls from 'tls';
import http from 'http';

const TUNNEL_HOSTNAME = process.env.CLOUDFLARE_TUNNEL_HOSTNAME;
const LOCAL_PORT = parseInt(process.env.CLOUDFLARE_TUNNEL_LOCAL_PORT || '11433', 10);

if (!TUNNEL_HOSTNAME) {
  console.log('CLOUDFLARE_TUNNEL_HOSTNAME is not set. Skipping tunnel.');
  process.exit(0);
}

console.log(`TCP-over-WebSocket proxy: ${TUNNEL_HOSTNAME} → localhost:${LOCAL_PORT}`);

const server = net.createServer((clientSocket) => {
  console.log('New connection from SQL client');

  const wsReq = http.request({
    hostname: TUNNEL_HOSTNAME,
    port: 443,
    path: '/',
    method: 'GET',
    headers: {
      'Connection': 'Upgrade',
      'Upgrade': 'websocket',
      'Sec-WebSocket-Key': Buffer.from(Math.random().toString()).toString('base64'),
      'Sec-WebSocket-Version': '13',
    },
    createConnection: () => {
      return tls.connect({
        host: TUNNEL_HOSTNAME,
        port: 443,
        rejectUnauthorized: false,
        servername: TUNNEL_HOSTNAME,
      });
    },
  });

  wsReq.on('upgrade', (res, socket) => {
    console.log('WebSocket upgrade successful, proxying TCP data');
    clientSocket.pipe(socket);
    socket.pipe(clientSocket);

    socket.on('error', (err) => {
      console.error('Remote socket error:', err.message);
      clientSocket.destroy();
    });

    clientSocket.on('error', (err) => {
      console.error('Client socket error:', err.message);
      socket.destroy();
    });

    socket.on('close', () => clientSocket.destroy());
    clientSocket.on('close', () => socket.destroy());
  });

  wsReq.on('error', (err) => {
    console.error('Connection error:', err.message);
    clientSocket.destroy();
  });

  wsReq.end();
});

server.listen(LOCAL_PORT, '127.0.0.1', () => {
  console.log(`Listening on localhost:${LOCAL_PORT}`);
});
