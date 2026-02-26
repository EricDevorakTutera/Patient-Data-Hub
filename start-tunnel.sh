#!/bin/bash
TUNNEL_HOSTNAME="${CLOUDFLARE_TUNNEL_HOSTNAME}"

if [ -z "$TUNNEL_HOSTNAME" ]; then
  echo "CLOUDFLARE_TUNNEL_HOSTNAME is not set. Skipping tunnel."
  exit 0
fi

echo "Starting TCP-over-WebSocket proxy for $TUNNEL_HOSTNAME"
exec node tunnel-proxy.mjs
