import type { ReactNode } from "react";

/** Zona fixa no fundo do ecrã para a ação principal (como no protótipo). */
export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20">
      <div className="pointer-events-auto mx-auto max-w-[480px] bg-gradient-to-t from-cream from-70% to-cream/0 px-5 pt-6 pb-safe">
        <div className="space-y-2">{children}</div>
      </div>
    </div>
  );
}
