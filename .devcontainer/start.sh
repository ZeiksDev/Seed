#!/usr/bin/env bash
# (Re)arranca a Seed em modo produção e mostra o link do Codespace.
# Uso: bash .devcontainer/start.sh   — reinicia o servidor se já estiver a correr.
# Antes de arrancar aplica as migrações pendentes do PostgreSQL (seguro de repetir).
set -uo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-3000}"
LOG=".devcontainer/seed.log"
SHARED_ENV="/workspaces/.codespaces/shared/.env"

# As variáveis do Codespaces nem sempre chegam aos comandos automáticos: recorre ao ficheiro partilhado
# (lendo só estas duas chaves, nunca o ficheiro inteiro, que também tem tokens).
codespace_var() {
  local key="$1" value="${!1:-}"
  if [ -z "$value" ] && [ -r "$SHARED_ENV" ]; then
    value="$(grep -m1 "^${key}=" "$SHARED_ENV" | cut -d= -f2- | tr -d '"'"'"'\r')"
  fi
  printf '%s' "$value"
}
CODESPACE_NAME="$(codespace_var CODESPACE_NAME)"
GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN="$(codespace_var GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN)"
export CODESPACE_NAME GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN PORT

if [ -n "$CODESPACE_NAME" ] && [ -n "$GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN" ]; then
  URL="https://${CODESPACE_NAME}-${PORT}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"
else
  URL="http://localhost:${PORT}"
fi

if [ -n "${ANTHROPIC_API_KEY:-}" ]; then MENTOR="IA (Claude)"; else MENTOR="offline (sem segredo ANTHROPIC_API_KEY)"; fi

if [ ! -f .next/BUILD_ID ]; then
  echo "Ainda não há build. A preparar (pode demorar alguns minutos)…"
  bash .devcontainer/setup.sh || exit 1
fi

# Migrações pendentes (por exemplo, depois de um git pull). Não apaga dados.
if ! npx prisma migrate deploy; then
  echo "Não foi possível aplicar as migrações. Confirma que o PostgreSQL está a correr e que DATABASE_URL está correto." >&2
  exit 1
fi

# Para um servidor anterior (arrancado automaticamente ou noutro terminal).
if pkill -f "next start" 2>/dev/null || pkill -f "next-server" 2>/dev/null; then
  echo "A reiniciar a Seed…"
  pkill -f "next-server" 2>/dev/null
  for _ in $(seq 1 20); do
    curl -fsS -o /dev/null "http://127.0.0.1:${PORT}/" 2>/dev/null || break
    sleep 0.5
  done
fi

echo "=========================================================="
echo " Seed a arrancar. Abre no browser:"
echo "   ${URL}"
echo " Cria uma conta na app. Administrador: npm run admin:create -- <email>"
echo " Mentor: ${MENTOR}"
echo " Erros do servidor aparecem aqui e em ${LOG}"
echo "=========================================================="
npx next start -p "${PORT}" 2>&1 | tee "${LOG}"
