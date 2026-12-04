#!/bin/bash
# ILLUMINATI fleet: mass-deploy gateway workers on Cloudflare free tier.
# Reads CF_ACCOUNT_ID and CF_API_TOKEN from the environment (never stored).
# Usage: CF_ACCOUNT_ID=... CF_API_TOKEN=... ./deploy-cf.sh gate1 gate2 ...
set -u
ACC="${CF_ACCOUNT_ID:?set CF_ACCOUNT_ID}"
TOK="${CF_API_TOKEN:?set CF_API_TOKEN}"
API="https://api.cloudflare.com/client/v4"
CODE="$(cat "$(dirname "$0")/illumi-gate.js")"
for NAME in "$@"; do
  R=$(curl -s -X PUT "$API/accounts/$ACC/workers/scripts/$NAME" \
    -H "Authorization: Bearer $TOK" \
    -F 'metadata={"main_module":"illumi-gate.js","compatibility_date":"2024-09-01"};type=application/json' \
    -F "illumi-gate.js=@-;filename=illumi-gate.js;type=application/javascript+module" <<< "$CODE")
  OK=$(echo "$R" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('success'))" 2>/dev/null || echo false)
  echo "$NAME: $OK"
done
