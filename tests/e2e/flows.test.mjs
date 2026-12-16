// Testes ponta a ponta da app real (build de produção a correr).
//
//   E2E_BASE_URL=http://localhost:3100 \
//   E2E_DATABASE_URL=postgresql://seed:seed@127.0.0.1:5432/seed_e2e?schema=public \
//   npm run test:e2e
//
// Usa node:test + playwright (biblioteca). Cada execução cria contas novas (emails com marca temporal),
// por isso pode ser repetida contra a mesma base de dados. As respostas certas vêm da base de dados
// (Exercise.data) — a app nunca as expõe ao browser.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BASE_URL = (process.env.E2E_BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const DATABASE_URL = process.env.E2E_DATABASE_URL ?? "postgresql://seed:seed@127.0.0.1:5432/seed_e2e?schema=public";
const HOBBY_SLUG = "roblox-developing";
const HOBBY_NAME = "Roblox Developing";
const OTHER_HOBBY_NAME = "Arte Digital";

const RUN = `${Date.now().toString(36)}${randomBytes(2).toString("hex")}`;
const EMAIL_DOMAIN = "e2e.seed.test";
const PASSWORD = `E2e-pass-${RUN}!`;
const DESKTOP = { width: 1280, height: 900 };
const MOBILE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const CORRECT_TITLES = ["Certo!", "Muito bem!", "Exatamente!", "Isso mesmo!"];

const db = new PrismaClient({ datasources: { db: { url: DATABASE_URL } } });
/** @type {import('playwright').Browser} */
let browser;

// Estado partilhado entre fluxos (correm por ordem, num só ficheiro).
const learner = { name: `Aprendiz E2E ${RUN}`, email: `aprendiz-${RUN}@${EMAIL_DOMAIN}`, id: "", storage: null };
const viewer = { name: `Observador E2E ${RUN}`, email: `observador-${RUN}@${EMAIL_DOMAIN}`, id: "" };
const admin = { name: `Admin E2E ${RUN}`, email: `admin-${RUN}@${EMAIL_DOMAIN}`, id: "" };
const report = {};
let firstLesson; // { id, title, exercises: [...] }

// ---------------------------------------------------------------------------
// Ajudas
// ---------------------------------------------------------------------------

async function newContext(options = {}) {
  return browser.newContext({ baseURL: BASE_URL, viewport: DESKTOP, locale: "pt-PT", ...options });
}

/** Texto sem marcas de markdown/pontuação, para comparar com o texto renderizado. */
function normalize(text) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

async function waitFor(check, { timeout = 15_000, interval = 250, message = "condição" } = {}) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeout) {
    last = await check();
    if (last) return last;
    await new Promise((r) => setTimeout(r, interval));
  }
  throw new Error(`Timeout à espera de: ${message}`);
}

async function register(page, { name, email }) {
  await page.goto("/registar");
  await page.getByLabel("Nome", { exact: true }).fill(name);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Palavra-passe", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirmar palavra-passe", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Criar conta" }).click();
  await page.waitForURL("**/onboarding");
}

async function login(page, email) {
  await page.goto("/entrar");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Palavra-passe", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/entrar"), { timeout: 20_000 });
}

async function logout(page) {
  await page.goto("/definicoes");
  await page.getByRole("button", { name: "Terminar sessão" }).click();
  await page.waitForURL((url) => url.pathname === "/", { timeout: 20_000 });
}

/** Onboarding completo pela interface, escolhendo um passatempo. Termina em /inicio. */
async function onboard(page, hobbyName) {
  await page.waitForURL("**/onboarding");
  await page.getByRole("heading", { name: "O que te apetece aprender?" }).waitFor();
  await page.getByRole("button", { name: hobbyName }).click();
  await page.getByRole("button", { name: hobbyName, pressed: true }).waitFor();
  await page.getByRole("button", { name: "Continuar" }).click();

  await page.getByRole("heading", { name: "Conta-nos um pouco sobre ti" }).waitFor();
  await page.getByText("Nunca experimentei", { exact: true }).click();
  await page.getByRole("button", { name: "1–2 h" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();

  await page.getByRole("heading", { name: "Cria a tua Seed" }).waitFor();
  const seedName = page.getByLabel("Nome", { exact: true });
  if (!(await seedName.inputValue()).trim()) await seedName.fill("Broto");
  await page.getByRole("button", { name: "Continuar" }).click();

  await page.getByRole("heading", { name: /Está tudo pronto/ }).waitFor({ timeout: 30_000 });
  await page.getByRole("link", { name: "Entrar na Seed" }).click();
  await page.waitForURL("**/inicio");
}

/** Conta criada diretamente na base de dados (evita o limite de registos por IP), sem onboarding. */
async function createUserInDb({ name, email }) {
  const user = await db.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(PASSWORD, 10) },
    select: { id: true },
  });
  return user.id;
}

