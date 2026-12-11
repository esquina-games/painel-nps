#!/bin/bash
# Cria um token de API do Coolify (Sanctum) para o deploy do painel NPS.
# O valor do token é gerado NA VPS e gravado em ~/.coolify-muse-token (chmod 600).
# Nada do valor é impresso.
set -euo pipefail

PLAIN=$(openssl rand -hex 20)
HASH=$(echo -n "$PLAIN" | sha256sum | cut -d' ' -f1)

ID=$(sudo docker exec coolify-db psql -U coolify -d coolify -t -A -c \
  "INSERT INTO personal_access_tokens (tokenable_type, tokenable_id, name, token, team_id, abilities, created_at, updated_at) VALUES ('App\\Models\\User', 0, 'muse-painel-nps', '$HASH', '0', '[\"*\"]', NOW(), NOW()) RETURNING id;")

echo -n "$ID|$PLAIN" > ~/.coolify-muse-token
chmod 600 ~/.coolify-muse-token
echo "token criado, id=$ID (valor em ~/.coolify-muse-token)"

# Teste: versão da API via localhost (sem passar pelo Cloudflare Access)
curl -s --max-time 15 "http://localhost:8000/api/v1/version" \
  -H "Authorization: Bearer $(cat ~/.coolify-muse-token)"
echo
