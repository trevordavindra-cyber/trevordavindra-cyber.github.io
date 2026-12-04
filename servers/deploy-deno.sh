#!/bin/bash
# ILLUMINATI fleet: deploy gateway servers on Deno Deploy free tier.
# Needs DENO_DEPLOY_TOKEN in the environment and npx deno deployctl.
# Usage: DENO_DEPLOY_TOKEN=... ./deploy-deno.sh illumi-server-1 illumi-server-2 ...
set -u
TOK="${DENO_DEPLOY_TOKEN:?set DENO_DEPLOY_TOKEN}"
DIR="$(cd "$(dirname "$0")" && pwd)"
for NAME in "$@"; do
  (cd "$DIR" && DENO_DEPLOY_TOKEN="$TOK" npx -y deployctl deploy --project="$NAME" --entrypoint=illumi-deno.ts --no-prompt --quiet 2>&1 | tail -2)
done