/** Html "em bruto" (inclui o payload RSC embebido), com os cookies do contexto. */
async function rawHtml(context, url) {
  const res = await context.request.get(url, { maxRedirects: 0 });
  return { status: res.status(), body: await res.text() };
}

function adminAction(name) {
  const manifestPath = path.join(ROOT, ".next/server/server-reference-manifest.json");
  if (!existsSync(manifestPath)) return null;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  for (const [id, entry] of Object.entries(manifest.node ?? {})) {
    if (entry.exportedName === name) return id;
  }
  return null;
}

/** Invoca uma Server Action diretamente (como faria um cliente malicioso), com os cookies do contexto. */
async function invokeServerAction(context, pagePath, actionId, args) {
  const res = await context.request.post(pagePath, {
    headers: {
      "Next-Action": actionId,
      Accept: "text/x-component",
      "Content-Type": "text/plain;charset=UTF-8",
      Origin: BASE_URL,
    },
    data: JSON.stringify(args),
    maxRedirects: 0,
  });
  return { status: res.status(), body: await res.text() };
}

async function exploreCounts(page) {
  await page.goto("/explorar");
  const section = page.locator('section[aria-labelledby="descobrir"]');
  await section.waitFor();
  return section.locator("a[href^='/aprender/']").evaluateAll((links) =>
    Object.fromEntries(
      links.map((a) => {
        const spans = a.querySelectorAll(":scope > span");
        return [a.getAttribute("href").replace("/aprender/", ""), spans[spans.length - 1]?.textContent?.trim() ?? ""];
      }),
    ),
  );
}

async function adminTotals(page) {
  await page.goto("/admin");
  const labels = ["Contas", "A aprender", "Respostas", "Exercícios resolvidos", "Lições concluídas", "Publicações"];
  const out = {};
  for (const label of labels) {
    const value = page.locator("main").getByText(label, { exact: true }).first().locator("xpath=following-sibling::div[1]");
    out[label] = (await value.textContent())?.trim();
  }
  return out;
}

// ---------------------------------------------------------------------------
// Preparação
// ---------------------------------------------------------------------------

before(async () => {
  const res = await fetch(`${BASE_URL}/entrar`).catch((e) => e);
  assert.ok(res instanceof Response && res.ok, `A app não responde em ${BASE_URL}`);
  browser = await chromium.launch();

  const lesson = await db.lesson.findFirst({
    where: { status: "published", hobby: { slug: HOBBY_SLUG, status: "published" } },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      exercises: {
        where: { status: "published" },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: { id: true, title: true, type: true, data: true, explanation: true },
      },
    },
  });
  assert.ok(lesson, "Não há lições publicadas de Roblox Developing na base de dados E2E");
  firstLesson = lesson;
});

after(async () => {
  await browser?.close();
  await db.$disconnect();
  console.log(`\n[e2e] relatório: ${JSON.stringify(report, null, 2)}`);
});

// ---------------------------------------------------------------------------
// 1. Conta nova → onboarding → percurso → exercício errado/certo → sair/entrar → progresso guardado
// ---------------------------------------------------------------------------

