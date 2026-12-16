"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { MAIN_NAV, isNavActive } from "@/components/shell/nav-items";

/**
 * Navegação inferior (telemóvel e tablet). Em desktop (lg+) a barra lateral substitui-a.
 * Cinco colunas iguais; o ícone fica numa "pílula" que indica a secção ativa e o rótulo fica
 * por baixo, com tamanho mínimo legível. Em ecrãs muito estreitos o rótulo pode ir para duas
 * linhas, mas nunca invade a coluna vizinha (testado a 320 e 360 px).
 */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 pb-safe pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-mobile grid-cols-5 px-0.5 pt-1.5">
        {MAIN_NAV.map((tab) => {
          const active = isNavActive(pathname, tab.href);
          return (
            <li key={tab.href} className="min-w-0">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex h-full min-w-0 flex-col items-center gap-1 rounded-2xl pt-1 pb-1.5 text-[clamp(10px,3vw,12.5px)] leading-[1.15] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-leaf",
                  "motion-press",
                  active ? "font-semibold text-leaf-dark" : "font-medium text-muted hover:text-ink",
                )}
              >
                <span className="relative flex h-8 w-full max-w-14 items-center justify-center">
                  <span aria-hidden className="motion-indicator absolute inset-0 rounded-full bg-leaf-soft" />
                  <span aria-hidden className="relative text-[21px] leading-none">
                    {tab.emoji}
                  </span>
                </span>
                <span className="max-w-full text-center text-balance break-words">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
