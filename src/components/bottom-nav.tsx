"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/inicio", label: "Início", emoji: "🏠" },
  { href: "/explorar", label: "Explorar", emoji: "🧭" },
  { href: "/crescer", label: "Crescer", emoji: "📈" },
  { href: "/comunidade", label: "Comunidade", emoji: "💬" },
  { href: "/minha-seed", label: "A Minha Seed", emoji: "🪴" },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-line bg-cream/95 backdrop-blur pb-safe"
    >
      {/* Cinco colunas iguais: o texto encolhe com o ecrã e "A Minha Seed" pode ir para duas linhas,
          para que nenhum rótulo invada a coluna vizinha (360 px e 320 px incluídos). */}
      <ul className="mx-auto grid max-w-[480px] grid-cols-5 gap-x-0.5 px-1 pt-2">
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href} className="min-w-0">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full min-w-0 flex-col items-center gap-0.5 rounded-2xl px-0.5 py-2 text-[clamp(9.5px,2.85vw,12px)] leading-tight transition focus-visible:outline-2 focus-visible:outline-leaf",
                  active ? "bg-leaf-soft font-semibold text-leaf-dark" : "font-medium text-muted hover:text-ink",
                )}
              >
                <span className="text-[22px] leading-none" aria-hidden>
                  {tab.emoji}
                </span>
                <span className="max-w-full text-center text-balance">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