test("1. conta nova: registo, onboarding, primeiro exercício (errado → certo) e progresso guardado", { timeout: 180_000 }, async () => {
  const context = await newContext();
  const page = await context.newPage();

  await register(page, learner);
  await onboard(page, HOBBY_NAME);
  const userRow = await db.user.findUnique({ where: { email: learner.email }, select: { id: true, onboardedAt: true, role: true } });
  assert.ok(userRow?.onboardedAt, "onboardedAt devia estar preenchido");
  assert.equal(userRow.role, "user");
  learner.id = userRow.id;

  // Do início para o percurso do passatempo escolhido.
  await page.locator(`a[href="/aprender/${HOBBY_SLUG}"]`).first().click();
  await page.waitForURL(`**/aprender/${HOBBY_SLUG}`);
  await page.getByRole("heading", { level: 1, name: HOBBY_NAME }).waitFor();
  const totalBefore = await page.getByText(/^0 de \d+ exercícios resolvidos$/).textContent();
  assert.match(totalBefore, /^0 de \d+ exercícios resolvidos$/);

  // Abrir a primeira lição.
  await page.getByRole("link", { name: new RegExp(`^Começar: ${firstLesson.title}`) }).click();
  await page.waitForURL(`**/licoes/${firstLesson.id}`);
  await page.getByRole("button", { name: "Começar", exact: true }).click();

  const ex = firstLesson.exercises[0];
  assert.equal(ex.type, "multiple_choice", "o primeiro exercício de Roblox devia ser de escolha múltipla");
  await page.getByRole("heading", { level: 2, name: ex.title }).waitFor();
  assert.match(page.url(), new RegExp(`exercicio=${ex.id}`));
  const wrong = ex.data.options.find((o) => !ex.data.correct.includes(o.id));
  const right = ex.data.options.find((o) => ex.data.correct.includes(o.id));

  // Resposta errada → feedback imediato, marcado como incorreto, com explicação da opção escolhida.
  await page.getByText(wrong.text, { exact: true }).click();
  await page.getByRole("button", { name: "Verificar" }).click();
  const status = page.getByRole("status").filter({ hasText: "Ainda não está certo" });
  await status.waitFor({ timeout: 15_000 });
  assert.ok(wrong.feedback, "a opção errada devia ter explicação no conteúdo");
  assert.ok(normalize(await status.textContent()).includes(normalize(wrong.feedback)), "a explicação da opção errada devia aparecer");
  await page.getByText("(escolha errada)").waitFor({ state: "attached" });
  await page.getByRole("button", { name: "Mostrar a solução" }).waitFor();
  await page.getByRole("button", { name: "Tentar outra vez" }).waitFor();
  // A solução certa não é revelada sem pedir.
  assert.equal(await page.getByText("(resposta certa)").count(), 0);

  // Tentar outra vez → resposta certa → feedback "certo" + explicação geral.
  await page.getByRole("button", { name: "Tentar outra vez" }).click();
  await page.getByText(right.text, { exact: true }).click();
  await page.getByRole("button", { name: "Verificar" }).click();
  const okStatus = page.getByRole("status").filter({ hasText: new RegExp(CORRECT_TITLES.map((t) => t.replace("!", "")).join("|")) });
  await okStatus.waitFor({ timeout: 15_000 });
  const panel = page.locator("div.motion-correct");
  await panel.getByText("Porquê?", { exact: true }).waitFor();
  const panelText = normalize(await panel.textContent());
  assert.ok(panelText.includes(normalize(ex.explanation).slice(0, 60)), "a explicação do exercício devia aparecer depois de acertar");
  await page.getByRole("button", { name: "Continuar" }).waitFor();

  const attempts = await db.exerciseAttempt.findMany({ where: { userId: learner.id, exerciseId: ex.id }, select: { correct: true } });
  assert.deepEqual(attempts.map((a) => a.correct).sort(), [false, true]);
  const progress = await db.exerciseProgress.findFirst({ where: { userId: learner.id, exerciseId: ex.id } });
  assert.ok(progress?.solvedAt, "o progresso devia estar guardado como resolvido");

  // Sair → a sessão termina mesmo.
  learner.storageBeforeLogout = await context.storageState();
  await logout(page);
  await page.goto(`/aprender/${HOBBY_SLUG}`);
  await page.waitForURL(/\/entrar/);

  // Entrar outra vez → o progresso continua lá e a lição retoma depois do exercício resolvido.
  await login(page, learner.email);
  await page.goto(`/aprender/${HOBBY_SLUG}`);
  const solvedLine = await page.getByText(/^\d+ de \d+ exercícios resolvidos$/).textContent();
  assert.match(solvedLine, /^1 de \d+ exercícios resolvidos$/);
  const lessonProgress = page.getByRole("progressbar", { name: `Progresso da lição ${firstLesson.title}` });
  assert.ok(Number(await lessonProgress.getAttribute("aria-valuenow")) > 0);
  await page.getByText(`1 de ${firstLesson.exercises.length} exercícios`, { exact: true }).waitFor();
  const resume = page.getByRole("link", { name: new RegExp(`^Continuar: ${firstLesson.title}`) });
  const next = firstLesson.exercises[1];
  assert.equal(await resume.getAttribute("href"), `/licoes/${firstLesson.id}?exercicio=${next.id}`);
  await resume.click();
  await page.getByRole("heading", { level: 2, name: next.title }).waitFor();
  report.flow1 = { user: learner.email, path: solvedLine, resumedAt: next.title };

  learner.storage = await context.storageState();
  await context.close();
});

