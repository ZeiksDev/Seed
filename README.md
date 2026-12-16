# 🌱 Seed

**Planta um interesse. Desenvolve uma competência. Cria algo com significado.**

A Seed é uma aplicação (PWA, pensada primeiro para o telemóvel) para quem quer aprender a criar — desenho digital,
produção musical, programação, fotografia, 3D, escrita e muito mais — através da prática, ao seu ritmo e em conjunto.
Cada pessoa recebe um percurso personalizado com exercícios práticos, conta com um mentor de IA que orienta em vez de dar
respostas feitas, guarda os seus projetos, partilha o que cria numa comunidade feita para aprender e vê a sua evolução
real ao longo do tempo. Sem sequências de dias, sem culpa, sem rankings: **liberdade em vez de pressão, orientação em vez
de respostas, reconhecimento em vez de popularidade.**

---

## Funcionalidades (por pilar da visão)

| Pilar | O que existe na aplicação |
| --- | --- |
| **01 · Desenvolvimento pessoal** | Onboarding em 4 passos (interesses do catálogo ou personalizados, experiência por interesse, tempo semanal, objetivos, criação da mascote). Percurso por interesse com 6–7 etapas, criado a partir de modelos curados (ou gerado por IA para interesses personalizados). Exercícios com o ciclo universal **Aprender → Experimentar → Criar → Partilhar → Refletir**, que avançam de etapa automaticamente. Botão **Começar** com pequenas atividades de 5–10 minutos. Acrescentar interesses mais tarde. |
| **02 · Comunidade** | Feed com 6 tipos de publicação — Perguntas, Descobertas, Discussões, Montra, Oportunidades e **Workshop** (trabalho inacabado). Reações com significado (Útil, Inspirou-me, Ajudou-me, Impressionante, Grande evolução), escolha de “aceito críticas construtivas”, respostas marcadas como solução, anexos (imagem, áudio, vídeo, PDF). Seguir pessoas, perfis públicos, notificações. Grupos **Crescer Juntos** (pequenos grupos no mesmo interesse e etapa) e **desafios coletivos** sem ranking. Explorar com pesquisa de pessoas, publicações e interesses. |
| **03 · Aprendizagem guiada** | Mentor de IA (Claude) que fala com a voz da mascote: explica causas, dá pistas progressivas (3 níveis), sugere experiências e só mostra a solução quando a pessoa pede. Liga o exercício à comunidade (sugere perguntar ou mostrar o resultado). Funciona também **offline**, sem chave de API. |
| **04 · Acompanhar a evolução** | Separador Crescer (Percurso · Evolução · Projetos), diário de projetos com entradas e imagens, **A tua evolução** (primeira vs. criação mais recente, linha do tempo, comparação semestral, retrospetiva anual), **relatórios mensais** e conquistas que celebram evolução real — nunca dias seguidos. |
| **05 · Colheita (Harvest)** | Publicações de **Oportunidades** para encontrar colaborações, perfis com projetos terminados e “pessoas que ajudaste”. Opcional, sem pressão comercial. |
| **A Minha Seed** | Mascote personalizável (personagem, cor, personalidade, acessórios, ambiente) que acompanha a pessoa, lembra-se da sua história e dá-lhe as boas-vindas. |
| **O Regresso** | Quem volta depois de ≥ 21 dias vê um ecrã acolhedor: “Olá! Já passou algum tempo.” com o último trabalho por acabar. Nada de avisos negativos ou sequências perdidas. |

## Tecnologia

- **Next.js 16 (App Router)** + **React 19** + **TypeScript** estrito
- **Tailwind CSS v4**
- **Prisma 6** com **SQLite** por omissão (PostgreSQL suportado — ver “Produção”)
- Autenticação própria: palavras-passe com **bcrypt**, sessões guardadas na base de dados, cookie `httpOnly`
- **Server Actions** com validação **zod** e verificação de permissões no servidor
- Mentor de IA com o SDK oficial **`@anthropic-ai/sdk`** (respostas em streaming), com motor de pistas offline
- PWA instalável (manifest + ícone)

## Requisitos

