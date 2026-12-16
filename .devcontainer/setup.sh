#!/usr/bin/env bash
# Prepara a Seed num GitHub Codespace: dependências, base de dados com dados de demonstração e build de produção.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  # A chave da API vem do segredo ANTHROPIC_API_KEY do Codespaces, nunca do ficheiro.
  grep -v '^ANTHROPIC_API_KEY=' .env.example > .env
fi

npm ci
npx prisma migrate deploy
if [ ! -f .devcontainer/.seeded ]; then
  npm run db:seed
  touch .devcontainer/.seeded
fi
npm run build