// ---------------------------------------------------------------------------
// 2. Pessoa sem papel de administrador não vê o backoffice nem consegue usar as suas ações
// ---------------------------------------------------------------------------

test("2. não-admin: /admin/** devolve 404 e as Server Actions de admin não têm efeito", { timeout: 120_000 }, async () => {
  assert.ok(learner.storage, "precisa da conta do fluxo 1");
  const context = await newContext({ storageState: learner.storage });
  const page = await context.newPage();
  const someExercise = firstLesson.exercises[0];

  const paths = [
    "/admin",
    "/admin/passatempos",
    "/admin/exemplos",
    "/admin/exemplos/novo",
    "/admin/pessoas",
    `/admin/licoes/${firstLesson.id}`,
    `/admin/licoes/${firstLesson.id}/novo-exercicio`,
    `/admin/exercicios/${someExercise.id}`,
    `/admin/preview/licao/${firstLesson.id}`,
  ];
  const statuses = {};
  for (const p of paths) {
    const { status, body } = await rawHtml(context, p);
    statuses[p] = status;
    assert.equal(status, 404, `${p} devia devolver 404 a quem não é admin (veio ${status})`);
    assert.ok(body.includes("Não encontrámos esta página"), `${p} devia mostrar a página 404`);
    assert.ok(!body.includes("Saltar para o conteúdo") || !body.includes("Backoffice ·"), `${p} não devia ter o layout do backoffice`);
    // Nada do conteúdo de administração (respostas certas, formulários) vai no HTML.
    assert.ok(!body.includes("Criar rascunho") && !body.includes("Atividade real"), `${p} não devia ter UI do backoffice`);
  }

  // No browser: a pré-visualização da lição mostra o 404, sem o leitor nem o rótulo de pré-visualização.
  const res = await page.goto(`/admin/preview/licao/${firstLesson.id}?exercicio=${someExercise.id}`);
  assert.equal(res.status(), 404);
  await page.getByRole("heading", { name: "Não encontrámos esta página" }).waitFor();
  assert.equal(await page.getByText(someExercise.title).count(), 0);

  // Chamadas diretas a Server Actions do backoffice (ids lidos do manifesto do build).
  const actions = {};
  const roleAction = adminAction("setUserRoleAction");
  const statusAction = adminAction("changeStatusAction");
  if (roleAction) {
    const r = await invokeServerAction(context, "/admin/pessoas", roleAction, [{ userId: learner.id, role: "admin" }]);
    actions.setUserRoleAction = r.status;
    const me = await db.user.findUnique({ where: { id: learner.id }, select: { role: true } });
    assert.equal(me.role, "user", "uma pessoa sem permissão não pode promover-se a admin");
  }
  if (statusAction) {
    const before = await db.exercise.findUnique({ where: { id: someExercise.id }, select: { status: true, updatedAt: true } });
    const r = await invokeServerAction(context, `/admin/exercicios/${someExercise.id}`, statusAction, [
      { kind: "exercise", id: someExercise.id, transition: "archive" },
    ]);
    actions.changeStatusAction = r.status;
    const afterRow = await db.exercise.findUnique({ where: { id: someExercise.id }, select: { status: true, updatedAt: true } });
    assert.equal(afterRow.status, "published", "uma pessoa sem permissão não pode arquivar conteúdo");
    assert.equal(afterRow.updatedAt.getTime(), before.updatedAt.getTime());
  }
  report.flow2 = { statuses, serverActionResponses: actions, actionsFound: Boolean(roleAction && statusAction) };
  await context.close();
});

// ---------------------------------------------------------------------------
// 3. Admin cria um exercício (rascunho) → publica → arquiva; a app só o mostra enquanto publicado
// ---------------------------------------------------------------------------

let adminStorage = null;

