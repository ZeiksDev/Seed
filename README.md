# 🌱 Seed

**Planta um interesse. Desenvolve uma competência. Cria algo com significado.**

A Seed é uma aplicação web (PWA, pensada primeiro para o telemóvel, também confortável no computador) para aprender um
passatempo criativo com prática curta e feedback imediato. Cada pessoa escolhe passatempos, segue um percurso de lições
com exercícios resolvidos **dentro da app**, pede ajuda a um assistente de IA ligado ao exercício e acompanha a sua
evolução real. A equipa gere todo o conteúdo num backoffice, sem mexer em código.

---

## O que funciona

| Área | O que existe |
| --- | --- |
| **Contas** | Registo e sessão com email e palavra-passe (bcrypt, sessões na base de dados, cookie `httpOnly`). Onboarding com os passatempos publicados, objetivos e mascote. |
| **Percursos** | Cada passatempo tem lições ordenadas. A lição seguinte desbloqueia quando a anterior fica concluída. O progresso (respostas, exercícios resolvidos, lições concluídas) fica guardado por pessoa. |
| **Exercícios** | Cinco tipos, todos resolvidos na app: **escolha múltipla**, **ordenar passos**, **prever o resultado** de código, **corrigir um excerto** e **completar a linha em falta**. Têm feedback imediato com explicação, pistas progressivas e um editor/terminal **simulado**: as respostas são comparadas com as soluções guardadas e nenhum código é executado no servidor. |
| **Roblox Developing** | Passatempo novo com 6 lições e 30 exercícios: Roblox Studio, Luau, eventos, GUI, cliente vs. servidor (ex.: “as moedas devem ser dadas no cliente ou no servidor?”), RemoteEvents, com exemplos comentados. Não precisa do Roblox Studio. |
| **Assistente (IA)** | No painel «Ajuda» de cada exercício: **Dá-me uma pista**, **Explica o meu erro** (o servidor volta a corrigir a última resposta guardada), **Qual é o próximo passo?** e perguntas livres. Estados visíveis: à espera, a responder (streaming), parado, erro, limite de pedidos e indisponível. Sem chave de API, o assistente aparece como indisponível. Não há respostas simuladas. |
| **Backoffice** (`/admin`) | Só para administradores (verificado no servidor; outras contas recebem 404). Permite criar, editar, pré-visualizar, publicar e arquivar **passatempos, lições, exercícios e exemplos**, e dar ou retirar o papel de administrador. Rascunhos e arquivados só aparecem no backoffice. |
| **Comunidade e evolução** | Publicações, comentários, reações, perfis públicos (sem email), grupos, desafios com objetivos dentro da app, conquistas, relatórios mensais e a página «A tua evolução». Tudo calculado a partir de ações reais de pessoas com sessão iniciada; sem atividade, aparece um estado vazio. |
| **Exemplos** | Os exemplos criados no backoffice aparecem identificados como «Exemplos da equipa». Nunca entram em métricas, no feed da comunidade nem em contagens públicas. |
| **Interface** | Navegação inferior no telemóvel e barra lateral no computador, escala tipográfica consistente e animações curtas. Com `prefers-reduced-motion`, as animações ficam desligadas. |

## Tecnologia

- **Next.js 16 (App Router)**, **React 19** e **TypeScript** estrito
- **Tailwind CSS v4**
- **PostgreSQL 16** (14+ suportado) com **Prisma 6**
- **Server Actions** com validação **zod** e permissões verificadas no servidor
- Assistente com o SDK oficial **`@anthropic-ai/sdk`** (streaming), apenas no servidor

PostgreSQL foi escolhido porque a app tem várias pessoas a escrever ao mesmo tempo (respostas, progresso, comunidade),
precisa de transações e de dados JSON validados (definição dos exercícios), e funciona em qualquer alojamento gerido.

## Requisitos

