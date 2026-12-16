#!/usr/bin/env bash
# Prepara a Seed num GitHub Codespace / Dev Container:
# dependências, migrações do PostgreSQL, conteúdo inicial, primeiro administrador (opcional) e build de produção.
# É seguro voltar a correr: nada é apagado e o conteúdo já existente não é sobrescrito.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  # A chave da API vem do segredo ANTHROPIC_API_KEY do Codespaces, nunca do ficheiro.
  grep -v '^ANTHROPIC_API_KEY=' .env.example > .env
  echo "Criado .env a partir de .env.example."
fi

# DATABASE_URL vem do ambiente (containerEnv do devcontainer) ou, na falta dele, do .env.
database_url() {
  if [ -n "${DATABASE_URL:-}" ]; then
    printf '%s' "$DATABASE_URL"
  else
    grep -m1 '^DATABASE_URL=' .env | cut -d= -f2- | tr -d '"'"'"'\r'
  fi
}

# Espera que o PostgreSQL aceite ligações (o pg_isready não existe na imagem Node; usa /dev/tcp do bash).
wait_for_postgres() {
  local url hostport host port
  url="$(database_url)"
  if [ -z "$url" ]; then
    echo "DATABASE_URL não está definido (nem no ambiente nem no .env)." >&2
    return 1
  fi
  hostport="${url#*://}"   # remove o esquema
  hostport="${hostport##*@}" # remove utilizador:palavra-passe
  hostport="${hostport%%/*}" # remove /base-de-dados?parâmetros
  hostport="${hostport%%\?*}"
  host="${hostport%%:*}"
  port="5432"
  if [ "$hostport" != "$host" ]; then port="${hostport##*:}"; fi
  [ -n "$host" ] || host="localhost"

  echo "A aguardar o PostgreSQL em ${host}:${port}…"
  for _ in $(seq 1 60); do
    if (exec 3<>"/dev/tcp/${host}/${port}") 2>/dev/null; then
      return 0
    fi
    sleep 1
  done
  echo "O PostgreSQL não respondeu em ${host}:${port} ao fim de 60 s." >&2
  return 1
}

# O servidor pode aceitar ligações TCP antes de estar pronto: tenta as migrações algumas vezes.
migrate_with_retry() {
  local attempt
  for attempt in 1 2 3 4 5; do
    if npx prisma migrate deploy; then
      return 0
    fi
    echo "Migrações falharam (tentativa ${attempt}/5). Nova tentativa dentro de 3 s…" >&2
    sleep 3
  done
  return 1
}

npm ci
wait_for_postgres
migrate_with_retry

# Só conteúdo (passatempos, lições, exercícios, exemplos); cria o que falta e não cria pessoas nem atividade.
npm run db:seed

# Primeiro administrador, se os segredos ADMIN_EMAIL e ADMIN_PASSWORD estiverem definidos.
# A palavra-passe passa pelo ambiente, nunca pela linha de comandos. Se a conta já existir, é só promovida.
if [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
  if ! ADMIN_PASSWORD="$ADMIN_PASSWORD" npm run admin:create -- "$ADMIN_EMAIL"; then
    echo "Não foi possível criar o administrador (ver mensagem acima). Podes repetir mais tarde com:" >&2
    echo "  ADMIN_PASSWORD='…' npm run admin:create -- \"\$ADMIN_EMAIL\"" >&2
  fi
elif [ -n "${ADMIN_EMAIL:-}" ] || [ -n "${ADMIN_PASSWORD:-}" ]; then
  echo "Para criar o primeiro administrador define os dois segredos: ADMIN_EMAIL e ADMIN_PASSWORD." >&2
fi

npm run build