test("3. admin: criar exercício em rascunho, publicar e arquivar (visibilidade na app)", { timeout: 240_000 }, async () => {
  execFileSync("npm", ["run", "--silent", "admin:create", "--", admin.email, admin.name], {
    cwd: ROOT,
    env: { ...process.env, DATABASE_URL, ADMIN_PASSWORD: PASSWORD },
    stdio: "pipe",
  });
  const adminRow = await db.user.findUnique({ where: { email: admin.email }, select: { id: true, role: true } });
  assert.equal(adminRow?.role, "admin");
  admin.id = adminRow.id;

  const adminCtx = await newContext();
  const a = await adminCtx.newPage();
  await login(a, admin.email);
  await a.goto("/admin");
  await a.getByRole("heading", { level: 1 }).first().waitFor();
  assert.equal(await a.getByText("Não encontrámos esta página").count(), 0);

  // Controlo do fluxo 2: a mesma forma de invocar uma Server Action funciona com sessão de admin
  // (pedido inofensivo, recusado pela regra de negócio), por isso o 404 do não-admin vem da permissão.
  const roleAction = adminAction("setUserRoleAction");
  if (roleAction) {
    const r = await invokeServerAction(adminCtx, "/admin/pessoas", roleAction, [{ userId: admin.id, role: "user" }]);
    assert.equal(r.status, 200);
    assert.ok(r.body.includes("Não podes alterar o teu próprio papel"), "a ação devia correr para o admin");
    report.flow2control = { adminInvocationStatus: r.status };
  }

  // Navegar pelo backoffice até à primeira lição de Roblox e criar um exercício.
  await a.goto("/admin/passatempos");
  await a.getByRole("link", { name: HOBBY_NAME }).first().click();
  await a.waitForURL(/\/admin\/passatempos\/[^/]+$/);
  await a.getByRole("link", { name: firstLesson.title, exact: true }).first().click();
  await a.waitForURL(`**/admin/licoes/${firstLesson.id}`);
  await a.getByRole("link", { name: "Novo exercício" }).click();
  await a.waitForURL(`**/admin/licoes/${firstLesson.id}/novo-exercicio`);

  const title = `E2E exercício ${RUN}`;
  await a.getByLabel("Título", { exact: true }).fill(title);
  await a.getByLabel("Enunciado", { exact: true }).fill("Qual destes serviços guarda os scripts do servidor?");
  await a.getByLabel("Texto da opção A").fill("ServerScriptService (E2E)");
  await a.getByLabel("Texto da opção B").fill("StarterGui (E2E)");
  await a.getByLabel("Texto da opção C").fill("Lighting (E2E)");
  await a.getByLabel("Marcar opção A como certa").check();
  await a.getByLabel("Explicação", { exact: true }).fill("Os scripts do servidor ficam em ServerScriptService. Exercício criado pelo teste E2E.");
  await a.getByRole("button", { name: "Criar rascunho" }).click();
  await a.waitForURL(/\/admin\/exercicios\/[^/?]+$/, { timeout: 20_000 });
  const exerciseId = new URL(a.url()).pathname.split("/").pop();
  const created = await db.exercise.findUnique({ where: { id: exerciseId }, select: { status: true, lessonId: true, title: true } });
  assert.deepEqual(created, { status: "draft", lessonId: firstLesson.id, title });

  // A pessoa normal não vê o rascunho.
  const userCtx = await newContext({ storageState: learner.storage });
  const u = await userCtx.newPage();
  const lessonList = async () => {
    await u.goto(`/licoes/${firstLesson.id}`);
    const list = u.locator('section[aria-labelledby="lista-exercicios"]');
    await list.waitFor();
    return list.textContent();
  };
  assert.ok(!(await lessonList()).includes(title), "rascunho não pode aparecer na app");
  await u.goto(`/licoes/${firstLesson.id}?exercicio=${exerciseId}`);
  assert.equal(await u.getByRole("heading", { name: title }).count(), 0);

  // Publicar no backoffice → aparece na lição.
  await a.getByRole("button", { name: "Publicar" }).click();
  await waitFor(async () => (await db.exercise.findUnique({ where: { id: exerciseId } }))?.status === "published", {
    message: "exercício publicado",
  });
  await a.getByRole("button", { name: "Arquivar" }).waitFor();
  assert.ok((await lessonList()).includes(title), "exercício publicado devia aparecer na lição");
  await u.goto(`/licoes/${firstLesson.id}?exercicio=${exerciseId}`);
  await u.getByRole("heading", { level: 2, name: title }).waitFor();
  // A solução nunca vai para o browser.
  assert.ok(!(await u.content()).includes('"correct"'), "a resposta certa não pode ir no HTML");

  // Arquivar (com confirmação) → desaparece outra vez.
  await a.getByRole("button", { name: "Arquivar" }).click();
  await a.getByRole("alertdialog", { name: "Confirmar ação" }).getByRole("button", { name: "Confirmar" }).click();
  await waitFor(async () => (await db.exercise.findUnique({ where: { id: exerciseId } }))?.status === "archived", {
    message: "exercício arquivado",
  });
  await a.getByRole("button", { name: "Restaurar" }).waitFor();
  assert.ok(!(await lessonList()).includes(title), "exercício arquivado não pode aparecer na app");
  await u.goto(`/licoes/${firstLesson.id}?exercicio=${exerciseId}`);
  assert.equal(await u.getByRole("heading", { name: title }).count(), 0);

  report.flow3 = { exerciseId, title, transitions: "draft(hidden) → published(visible) → archived(hidden)" };
  adminStorage = await adminCtx.storageState();
  await userCtx.close();
  await adminCtx.close();
});

