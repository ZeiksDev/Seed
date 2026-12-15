"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { clientIp, rateLimit, rateLimitMessage, slowDownWhenOver } from "@/lib/rate-limit";

export type RegisterField = "name" | "email" | "password" | "confirm";
export type RegisterState = {
  error?: string;
  fieldErrors?: Partial<Record<RegisterField, string>>;
  values?: { name: string; email: string };
};

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Diz-nos como te chamas.").max(60, "O nome pode ter no máximo 60 caracteres."),
    email: z.string().trim().toLowerCase().max(200, "Email demasiado longo.").pipe(z.email("Indica um email válido.")),
    password: z
      .string()
      .min(8, "A palavra-passe precisa de pelo menos 8 caracteres.")
      .max(200, "A palavra-passe pode ter no máximo 200 caracteres."),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "As palavras-passe não coincidem." });

const DUPLICATE = "Já existe uma conta com este email. Queres entrar?";

export async function register(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  };
  const values = { name: raw.name.slice(0, 60), email: raw.email.slice(0, 200) };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: RegisterState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as RegisterField | undefined;
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { fieldErrors, values };
  }
  const { name, email, password } = parsed.data;

  // Por IP (endereço do socket, ou o do proxy de confiança — o cliente não o consegue falsificar).
  // O teto global não recusa ninguém (podia ser esgotado por um só cliente): acima dele, só atrasa.
  const ip = await clientIp();
  const perIp = rateLimit(`register-ip:${ip}`, 10, 60 * 60 * 1000);
  if (!perIp.ok) return { error: rateLimitMessage(perIp.retryAfterSec), values };
  await slowDownWhenOver("register-global", 200, 60 * 60 * 1000);

  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) return { fieldErrors: { email: DUPLICATE }, values };

  let userId: string;
  try {
    const user = await db.user.create({
      data: { name, email, passwordHash: await hashPassword(password) },
      select: { id: true },
    });
    userId = user.id;
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { fieldErrors: { email: DUPLICATE }, values };
    }
    return { error: "Não conseguimos criar a conta agora. Tenta outra vez daqui a pouco.", values };
  }

  await createSession(userId);
  redirect("/onboarding");
}
