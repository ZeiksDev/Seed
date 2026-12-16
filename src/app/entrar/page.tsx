import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, loginReturnPath } from "@/lib/auth";
import { AuthShell } from "./auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage(props: PageProps<"/entrar">) {
  const { voltar: raw } = await props.searchParams;
  const voltar = loginReturnPath(Array.isArray(raw) ? raw[0] : raw);
  if (await getCurrentUser()) redirect(voltar ?? "/");
  return (
    <AuthShell
      title="Que bom ver-te!"
      subtitle="Entra para continuares as tuas lições ao teu ritmo."
      footer={
        <>
          Ainda não tens conta?{" "}
          <Link href="/registar" className="font-semibold text-leaf underline-offset-2 hover:underline">
            Criar conta
          </Link>
        </>
      }
    >
      <LoginForm voltar={voltar} />
    </AuthShell>
  );
}
