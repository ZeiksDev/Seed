# Seed — Arquitetura e convenções

Visão do produto: `docs/visao.txt`. Protótipo Figma (16 ecrãs, ordem do PDF): `docs/design/screen-01.png` … `screen-16.png`
(01 Boas-vindas · 02-05 Onboarding 1-4 · 06 Início · 07 Botão Começar · 08 Exercício · 09 Mentor · 10 Explorar ·
11 Crescer · 12 A tua evolução · 13 Comunidade · 14 Nova publicação · 15 A Minha Seed · 16 O Regresso).

## Stack
- **Next.js 16.5 (App Router)**, React 19, TypeScript estrito, Tailwind CSS v4 (tokens em `src/app/globals.css`).
  ⚠️ Esta versão difere do teu treino: lê `node_modules/next/dist/docs/` quando tiveres dúvidas.
  - `params`/`searchParams` são **Promises**: `export default async function Page(props: PageProps<"/exercicios/[id]">) { const { id } = await props.params }`.
  - Tipos globais gerados: `PageProps<"/rota">`, `LayoutProps<"/rota">`, `RouteContext<"/api/rota">` (corre `npx next typegen` depois de criares rotas novas).
  - `cacheComponents` está **desligado** → páginas que leem cookies são dinâmicas, sem `"use cache"`.
  - `middleware` chama-se agora `proxy`. `src/proxy.ts` só passa o caminho pedido (`x-seed-path`) para `requireUser()`
    poder mandar para `/entrar?voltar=…`; a autenticação continua a ser feita no servidor (layouts/ações).
  - Limites de tentativas (`@/lib/rate-limit`): o IP é o endereço do socket (copiado em `src/instrumentation.ts`,
    ver `@/lib/peer-address`); `X-Forwarded-For` só é lido com `TRUST_PROXY=<n.º de proxies>`. Tetos partilhados por
    todos usam `slowDownWhenOver` (atrasa, não recusa) para que um cliente não consiga bloquear os outros.
- **Prisma 6 + PostgreSQL** (`prisma/schema.prisma`). Campos “enum” são `String` validados com as listas de `src/lib/types.ts`
  e `src/lib/exercises/schema.ts`; a definição de cada exercício (com as soluções) fica em `Exercise.data` (`Json`), validada com zod.
- **Auth própria**: `src/lib/auth.ts` (bcrypt + sessões em BD, cookie httpOnly). `requireUser()`, `requireOnboardedUser()`,
  `requireAdmin()` (404 para quem não é admin), `isAdmin(user)`, `getCurrentUser()`, `createSession()`, `destroySession()`.
- **Assistente IA**: Claude API via `@anthropic-ai/sdk` (só no servidor, `src/lib/ai/*`, rota `src/app/api/mentor`). Sem
  `ANTHROPIC_API_KEY` o assistente mostra-se indisponível; nunca há respostas simuladas.

## Conteúdo e progresso
- Conteúdo na BD: `Hobby` → `Lesson` → `Exercise`, mais `Example`. Estado `draft | published | archived`. A app só mostra
  conteúdo **publicado com a cadeia toda publicada** (`@/lib/learning/catalog`: `visibleExerciseWhere`, `getHobbyPath`,
  `getLessonForPlayer`). Rascunhos só no backoffice (`src/app/admin`, `@/lib/admin/*`).
- Exercícios (`@/lib/exercises`): `schema.ts` (tipos e validação), `grade.ts` (`gradeExercise`, correção **só no servidor**),
  `public.ts` (`toPlayerExercise`: vista para o cliente **sem soluções**), `normalize.ts`. Nunca se executa código: o editor e o
  terminal são simulados e as respostas são comparadas com as soluções guardadas.
- Progresso (`@/lib/learning/progress`): `submitAnswer` grava `ExerciseAttempt`, `ExerciseProgress` e `LessonProgress` numa
  transação; uma lição desbloqueia quando a anterior tem `completedAt`.
- Métricas públicas (`@/lib/learning/metrics`): só atividade real de pessoas com sessão. `Example` e pré-visualizações do
  backoffice nunca contam.
- Conteúdo inicial em `prisma/content/*.ts`, carregado por `prisma/seed.ts` (cria o que falta; `SEED_SYNC=1` sobrepõe).

## Estrutura de rotas
- `src/app/page.tsx` — Boas-vindas (ou redireciona para `/inicio` se houver sessão).
- `src/app/entrar`, `src/app/registar`, `src/app/onboarding` — públicas / pré-onboarding.
- `src/app/(app)/…` — as 5 secções com navegação inferior (layout já exige sessão+onboarding):
  `/inicio`, `/explorar`, `/crescer`, `/comunidade`, `/minha-seed` (barra lateral no computador).