- **Node.js 20 ou superior** (recomendado 22 LTS) e npm
- **PostgreSQL 14+**: com Docker (`docker compose`) ou uma instalação já existente
- Opcional: uma chave da [Claude API](https://console.anthropic.com/) para o assistente

## Arranque local

### Com Docker (recomendado)

```bash
npm install                 # dependências + Prisma Client
cp .env.example .env        # o DATABASE_URL por omissão já aponta para o Docker
npm run db:up               # PostgreSQL em 127.0.0.1:5432 (volume "seed-db")
npm run db:deploy           # aplica as migrações
npm run db:seed             # carrega os passatempos, lições, exercícios e exemplos
npm run dev                 # http://localhost:3000
```

Se a porta 5432 estiver ocupada: `SEED_DB_PORT=5433 npm run db:up` e muda a porta no `DATABASE_URL` do `.env`.

### Com um PostgreSQL já existente

```bash
createuser -P seed && createdb -O seed seed      # ou o equivalente no teu servidor
# no .env: DATABASE_URL="postgresql://seed:<palavra-passe>@localhost:5432/seed?schema=public"
npm install && npm run db:deploy && npm run db:seed && npm run dev
```

Depois cria o primeiro administrador (ver abaixo).

## Variáveis de ambiente

Copia `.env.example` para `.env`. O `.env` está no `.gitignore` e **nunca** deve ir para o Git.

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | Sim | Ligação PostgreSQL, ex.: `postgresql://seed:seed@localhost:5432/seed?schema=public`. |
| `ANTHROPIC_API_KEY` | Não | Chave da Claude API para o assistente. Sem ela, o assistente fica indisponível; as pistas e as explicações do conteúdo continuam a funcionar. |
| `MENTOR_MODEL` | Não | Modelo do assistente. Por omissão `claude-opus-5-5`. |
| `SEED_SECRET` | Recomendada em produção | Valor longo e aleatório (ex.: `openssl rand -hex 32`), usado para gerar identificadores opacos nos exercícios (para que a ordem dos passos não se adivinhe). Se ficar vazio, é derivado do `DATABASE_URL`. |
| `TRUST_PROXY` | Atrás de proxy | Número de proxies de confiança (ex.: `1` atrás de Nginx/Caddy). Serve para obter o IP real nos limites de pedidos. |
| `UPLOAD_DIR` | Não | Pasta dos ficheiros enviados (máx. 10 MB cada). Por omissão `./storage/uploads`. |
| `ADMIN_PASSWORD` | Não | Só para `npm run admin:create`, quando é preciso criar a conta. Passa-a apenas no comando e não a guardes. |

A chave da API só é usada no servidor e nunca chega ao browser.

## Migrações

- **Desenvolvimento:** depois de alterares `prisma/schema.prisma`, corre `npm run db:migrate` (`prisma migrate dev`). Isto cria uma nova pasta em `prisma/migrations/`, que deve ir para o Git.
- **Produção / CI:** `npm run db:deploy` (`prisma migrate deploy`) aplica as migrações pendentes sem apagar dados.
- `npm run db:reset` **apaga a base de dados inteira**. Usa-o só em desenvolvimento.

## Primeiro administrador

O backoffice está em `/admin` e só abre para contas com o papel `admin`. Outras contas recebem «página não encontrada».

```bash
# A) Promover uma conta que já existe (regista-te primeiro na app):
npm run admin:create -- pessoa@exemplo.pt

# B) Criar a conta diretamente (palavra-passe com 10+ caracteres, só no ambiente do comando):
ADMIN_PASSWORD='uma-palavra-passe-forte' npm run admin:create -- pessoa@exemplo.pt "Nome"

# Retirar o papel:
npm run admin:create -- --remove pessoa@exemplo.pt
```

Depois disso, outros administradores podem ser geridos em **Backoffice → Pessoas**. A app não deixa remover o último
administrador nem o teu próprio papel.

## Conteúdo

- O conteúdo inicial está em `prisma/content/<passatempo>.ts`: 10 passatempos, 33 lições e 138 exercícios.
  `npm run db:seed` **só cria o que ainda não existe**, identificado pelo slug ou pela chave. Nunca apaga nem sobrepõe
  alterações feitas no backoffice e **não cria pessoas nem atividade**.
- `npm run db:sync-content` volta a escrever na base de dados o conteúdo dos ficheiros. Isto **sobrepõe** as edições do
  backoffice nesses itens.
- `npm run content:validate` confirma que cada exercício é válido, que a solução é aceite e que uma resposta errada é recusada.
- No backoffice: **Passatempos → Lições → Exercícios**, mais **Exemplos**. O ciclo de cada item é
  *rascunho → publicado → arquivado*, e há pré-visualização. Na app só aparece o que está publicado e cuja cadeia
  (passatempo e lição) também está publicada.

## Testes

```bash
npm test                    # testes unitários (correção de exercícios, regras do backoffice, player)
npm run content:validate    # validação de todo o conteúdo
npm run typecheck && npm run lint
npm run test:e2e            # testes ponta a ponta (Playwright) contra uma app a correr
```

Os testes E2E usam uma base de dados separada e uma app em modo produção:

```bash
createdb -O seed seed_e2e
export DATABASE_URL="postgresql://seed:seed@127.0.0.1:5432/seed_e2e?schema=public"
npm run db:deploy && npm run db:seed && npm run build
npx next start -p 3100 &
E2E_BASE_URL=http://localhost:3100 E2E_DATABASE_URL="$DATABASE_URL" npm run test:e2e
```

Os testes E2E cobrem estes fluxos: conta nova → escolher Roblox Developing → errar e acertar um exercício → sair e
voltar com o progresso guardado; um administrador publica e arquiva um exercício; uma conta normal não acede ao
backoffice; os exemplos não alteram as métricas; não há emails em páginas públicas; estados do assistente;
`prefers-reduced-motion`. O teste do assistente faz chamadas reais se `ANTHROPIC_API_KEY` estiver definida.

## Testar no telemóvel com GitHub Codespaces

1. Opcional, em **github.com/settings/codespaces → New secret**, com acesso ao repositório `Seed`:
   - `ANTHROPIC_API_KEY`: ativa o assistente;
   - `ADMIN_EMAIL` e `ADMIN_PASSWORD`: criam o primeiro administrador quando o codespace é preparado.
2. **Code → Codespaces → Create codespace** no branch pretendido. O codespace arranca a app e um PostgreSQL
   (`.devcontainer/docker-compose.yml`), aplica as migrações, carrega o conteúdo e faz a build.
3. Quando o terminal mostrar «Seed a arrancar. Abre no browser: https://…app.github.dev», abre esse link.
4. Cria uma conta. Para entrar no backoffice, corre no terminal `npm run admin:create -- <o-teu-email>`.

> Um codespace criado antes desta versão (com SQLite) tem de ser **apagado e criado de novo**, porque o devcontainer
> agora usa Docker Compose com PostgreSQL.

Se o login falhar, corre `bash .devcontainer/start.sh` no terminal do codespace. Os erros ficam em `.devcontainer/seed.log`.

## Produção

```bash
npm ci
npm run db:deploy
npm run db:seed            # só na primeira vez (ou para acrescentar conteúdo novo dos ficheiros)
npm run build
npm start                  # porta 3000 (PORT=xxxx para mudar)
```

- Põe a app **atrás de HTTPS**. Os cookies de sessão são `secure` em produção e a instalação como PWA exige HTTPS.
- Usa um PostgreSQL gerido com cópias de segurança, e um volume persistente (partilhado, se houver várias instâncias)
  para `UPLOAD_DIR`.
- O limitador de pedidos é em memória, por processo. Com várias instâncias, cada uma conta os seus pedidos.
- Define `TRUST_PROXY` se houver um proxy à frente.

## Estrutura

```
prisma/
  schema.prisma           modelo de dados (PostgreSQL)
  migrations/             migrações
  content/                conteúdo inicial por passatempo
  seed.ts                 carrega o conteúdo (sem pessoas nem atividade)
scripts/
  create-admin.ts         criar/promover/despromover administradores
  validate-content.ts     validação do conteúdo
src/
  app/
    (app)/                inicio, explorar, crescer, comunidade, minha-seed (navegação principal)
    (focus)/              aprender/[slug] (percurso), licoes/[id] (player), mentor, perfil, grupo, desafios…
    admin/                backoffice (requireAdmin em cada página e ação)
    api/mentor            POST: assistente em streaming
    onboarding, entrar, registar, termos, privacidade
  components/
    exercise/             player de lições e tipos de exercício
    assistant/            painel do assistente
    admin/                formulários e UI do backoffice
  lib/
    exercises/            esquemas, correção no servidor, vista pública sem soluções
    learning/             catálogo publicado, progresso, métricas reais, conquistas
    admin/                serviços e validação do backoffice
    ai/                   cliente Claude e prompts do assistente
    services/             comunidade, grupos, desafios, notificações, evolução
tests/
  unit/                   testes unitários (node:test)
  e2e/                    testes ponta a ponta (Playwright)
docs/
  ARCHITECTURE.md         convenções técnicas
```
