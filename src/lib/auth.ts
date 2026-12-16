import "server-only";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { safeReturnPath } from "./safe-path";

const SESSION_COOKIE = "seed_session";
const SESSION_DAYS = 60;
// Atualiza lastSeenAt no máximo uma vez a cada 10 minutos
const SEEN_UPDATE_MS = 10 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

/** Cria sessão e define o cookie. Usar apenas em Server Actions / Route Handlers. */
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

/** Termina a sessão atual. Usar apenas em Server Actions / Route Handlers. */
export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  store.delete(SESSION_COOKIE);
}

/** Utilizador da sessão atual (memoizado por pedido) ou null. */
export const getCurrentUser = cache(async () => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) return null;

  const user = session.user;
  const now = Date.now();
  if (now - user.lastSeenAt.getTime() > SEEN_UPDATE_MS) {
    const data = { previousSeenAt: user.lastSeenAt, lastSeenAt: new Date(now) };
    await db.user.update({ where: { id: user.id }, data });
    return { ...user, ...data };
  }
  return user;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Caminhos para onde não faz sentido voltar depois de entrar. */
const NO_RETURN = /^\/(?:entrar|registar|onboarding)?(?:[/?#]|$)/;

/** Caminho de regresso validado (ex.: de `?voltar=`), ou null. Nunca aponta para fora da app. */
export function loginReturnPath(value: unknown): string | null {
  const path = safeReturnPath(value);
  return path && !NO_RETURN.test(path) ? path : null;
}

/** /entrar com `?voltar=<página pedida>` (o caminho chega pelo cabeçalho definido em `src/proxy.ts`). */
async function loginUrl() {
  const requested = loginReturnPath((await headers()).get("x-seed-path"));
  return requested ? `/entrar?voltar=${encodeURIComponent(requested)}` : "/entrar";
}

/** Exige sessão; redireciona para /entrar (guardando a página pedida) caso contrário. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect(await loginUrl());
  return user;
}

/** Exige sessão e onboarding concluído. */
export async function requireOnboardedUser() {
  const user = await requireUser();
  if (!user.onboardedAt) redirect("/onboarding");
  return user;
}

/** Papel de administrador. A verificação é feita sempre no servidor, a partir da base de dados. */
export function isAdmin(user: { role: string } | null | undefined): boolean {
  return user?.role === "admin";
}

/**
 * Exige sessão de administrador. Sem sessão → /entrar; sessão sem permissão → 404
 * (não revelamos a existência do painel a quem não tem acesso).
 */
export async function requireAdmin() {
  const user = await requireUser();
  if (!isAdmin(user)) notFound();
  return user;
}

/** Dias de ausência a partir dos quais mostramos o ecrã "O Regresso". */
export const RETURN_AFTER_DAYS = 21;

/** True se a pessoa voltou depois de uma ausência longa e ainda não viu as boas-vindas. */
export function shouldWelcomeBack(user: CurrentUser) {
  if (!user.onboardedAt || !user.previousSeenAt) return false;
  const gap = user.lastSeenAt.getTime() - user.previousSeenAt.getTime();
  if (gap < RETURN_AFTER_DAYS * 24 * 60 * 60 * 1000) return false;
  // Compara com o momento deste regresso (lastSeenAt), não com a visita anterior: se a última
  // visita depois de umas boas-vindas durou menos de SEEN_UPDATE_MS, previousSeenAt fica *antes*
  // de welcomedBackAt e o ecrã seria saltado. Logo depois das boas-vindas, welcomedBackAt > lastSeenAt.
  return !user.welcomedBackAt || user.welcomedBackAt < user.lastSeenAt;
}