- `src/app/(focus)/…` — ecrãs de foco sem navegação inferior (layout já exige sessão+onboarding; usa `<TopBar back="/…">`).
- `src/app/admin/…` — backoffice; o layout e **cada** página/ação chamam `requireAdmin()`.
- `src/app/api/mentor` (POST, streaming do assistente), `src/app/api/uploads` (POST multipart `file` → `{id,url,kind,name,mimeType}`), `src/app/api/files/[id]` (GET).

## Biblioteca partilhada (não alterar a assinatura; podes acrescentar exports se for mesmo necessário)
- `@/lib/db` — `db` (PrismaClient).
- `@/lib/types` — listas/tipos de domínio (`USER_ROLES`, `CONTENT_STATUSES`…), `isOneOf`, `parseJson`.
- `@/lib/learning/catalog`, `@/lib/learning/progress`, `@/lib/learning/metrics`, `@/lib/learning/achievements` (ver acima).
- `@/lib/services/challenges` — desafios com objetivos dentro da app (`syncUserChallenges`).
- `@/lib/services/milestones` — `awardMilestone(userId,key)`, `refreshMilestones(userId)` (chama depois de publicar, comentar, concluir…).
- `@/lib/services/notifications` — `notify({userId,type,message,actorId?,postId?})`, `unreadNotificationCount`.
- `@/lib/services/groups` — `placeInGroup`, `getUserGroups` (grupos “Crescer Juntos”).
- `@/lib/services/seed` — `getSeedProfile(userId)` → `{ seed, accessories, mascot }` (props prontas para `<Mascot/>`).
- `@/lib/seed-voice` — frases da mascote por personalidade (`homePrompt`, `celebrateLine`, `returnLine`, `memoryLine`…).
- `@/lib/mascot` — opções de personalização (personagem, cor, personalidade, acessórios, ambiente).
- `@/lib/uploads` — `saveUpload(userId, file)`, `uploadUrl(id)`, `uploadKind(mime)`, `normalizeMime`, `canViewUpload`. Tipos aceites numa lista fechada
  (sem SVG); `/api/files` só mostra imagens raster/áudio/vídeo (o resto é descarregado) e envia CSP `sandbox`.
- `@/lib/format` — datas pt-PT (`formatLongDate`, `timeAgo`, `formatMonthYear`…), `firstName`, `formatCount`.
- `@/components/ui` — `Button`, `ButtonLink`, `buttonClass`, `Chip`, `chipClass`, `Card` (tints: white/sun/lilac/sky/peach/leaf/pink/teal/green),
  `Badge`, `ProgressBar`, `BackButton`, `TopBar`, `PageTitle`, `SectionTitle`, `Label`, `Eyebrow`, `inputClass`, `textareaClass`, `Field`,
  `FormError`, `Avatar`, `EmptyState`, `tintClass`.
- `@/components/file-uploader` (`<FileUploader name="uploadIds" max={4}/>` dentro de um form → inputs escondidos com IDs; cliente),
  `@/components/attachment-view` (`<AttachmentView upload={...}/>`; servidor).
- `@/components/mascot` (`<Mascot character color customColor accessories mood size animated/>`), `@/components/mascot-bubble`.

## Convenções
- **Todo o texto visível em português europeu** (tu: “Partilha”, “Guardar”, “ecrã”, “utilizador”). Tom caloroso, sem culpa,
  sem contagem de dias seguidos, sem “perdeste”. Ver princípios em `docs/visao.txt` §2 e §13.
- Visual fiel ao protótipo: fundo creme, cartões brancos arredondados, verde `leaf`, títulos grandes a negrito, emojis como ícones,
  chips arredondados, botão principal fixo no fundo nos ecrãs de foco. Mobile-first; ecrãs de foco usam `focus-column`. Tipografia com os tokens `text-display`, `text-title`, `text-heading`,
  `text-lead`, `text-body`, `text-small`, `text-caption`; animações só com as classes `motion-*` de `globals.css` (desligadas com
  `prefers-reduced-motion`).
- Mutations: **Server Actions** num `actions.ts` com `"use server"`, validação com `zod`, verificação de dono/permissões no servidor,
  `revalidatePath` depois. Formulários com `useActionState` quando há erros a mostrar. Nunca confiar em IDs vindos do cliente
  sem verificar `userId`.
- Componentes interativos em ficheiros `"use client"` pequenos; páginas são Server Components que leem da BD diretamente.
- Sem dependências novas sem necessidade forte.
- Acessibilidade: `aria-label` em botões só com ícone, `aria-pressed` em toggles, contraste adequado, foco visível.
- Dados reais apenas: nada de perfis, números ou progresso inventados; sem atividade, estado vazio. Emails só no backoffice.
- Verificação: `npx next typegen && npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`.
