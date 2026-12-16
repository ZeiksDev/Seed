"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, hashPassword, loginReturnPath, verifyPassword } from "@/lib/auth";
import { clientIp, ipRateKey, rateLimit, rateLimitMessage, resetRateLimit, slowDownWhenOver } from "@/lib/rate-limit";

export type LoginState = { error?: string; email?: string };

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Indica um email válido.")),
  password: z.string().min(1, "Escreve a tua palavra-passe.").max(200, "Email ou palavra-passe incorretos."),
});

const INVALID = "Email ou palavra-passe incorretos.";

/** Falhas permitidas por conta + IP antes de recusar (só as falhas contam). */
const LOGIN_FAILURE_LIMIT = 10;
const LOGIN_FAILURE_WINDOW_MS = 15 * 60 * 1000;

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

  // Limites que recusam:
  // - por IP (endereço do socket, ou o do proxy de confiança; ver `clientIp`): conta todas as tentativas;
  // - por conta + IP: conta só as FALHAS. Ligar o IP à conta impede que alguém, a partir de outro endereço,
  //   esgote o limite e deixe a dona da conta sem conseguir entrar.
  // Quem tenta adivinhar a partir de vários IPs fica limitado pelo limite "suave" por conta (respostas mais
  // lentas, nunca recusa) e pelo limite por IP. Não há teto global que recuse: qualquer pessoa o podia
  // esgotar e impedir toda a gente de entrar.
  const ip = ipRateKey(await clientIp());
  const failureKey = `login-fail:${email}|${ip}`;
  const accountSlowKey = `login-fail-account:${email}`;
  // Os contadores são incrementados aqui, antes de qualquer `await`, para que pedidos em paralelo não passem
  // todos (o de falhas volta a zero quando a palavra-passe está certa).
  const checks = [rateLimit(`login-ip:${ip}`, 50, 10 * 60 * 1000), rateLimit(failureKey, LOGIN_FAILURE_LIMIT, LOGIN_FAILURE_WINDOW_MS)];
  const blocked = checks.filter((c) => !c.ok);
  if (blocked.length > 0) {
    return { error: rateLimitMessage(Math.max(...blocked.map((c) => c.retryAfterSec))), email };
  }

  const user = await db.user.findUnique({ where: { email } });
  const valid = user ? await verifyPassword(password, user.passwordHash) : (await verifyPassword(password, await getDummyHash()), false);
  if (!user || !valid) {
    // Só as falhas contam (a mesma resposta exista ou não o email). Acima dos tetos "suaves" (por conta e
    // global) a resposta fica mais lenta, mas não é recusada: quem acerta na palavra-passe nunca espera.
    await slowDownWhenOver(accountSlowKey, 20, LOGIN_FAILURE_WINDOW_MS);
    await slowDownWhenOver("login-failures-global", 600, 10 * 60 * 1000);
    return { error: INVALID, email };
  }

  resetRateLimit(failureKey);
  await createSession(user.id);
  // Volta à página que a pessoa tinha pedido (ex.: um link partilhado na comunidade).
  redirect(user.onboardedAt ? (loginReturnPath(formData.get("voltar")) ?? "/") : "/onboarding");
}
