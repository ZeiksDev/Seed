#!/usr/bin/env bash
# Arranca a Seed (produção) e mostra o link do Codespace.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-3000}"

if [ -n "${CODESPACE_NAME:-}" ] && [ -n "${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-}" ]; then
  URL="https://${CODESPACE_NAME}-${PORT}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"
else
  URL="http://localhost:${PORT}"
fi

if [ -n "${ANTHROPIC_API_KEY:-}" ]; then MENTOR="IA (Claude)"; else MENTOR="offline (sem segredo ANTHROPIC_API_KEY)"; fi

if curl -fsS -o /dev/null "http://127.0.0.1:${PORT}/entrar" 2>/dev/null; then
  echo "A Seed já está a correr: ${URL}"
  exit 0
fi

echo "=========================================================="
echo " Seed a arrancar. Abre no browser:"
echo "   ${URL}"
echo " Conta demo: demo@seed.app / seed1234"
echo " Mentor: ${MENTOR}"
echo "=========================================================="
exec npx next start -p "${PORT}"
