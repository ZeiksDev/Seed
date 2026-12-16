import type { ReactNode } from "react";
import { Mascot } from "@/components/mascot";
import { cn } from "@/lib/cn";

/**
 * Ecrã de estado (página não encontrada, erro inesperado): mascote, título, explicação e ações.
 * Serve componentes de servidor e de cliente. `fullScreen` para quando não há layout à volta
 * (raiz da app); sem ele, ocupa o espaço da coluna de conteúdo (ex.: dentro das 5 secções).
 */
export function StatusScreen({
  eyebrow,
  title,
  children,
  actions,
  footnote,
  mood = "happy",
  fullScreen = false,
}: {
  eyebrow?: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
  footnote?: ReactNode;
  mood?: "happy" | "sleepy";
  fullScreen?: boolean;
}) {
  return (
    <div
      className={cn(
        "motion-fade-in mx-auto flex w-full max-w-mobile flex-col items-center justify-center px-5 text-center",
        fullScreen ? "min-h-dvh pt-[max(env(safe-area-inset-top),2.5rem)] pb-safe" : "min-h-[65dvh] py-12",
      )}
    >
      <div aria-hidden className="rounded-full bg-leaf-mist p-4">
        <Mascot size={104} mood={mood} animated />
      </div>
      {eyebrow && <p className="mt-6 text-caption font-bold tracking-wide text-muted uppercase">{eyebrow}</p>}
      <h1 className={cn("text-display font-bold text-ink", eyebrow ? "mt-2" : "mt-6")}>{title}</h1>
      <div className="mt-3 max-w-[22rem] text-lead text-muted">{children}</div>
      <div className="mt-8 flex w-full max-w-[22rem] flex-col gap-3">{actions}</div>
      {footnote && <p className="mt-6 text-caption text-muted">{footnote}</p>}
    </div>
  );
}
