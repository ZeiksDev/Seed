import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthShell } from "./auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <AuthShell
      title="Que bom ver-te!"
      subtitle="Entra para continuares ao teu ritmo."
      footer={
        <>
          Ainda não tens conta?{" "}
          <Link href="/registar" className="font-semibold text-leaf underline-offset-2 hover:underline">
            Criar conta
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
