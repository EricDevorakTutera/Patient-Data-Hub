#!/bin/bash
TUNNEL_HOSTNAME="${CLOUDFLARE_TUNNEL_HOSTNAME}"
LOCAL_PORT="${CLOUDFLARE_TUNNEL_LOCAL_PORT:-11433}"

if [ -z "$TUNNEL_HOSTNAME" ]; then
  echo "CLOUDFLARE_TUNNEL_HOSTNAME is not set. Skipping tunnel."
  exit 0
fi

echo "Starting Cloudflare Tunnel proxy: $TUNNEL_HOSTNAME → localhost:$LOCAL_PORT"
export TUNNEL_ORIGIN_CERT=
export NO_AUTOUPDATE=true
exec ./cloudflared access tcp --hostname "$TUNNEL_HOSTNAME" --url "localhost:$LOCAL_PORT" --loglevel debug
