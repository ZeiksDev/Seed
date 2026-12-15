import type { ReactNode } from "react";
import { BackButton } from "@/components/ui";
import { Mascot } from "@/components/mascot";

/** Moldura comum a Entrar e Registar: fundo creme, mascote e título grande. */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="min-h-dvh bg-gradient-to-b from-leaf-mist via-cream to-cream">
      <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-5 pt-[max(env(safe-area-inset-top),0.5rem)] pb-safe">
        <div className="flex items-center pt-4 pb-2">
          <BackButton href="/" label="Voltar às boas-vindas" />
        </div>
        <div className="mt-2 flex flex-col items-center text-center">
          <Mascot size={88} animated />
          <h1 className="mt-4 text-[30px] leading-[1.12] font-bold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-[16px] text-muted leading-snug">{subtitle}</p>
        </div>
        <div className="mt-7 flex-1">{children}</div>
        <div className="py-6 text-center text-[15px] text-muted">{footer}</div>
      </main>
    </div>
  );
}
