#!/bin/bash
# ILLUMINATI fleet: mass-create gateway vals on Val Town free tier.
# Reads VT_TOKEN from the environment (never stored).
# Usage: VT_TOKEN=... ./deploy-valtown.sh illumi-server-1 illumi-server-2 ...
set -u
TOK="${VT_TOKEN:?set VT_TOKEN}"
CODE="$(cat "$(dirname "$0")/illumi-val.ts")"
for NAME in "$@"; do
  R=$(curl -s -X POST "https://api.val.town/v1/vals" \
    -H "Authorization: Bearer $TOK" -H "Content-Type: application/json" \
    -d "$(python3 -c "import json,sys; print(json.dumps({'name':sys.argv[1],'code':open(sys.argv[2]).read()}))" "$NAME" "$(dirname "$0")/illumi-val.ts")")
  echo "$NAME: $(echo "$R" | head -c 120)"
done
