#!/bin/bash
# Cria o app painel-nps no Coolify via API (chamadas de dentro do container,
# sem passar pelo Cloudflare Access). Token em ~/.coolify-muse-token.
set -euo pipefail
TOKEN=$(cat ~/.coolify-muse-token)
API="http://localhost:8080/api/v1"

echo "== criando aplicacao =="
RESP=$(sudo docker exec coolify curl -s --max-time 60 -X POST "$API/applications/public" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "project_uuid": "hyt0ta6ujme7qtdcebciow2z",
    "server_uuid": "a5otumhoxdbe0rsypxkymwjk",
    "environment_name": "production",
    "git_repository": "https://github.com/esquina-games/painel-nps",
    "git_branch": "master",
    "build_pack": "dockerfile",
    "dockerfile_location": "/Dockerfile",
    "name": "painel-nps",
    "domains": "https://painel-nps.esquinaco.com.br",
    "ports_exposes": "80"
  }')
echo "$RESP" | head -c 1500
echo
UUID=$(echo "$RESP" | python3 -c "import json,sys; print(json.load(sys.stdin).get('uuid',''))" 2>/dev/null || true)
echo "UUID=$UUID"
echo "$UUID" > ~/.painel-nps-app-uuid
