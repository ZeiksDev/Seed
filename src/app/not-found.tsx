import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";
import { FallbackScreen } from "@/components/fallback-screen";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-cream">
      <FallbackScreen
        title="Não encontrámos esta página"
        mood="sleepy"
        actions={<ButtonLink href="/inicio">Voltar ao início</ButtonLink>}
      >
        Pode ter sido apagada, ser só tua, ou o link não estar completo. Não faz mal — voltamos ao teu início?
      </FallbackScreen>
    </div>
  );
}
