import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthShell } from "../entrar/auth-shell";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Criar conta" };

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <AuthShell
      title="Vamos plantar a tua semente"
      subtitle="Cria a tua conta e resolve o primeiro desafio em poucos minutos."
      footer={
        <>
          <p>
            Já tens conta?{" "}
            <Link href="/entrar" className="font-semibold text-leaf underline-offset-2 hover:underline">
              Entrar
            </Link>
          </p>
          <p className="mt-3 text-[13px]">
            Ao criares conta, aceitas os{" "}
            <Link href="/termos" className="underline underline-offset-2 hover:text-ink">
              Termos
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" className="underline underline-offset-2 hover:text-ink">
              Política de Privacidade
            </Link>
            .
          </p>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