- **Node.js 20 ou superior** (recomendado 22 LTS) e npm
- Opcional: uma chave da [Claude API](https://console.anthropic.com/) para o mentor com IA

## Instalação e arranque

```bash
npm install                 # instala dependências e gera o Prisma Client
cp .env.example .env        # configura as variáveis (ver abaixo)
npx prisma migrate dev      # cria a base de dados SQLite (prisma/dev.db)
npm run db:seed             # opcional: dados de demonstração
npm run dev                 # http://localhost:3000
```

Abre `http://localhost:3000` no browser (ou no telemóvel, na mesma rede, com o IP do computador).

## Testar no telemóvel com GitHub Codespaces

Sem computador: o Codespaces corre a Seed num servidor do GitHub e dá um link que abre no browser do telemóvel.

1. (Opcional, para o mentor IA) Em **github.com/settings/codespaces** → **New secret**: nome `ANTHROPIC_API_KEY`, valor = a tua chave, acesso ao repositório `Seed`.
2. No repositório: **Code** → **Codespaces** → **Create codespace on main**.
3. Espera pela instalação (alguns minutos na primeira vez: dependências, base de dados de demonstração e build).
4. No terminal aparece **"Seed a arrancar. Abre no browser: https://…app.github.dev"**: abre esse link (ou separador **Ports** → porta 3000 → ícone do globo).
5. Entra com `demo@seed.app` / `seed1234`.

Se o login ou o registo mostrarem "Algo correu mal": no terminal do codespace corre `git pull && bash .devcontainer/start.sh` (ou apaga o codespace e cria um novo). O arranque indica a origem autorizada (`[seed] Codespaces: …`) e os erros ficam em `.devcontainer/seed.log`.

O codespace para sozinho após ~30 minutos sem uso; para voltar, abre‑o em **github.com/codespaces** e a app arranca de novo. A configuração está em `.devcontainer/`.

## Contas de demonstração

Depois de `npm run db:seed` (todas as pessoas são fictícias; palavra-passe de todas: **`seed1234`**):

| Email | Quem | Para ver |
| --- | --- | --- |
| `demo@seed.app` | **Rafa** — Arte Digital + Programação, ~8 meses de história | A conta principal: exercício “Estudo de luz: esfera com 3 tons” a meio, dois projetos (um terminado), uma pergunta sobre sombras com 3 respostas, publicações na Montra, conquistas, grupo Crescer Juntos, desafio a decorrer e conversas com o mentor. |
| `regresso@seed.app` | **Inês** — ausente há ~3 meses | Ao entrar aparece o ecrã **O Regresso** com o exercício que ficou a meio. |
| `rodrigo@demo.seed`, `marta@demo.seed`, `beatriz@demo.seed`, `tiago@demo.seed`, `carolina@demo.seed`, `duarte@demo.seed`, `joao@demo.seed`, `leonor@demo.seed` | Outras pessoas da comunidade | Perfis, projetos, perguntas com soluções, oportunidades, workshops e reações. |

O seed é **idempotente**: apaga todas as tabelas e volta a criar tudo, com datas recuadas para que o feed, as linhas do
tempo e os relatórios pareçam naturais. Usa sempre o conteúdo curado (não faz pedidos à API). Ficheiros enviados
anteriormente para `UPLOAD_DIR` não são apagados.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | Sim | Ligação à base de dados. Por omissão `file:./dev.db` (SQLite, relativo a `prisma/`). |
| `ANTHROPIC_API_KEY` | Não | Chave da Claude API. Sem ela, o mentor usa o motor de pistas offline e os interesses personalizados usam o percurso universal. |
| `MENTOR_MODEL` | Não | Modelo usado pelo mentor e pela geração de percursos/exercícios. Por omissão `claude-opus-5-5`. |
| `TRUST_PROXY` | Em produção atrás de proxy | Número de proxies de confiança à frente da app (ex. `1` atrás de Nginx/Caddy/Vercel). Usado para identificar o IP real nos limites de tentativas. Vazio = usa o endereço do socket. |
| `UPLOAD_DIR` | Não | Pasta onde ficam os ficheiros enviados (imagens, áudio, vídeo, PDF; máx. 10 MB cada). Por omissão `./storage/uploads`. |

A chave da API só é usada no servidor e nunca chega ao browser.

## Como funciona o mentor de IA

1. A pessoa abre o mentor a partir de um exercício (`/mentor?exercicio=<id>`) ou numa conversa livre (`/mentor`).
2. O servidor junta o contexto: interesses e experiência, etapa do percurso, o exercício (objetivo, passos, fase atual),
   a personalidade da mascote e o histórico da conversa.
3. O mentor segue a regra central da Seed — **ensinar a descobrir, não dar a resposta**:
   explica possíveis causas → dá uma pista → sugere uma experiência → pistas mais concretas (até 3 níveis) →
   só mostra a solução completa quando a pessoa a pede explicitamente.
4. As respostas chegam em streaming. Quando faz sentido, o mentor sugere uma publicação relacionada da comunidade
   ou convida a pessoa a perguntar / mostrar o resultado.
5. **Modo offline:** sem `ANTHROPIC_API_KEY` (ou se a API falhar), um motor determinístico responde com a mesma pedagogia,
   usando as 3 pistas progressivas, os passos e as perguntas de reflexão de cada exercício, na voz da mascote.
   A aplicação é 100% utilizável sem IA.

Com a IA ativa, os interesses personalizados (“Outro”) recebem um percurso gerado à medida, e quando os exercícios
curados de uma etapa acabam são gerados novos exercícios no mesmo formato.

## Estrutura do projeto

```
prisma/
  schema.prisma          modelo de dados
  migrations/            migrações
  seed.ts                dados de demonstração
src/
  app/
    page.tsx             /            boas-vindas (ou redireciona para /inicio)
    entrar, registar     /entrar · /registar
    onboarding           /onboarding
    (app)/               secções com navegação inferior
      inicio             /inicio
      explorar           /explorar?q=
      crescer            /crescer?tab=percurso|evolucao|projetos
      comunidade         /comunidade?tipo=question|discovery|discussion|showcase|opportunity|workshop|grupo
      minha-seed         /minha-seed
    (focus)/             ecrãs de foco (sem navegação inferior)
      comecar            /comecar                       botão Começar
      exercicios/[id]    /exercicios/<id>               ciclo Aprender → Refletir
      mentor             /mentor · /mentor/<id> · /mentor?exercicio=<id>
      interesses/[slug]  /interesses/<slug>
      desafios/[slug]    /desafios/<slug>
      perfil/[id]        /perfil/<userId>
      crescer/evolucao   /crescer/evolucao
      crescer/relatorio  /crescer/relatorio/<AAAA-MM>
      projetos           /projetos/novo · /projetos/<id>
      comunidade         /comunidade/nova · /comunidade/<postId>
      notificacoes       /notificacoes
      grupo/[id]         /grupo/<groupId>
      minha-seed         /minha-seed/personalizar
      regresso           /regresso
      definicoes         /definicoes
    api/
      mentor             POST — conversa com o mentor (streaming)
      uploads            POST — envio de ficheiros
      files/[id]         GET  — servir ficheiros (com verificação)
  components/            UI partilhada (ui.tsx, mascote, uploader…)
  lib/
    auth.ts              sessões e acesso
    db.ts                Prisma Client
    types.ts             tipos de domínio
    content/             catálogo curado: interesses, percursos, exercícios, atividades, conquistas
    services/            percursos, conquistas, grupos, desafios, comunidade, evolução, notificações…
    ai/                  cliente Claude, mentor, motor offline, geração de conteúdo
docs/
  visao.txt              visão do produto
  ARCHITECTURE.md        convenções técnicas
  design/                ecrãs do protótipo Figma
```

## Produção

```bash
npm ci
npx prisma migrate deploy   # ou: npm run db:deploy
npm run build
npm start                   # porta 3000 (usa PORT=xxxx para mudar)
```

- Coloca a aplicação **atrás de HTTPS** (Nginx, Caddy, Traefik ou a plataforma de alojamento). Os cookies de sessão
  são `secure` em produção e a instalação como PWA exige HTTPS.
- **Com SQLite:** usa um **volume persistente** para a base de dados (`DATABASE_URL="file:/data/seed.db"`) e para os
  ficheiros enviados (`UPLOAD_DIR=/data/uploads`). Ideal para uma única instância.
- **Com PostgreSQL** (várias instâncias ou alojamento gerido):
  1. Em `prisma/schema.prisma`, muda `provider = "sqlite"` para `provider = "postgresql"`.
  2. Define `DATABASE_URL="postgresql://utilizador:palavra-passe@host:5432/seed"`.
  3. Recria as migrações para o novo fornecedor (`rm -rf prisma/migrations && npx prisma migrate dev --name init`)
     e aplica-as em produção com `npx prisma migrate deploy`.
  4. Os ficheiros enviados continuam em disco: usa um volume partilhado para `UPLOAD_DIR`.
- O limitador de pedidos é em memória (por processo); para várias instâncias convém um armazenamento partilhado.
- Faz cópias de segurança regulares da base de dados e da pasta de uploads.

## Instalar no telemóvel (PWA)

- **iPhone / iPad (Safari):** abre o endereço da Seed → botão **Partilhar** → **Adicionar ao ecrã principal**.
- **Android (Chrome):** abre o endereço → menu **⋮** → **Instalar aplicação** (ou “Adicionar ao ecrã principal”).
- **Computador (Chrome/Edge):** ícone de instalar na barra de endereço.

A Seed abre em ecrã inteiro, como uma aplicação nativa. É necessário HTTPS (exceto em `localhost`).

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm start` | Arranca o build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificação de tipos (TypeScript) |
| `npm run db:migrate` | `prisma migrate dev` — cria/aplica migrações em desenvolvimento |
| `npm run db:deploy` | `prisma migrate deploy` — aplica migrações em produção |
| `npm run db:seed` | Repõe os dados de demonstração |
| `npm run db:reset` | Apaga a base de dados, reaplica as migrações e corre o seed |

## Próximos passos

Seguindo a visão (§3.05 “Harvest” e §10 MVP), ficam para versões futuras:

- **Portefólios de criador** com página pública partilhável.
- **Marketplace de comissões e trabalhos pagos**, com avaliações de clientes — sempre opcional.
- **Equipas para projetos** e colaborações com espaço de trabalho partilhado.
- **Oportunidades freelance** filtradas por competências e evolução real.
- Notificações push (Web Push) e modo offline para o diário de projetos.
- Mensagens diretas entre pessoas que colaboram.
- Mais áreas curadas e percursos revistos com criadores de cada área.
- Métricas de sucesso alinhadas com a filosofia: pessoas que regressam aos seus interesses, terminam projetos e
  ajudam outras — não tempo passado na aplicação.
