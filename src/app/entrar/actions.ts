"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, hashPassword, loginReturnPath, verifyPassword } from "@/lib/auth";
import { clientIp, rateLimit, rateLimitMessage, resetRateLimit, slowDownWhenOver } from "@/lib/rate-limit";

export type LoginState = { error?: string; email?: string };

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Indica um email válido.")),
  password: z.string().min(1, "Escreve a tua palavra-passe.").max(200, "Email ou palavra-passe incorretos."),
});

const INVALID = "Email ou palavra-passe incorretos.";

// Hash fictício para que o tempo de resposta não revele se o email existe.
let dummyHash: Promise<string> | null = null;
function getDummyHash() {
  dummyHash ??= hashPassword("seed-dummy-password-for-timing");
  return dummyHash;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = String(formData.get("email") ?? "").slice(0, 200);
  const parsed = loginSchema.safeParse({ email: rawEmail, password: formData.get("password") ?? "" });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? INVALID, email: rawEmail };
  }
  const { email, password } = parsed.data;

  // Limites que recusam: por conta (só o email — não pode ser contornado mudando de IP) e por IP
  // (endereço do socket, ou o do proxy de confiança; ver `clientIp`).
  // Não há teto global que recuse: qualquer pessoa o podia esgotar e impedir toda a gente de entrar.
  const ip = await clientIp();
  const accountKey = `login-account:${email}`;
  const checks = [rateLimit(accountKey, 10, 15 * 60 * 1000), rateLimit(`login-ip:${ip}`, 50, 10 * 60 * 1000)];
  const blocked = checks.filter((c) => !c.ok);
  if (blocked.length > 0) {
    return { error: rateLimitMessage(Math.max(...blocked.map((c) => c.retryAfterSec))), email };
  }

  const user = await db.user.findUnique({ where: { email } });
  const valid = user ? await verifyPassword(password, user.passwordHash) : (await verifyPassword(password, await getDummyHash()), false);
  if (!user || !valid) {
    // Só as falhas contam para o teto global, e acima dele a resposta fica mais lenta (não é recusada):
    // quem acerta na palavra-passe nunca espera.
    await slowDownWhenOver("login-failures-global", 600, 10 * 60 * 1000);
    return { error: INVALID, email };
  }

  resetRateLimit(accountKey);
  await createSession(user.id);
  // Volta à página que a pessoa tinha pedido (ex.: um link partilhado na comunidade).
  redirect(user.onboardedAt ? (loginReturnPath(formData.get("voltar")) ?? "/") : "/onboarding");
}
