import type { ReactNode } from "react";
import { Mascot } from "@/components/mascot";

/** Ecrã de recurso (página não encontrada, erro inesperado): mascote, título e ações. Serve servidor e cliente. */
export function FallbackScreen({
  title,
  children,
  actions,
  mood = "happy",
}: {
  title: string;
  children: ReactNode;
  actions: ReactNode;
  mood?: "happy" | "sleepy";
}) {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-[480px] flex-col items-center justify-center px-5 py-12 text-center">
      <Mascot size={120} mood={mood} animated />
      <h1 className="mt-6 text-[28px] leading-[1.15] font-bold tracking-tight text-ink">{title}</h1>
      <div className="mt-3 max-w-[340px] text-[16px] leading-snug text-muted">{children}</div>
      <div className="mt-8 flex w-full max-w-[340px] flex-col gap-3">{actions}</div>
    </div>
  );
}
