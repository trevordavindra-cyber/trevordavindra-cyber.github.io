#!/bin/bash
# ILLUMINATI fleet: create gateway services on Render free tier.
# Reads RENDER_API_KEY from the environment (never stored).
# Usage: RENDER_API_KEY=... ./deploy-render.sh (creates illumi-server-N web services)
set -u
TOK="${RENDER_API_KEY:?set RENDER_API_KEY}"
API="https://api.render.com/v1"
for N in $(seq 1 "${RENDER_COUNT:-5}"); do
  NAME="illumi-server-$N"
  R=$(curl -s -X POST "$API/services" -H "Authorization: Bearer $TOK" -H "Content-Type: application/json" \
    -d "{\"type\":\"web\",\"name\":\"$NAME\",\"runtime\":\"node\",\"repo\":null,\"autoDeploy\":\"no\"}")
  echo "$NAME: $(echo "$R" | head -c 120)"
done
