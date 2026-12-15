import type { ReactNode } from "react";
import Link from "next/link";
import { BackButton } from "@/components/ui";

export type LegalSection = { title: string; body: ReactNode };

/** Página de texto legal simples, acessível sem sessão. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: ReactNode; sections: LegalSection[] }) {
  return (
    <main className="mx-auto max-w-[480px] px-5 pb-12 pt-[max(env(safe-area-inset-top),0.5rem)]">
      <div className="flex items-center gap-3 pt-4 pb-2">
        <BackButton href="/" label="Voltar ao início" />
      </div>
      <h1 className="mt-4 text-[32px] leading-[1.12] font-bold tracking-tight text-ink">{title}</h1>
      <p className="mt-2 text-sm text-muted">Última atualização: {updated}</p>
      <div className="mt-5 text-[16px] leading-relaxed text-ink-soft">{intro}</div>
      <div className="mt-6 space-y-6">
        {sections.map((s, i) => (
          <section key={s.title} className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-[17px] font-bold text-ink">
              {i + 1}. {s.title}
            </h2>
            <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-ink-soft">{s.body}</div>
          </section>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        <Link href="/termos" className="underline underline-offset-2 hover:text-ink">
          Termos de Utilização
        </Link>{" "}
        ·{" "}
        <Link href="/privacidade" className="underline underline-offset-2 hover:text-ink">
          Política de Privacidade
        </Link>
      </p>
    </main>
  );
}
