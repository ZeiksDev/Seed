import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";
import { StatusScreen } from "@/components/shell/status-screen";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false } };

export default async function NotFound() {
  const user = await getCurrentUser();
  return (
    <StatusScreen
      eyebrow="Erro 404"
      title="Não encontrámos esta página"
      mood="sleepy"
      fullScreen
      actions={
        user ? (
          <>
            <ButtonLink href="/inicio">Voltar ao início</ButtonLink>
            <ButtonLink href="/explorar" variant="secondary">
              Explorar passatempos
            </ButtonLink>
          </>
        ) : (
          <>
            <ButtonLink href="/">Ir para a página inicial</ButtonLink>
            <ButtonLink href="/entrar" variant="secondary">
              Entrar
            </ButtonLink>
          </>
        )
      }
    >
      Pode ter sido apagada, ser privada ou o link não estar completo. Não faz mal — escolhe por onde continuar.
    </StatusScreen>
  );
}