// ---------------------------------------------------------------------------
// 4. Exemplos não contam como atividade: contagens públicas iguais; exemplo só na secção de exemplos
// ---------------------------------------------------------------------------

let viewerStorage = null;

test("4. exemplos: publicar um exemplo não mexe nas métricas e só aparece em «Exemplos da equipa»", { timeout: 240_000 }, async () => {
  assert.ok(adminStorage, "precisa do admin do fluxo 3");
  viewer.id = await createUserInDb(viewer);
  const viewerCtx = await newContext();
  const v = await viewerCtx.newPage();
  await login(v, viewer.email);
  await onboard(v, OTHER_HOBBY_NAME);

  const adminCtx = await newContext({ storageState: adminStorage });
  const a = await adminCtx.newPage();

  const countsBefore = await exploreCounts(v);
  assert.ok(countsBefore[HOBBY_SLUG], "o cartão de Roblox devia aparecer em /explorar");
  const totalsBefore = await adminTotals(a);
  const dbBefore = { posts: await db.post.count(), attempts: await db.exerciseAttempt.count() };

  // Admin cria e publica um exemplo geral do passatempo.
  const title = `Exemplo E2E ${RUN}`;
  await a.goto("/admin/exemplos");
  await a.getByRole("link", { name: "Novo exemplo" }).click();
  await a.waitForURL("**/admin/exemplos/novo");
  await a.getByLabel("Título", { exact: true }).fill(title);
  await a.getByLabel("Texto", { exact: true }).fill("Um exemplo comentado pela equipa, criado pelo teste E2E.");
  const hobbySelect = a.getByLabel("Passatempo");
  const roblox = await hobbySelect.locator("option", { hasText: HOBBY_NAME }).getAttribute("value");
  await hobbySelect.selectOption(roblox);
  await a.getByRole("button", { name: "Criar rascunho" }).click();
  await a.waitForURL(/\/admin\/exemplos\/(?!novo)[^/?]+$/, { timeout: 20_000 });
  const exampleId = new URL(a.url()).pathname.split("/").pop();
  await a.getByRole("button", { name: "Publicar" }).click();
  await waitFor(async () => (await db.example.findUnique({ where: { id: exampleId } }))?.status === "published", {
    message: "exemplo publicado",
  });

  // Métricas públicas e do backoffice sem alterações.
  const countsAfter = await exploreCounts(v);
  assert.deepEqual(countsAfter, countsBefore, "as contagens de /explorar não podem mudar com exemplos");
  const totalsAfter = await adminTotals(a);
  assert.deepEqual(totalsAfter, totalsBefore, "os totais do backoffice não podem mudar com exemplos");
  assert.deepEqual({ posts: await db.post.count(), attempts: await db.exerciseAttempt.count() }, dbBefore);

  // O exemplo só aparece na secção de exemplos.
  await v.goto("/explorar");
  const examples = v.locator('section[aria-labelledby="exemplos"]');
  await examples.getByText(title).waitFor();
  assert.ok((await examples.textContent()).includes("Exemplo"));
  for (const id of ["descobrir", "criadores", "colaboracao"]) {
    const section = v.locator(`section[aria-labelledby="${id}"]`);
    if (await section.count()) assert.ok(!(await section.textContent()).includes(title), `exemplo não pode aparecer em #${id}`);
  }
  const community = await rawHtml(viewerCtx, "/comunidade");
  assert.equal(community.status, 200);
  assert.ok(!community.body.includes(title), "exemplo não pode aparecer no feed da comunidade");
  await v.goto(`/aprender/${HOBBY_SLUG}`);
  await v.locator('aside[aria-labelledby="exemplos-titulo"]').getByText(title).waitFor();

  report.flow4 = {
    exampleId,
    explorarBefore: countsBefore,
    explorarAfter: countsAfter,
    adminTotalsBefore: totalsBefore,
    adminTotalsAfter: totalsAfter,
  };
  viewerStorage = await viewerCtx.storageState();
  await adminCtx.close();
  await viewerCtx.close();
});

