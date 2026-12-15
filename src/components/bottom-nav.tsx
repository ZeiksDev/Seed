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
      <ul className="mx-auto grid max-w-[480px] grid-cols-5 px-2 pt-2">
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[12px] font-medium transition",
                  active ? "bg-leaf-soft text-leaf font-bold" : "text-muted hover:text-ink",
                )}
              >
                <span className="text-[22px] leading-none" aria-hidden>
                  {tab.emoji}
                </span>
                <span className="whitespace-nowrap">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
