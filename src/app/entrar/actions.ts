"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, hashPassword, verifyPassword } from "@/lib/auth";
import { clientIp, rateLimit, rateLimitMessage, resetRateLimit } from "@/lib/rate-limit";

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

  const ip = await clientIp();
  const key = `login:${email}:${ip}`;
  const perIp = rateLimit(`login-ip:${ip}`, 50, 10 * 60 * 1000);
  const perAccount = rateLimit(key, 10, 10 * 60 * 1000);
  if (!perIp.ok || !perAccount.ok) {
    return { error: rateLimitMessage(Math.max(perIp.retryAfterSec, perAccount.retryAfterSec)), email };
  }

  const user = await db.user.findUnique({ where: { email } });
  const valid = user ? await verifyPassword(password, user.passwordHash) : (await verifyPassword(password, await getDummyHash()), false);
  if (!user || !valid) return { error: INVALID, email };

  resetRateLimit(key);
  await createSession(user.id);
  redirect(user.onboardedAt ? "/" : "/onboarding");
}