// ---------------------------------------------------------------------------
// 5. Privacidade: nenhum email de conta de teste aparece nas páginas públicas
// ---------------------------------------------------------------------------

test("5. privacidade: emails das contas de teste nunca aparecem nas páginas públicas", { timeout: 120_000 }, async () => {
  assert.ok(viewerStorage, "precisa da conta do fluxo 4");
  const context = await newContext({ storageState: viewerStorage });
  const page = await context.newPage();

  const emails = [learner.email, viewer.email, admin.email].filter(Boolean);
  const pages = ["/explorar", "/comunidade", "/grupo", `/perfil/${learner.id}`, `/perfil/${admin.id}`, `/perfil/${viewer.id}`, `/aprender/${HOBBY_SLUG}`];
  await page.goto("/explorar");
  const challengeLinks = await page.locator("a[href^='/desafios/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
  pages.push(...challengeLinks);
  if (challengeLinks.length === 0) {
    const challenge = await db.challenge.findFirst({ select: { slug: true } });
    if (challenge) pages.push(`/desafios/${challenge.slug}`);
  }

  const statuses = {};
  for (const p of pages) {
    const raw = await rawHtml(context, p);
    statuses[p] = raw.status;
    await page.goto(p);
    const rendered = await page.content();
    for (const html of [raw.body, rendered]) {
      for (const email of emails) assert.ok(!html.includes(email), `${p} expõe ${email}`);
      assert.ok(!html.includes(`@${EMAIL_DOMAIN}`), `${p} expõe um email de teste`);
    }
  }
  report.flow5 = { checked: statuses };
  await context.close();
});

// ---------------------------------------------------------------------------
// 6. Assistente: no telemóvel, abrir a ajuda e pedir uma pista (uma só chamada real)
// ---------------------------------------------------------------------------

test("6. assistente (telemóvel 390×844): pedir pista mostra espera e depois resposta ou erro claro", { timeout: 150_000 }, async () => {
  assert.ok(learner.storage, "precisa da conta do fluxo 1");
  const context = await newContext({ ...MOBILE, storageState: learner.storage });
  const page = await context.newPage();
  const ex = firstLesson.exercises[1];
  await page.goto(`/licoes/${firstLesson.id}?exercicio=${ex.id}`);
  await page.getByRole("heading", { level: 2, name: ex.title }).waitFor();

  // No telemóvel o painel de ajuda está fechado e abre como folha inferior.
  const panel = page.locator("#painel-ajuda");
  assert.equal(await panel.isVisible(), false);
  const helpButton = page.getByRole("button", { name: "Ajuda", exact: true });
  await helpButton.click();
  await panel.waitFor({ state: "visible" });
  assert.equal(await helpButton.getAttribute("aria-expanded"), "true");
  const box = await panel.boundingBox();
  assert.ok(box && box.width <= 390 + 1, "a folha de ajuda cabe no ecrã do telemóvel");

  const unavailableCard = panel.getByRole("heading", { name: "Assistente IA indisponível" });
  if (await unavailableCard.count()) {
    report.flow6 = { outcome: "unavailable (AI disabled on server: card shown, no call made)" };
    await context.close();
    return;
  }

  // Observa o estado de espera/streaming mesmo que seja breve.
  await page.evaluate(() => {
    window.__assistant = { waiting: false, streaming: false };
    const check = () => {
      const log = document.querySelector('ol[aria-label="Respostas do assistente"]');
      if (!log) return;
      if (log.textContent.includes("A preparar a resposta")) window.__assistant.waiting = true;
      if (log.querySelector('[aria-busy="true"]')) window.__assistant.streaming = true;
    };
    new MutationObserver(check).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
  });

  const hint = panel.getByRole("button", { name: "Dá-me uma pista" });
  assert.equal(await hint.isEnabled(), true);
  await hint.click();
  // Durante o pedido: botões bloqueados e indicador de espera.
  await page.waitForFunction(() => window.__assistant.waiting || window.__assistant.streaming, null, { timeout: 10_000 });

  const log = panel.locator('ol[aria-label="Respostas do assistente"]');
  const outcome = await waitFor(
    async () => {
      if (await panel.getByRole("heading", { name: "Assistente IA indisponível" }).count()) return "unavailable";
      if (await log.locator('[aria-busy="true"]').count()) return null;
      if (await log.getByRole("alert").count()) return "error";
      const bubble = log.locator('[aria-busy="false"]').last();
      if (!(await bubble.count())) return null;
      const text = (await bubble.textContent()) ?? "";
      if (text.includes("Pedido cancelado") || text.includes("não pode responder")) return "refused/stopped";
      return text.replace("Assistente:", "").trim().length > 0 ? "answer" : null;
    },
    { timeout: 120_000, interval: 500, message: "fim da resposta do assistente" },
  );
  const seen = await page.evaluate(() => window.__assistant);
  const finalText = outcome === "answer" || outcome === "error" ? ((await log.locator("li").last().textContent()) ?? "") : "";
  if (outcome === "error") assert.ok(finalText.trim().length > 0, "o erro deve ser explicado");
  if (outcome === "answer") {
    assert.ok(finalText.length > 40, "a resposta devia ter texto");
    // Só uma chamada: o pedido em curso terminou e os botões voltam ao normal.
    await panel.getByRole("button", { name: "Dá-me uma pista" }).waitFor();
  }
  report.flow6 = {
    outcome,
    sawWaitingState: seen.waiting,
    sawBusyState: seen.streaming,
    hintBadge: (await log.getByText(/Pista \d/).count()) > 0,
    excerpt: finalText.replace(/\s+/g, " ").slice(0, 160),
  };
  assert.ok(seen.waiting || seen.streaming, "devia haver um estado visível de espera/streaming");
  assert.ok(["answer", "error", "unavailable"].includes(outcome), `resultado inesperado: ${outcome}`);
  await context.close();
});

// ---------------------------------------------------------------------------
// 7. prefers-reduced-motion: animações a zero
// ---------------------------------------------------------------------------

test("7. prefers-reduced-motion: as animações da lição ficam com duração 0", { timeout: 60_000 }, async () => {
  assert.ok(learner.storage, "precisa da conta do fluxo 1");
  const read = async (reducedMotion) => {
    const context = await newContext({ storageState: learner.storage, reducedMotion });
    const page = await context.newPage();
    await page.goto(`/licoes/${firstLesson.id}`);
    const intro = page.locator(".motion-slide-up").first();
    await intro.waitFor();
    const styles = await intro.evaluate((el) => {
      const s = getComputedStyle(el);
      return { animationName: s.animationName, animationDuration: s.animationDuration };
    });
    const press = await page.locator(".motion-press").first().evaluate((el) => getComputedStyle(el).transitionDuration);
    const matches = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
    await context.close();
    return { ...styles, pressTransition: press, matches };
  };

  const normal = await read("no-preference");
  const reduced = await read("reduce");
  assert.equal(normal.matches, false);
  assert.ok(parseFloat(normal.animationDuration) > 0, `sem preferência a animação devia existir (${normal.animationDuration})`);
  assert.equal(reduced.matches, true);
  assert.equal(parseFloat(reduced.animationDuration), 0, `com reduce a duração devia ser 0 (${reduced.animationDuration})`);
  assert.equal(reduced.animationName, "none");
  assert.ok(reduced.pressTransition.split(",").every((d) => parseFloat(d) === 0), `transições devem ser 0 (${reduced.pressTransition})`);
  report.flow7 = { normal, reduced };
});
