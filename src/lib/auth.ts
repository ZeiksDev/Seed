import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";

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

/** Exige sessão; redireciona para /entrar caso contrário. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  return user;
}

/** Exige sessão e onboarding concluído. */
export async function requireOnboardedUser() {
  const user = await requireUser();
  if (!user.onboardedAt) redirect("/onboarding");
  return user;
}

/** Dias de ausência a partir dos quais mostramos o ecrã "O Regresso". */
export const RETURN_AFTER_DAYS = 21;

/** True se a pessoa voltou depois de uma ausência longa e ainda não viu as boas-vindas. */
export function shouldWelcomeBack(user: CurrentUser) {
  if (!user.onboardedAt || !user.previousSeenAt) return false;
  const gap = user.lastSeenAt.getTime() - user.previousSeenAt.getTime();
  if (gap < RETURN_AFTER_DAYS * 24 * 60 * 60 * 1000) return false;
  return !user.welcomedBackAt || user.welcomedBackAt < user.previousSeenAt;
}
