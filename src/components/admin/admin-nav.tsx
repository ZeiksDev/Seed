"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, BookOpen, LayoutDashboard, Lightbulb, Users } from "lucide-react";
import { cn } from "@/lib/cn";

const SECTIONS = [
  { href: "/admin", label: "Painel", icon: LayoutDashboard, match: (p: string) => p === "/admin" },
  {
    href: "/admin/passatempos",
    label: "Passatempos",
    icon: BookOpen,
    match: (p: string) => /^\/admin\/(passatempos|licoes|exercicios|preview)(\/|$)/.test(p),
  },
  { href: "/admin/exemplos", label: "Exemplos", icon: Lightbulb, match: (p: string) => p.startsWith("/admin/exemplos") },
  { href: "/admin/pessoas", label: "Pessoas", icon: Users, match: (p: string) => p.startsWith("/admin/pessoas") },
] as const;

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

/** Barra lateral (desktop). */
export function AdminSidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-line lg:bg-cream-dark/30">
      <div className="sticky top-0 flex h-dvh flex-col px-4 py-6">
        <Link href="/admin" className={cn("mb-8 flex items-center gap-2 rounded-xl px-2", focus)}>
          <span className="text-2xl" aria-hidden>
            🌱
          </span>
          <span>
            <span className="block text-[17px] font-bold text-ink leading-tight">Seed</span>
            <span className="block text-[13px] font-semibold text-muted">Backoffice</span>
          </span>
        </Link>
        <nav aria-label="Backoffice">
          <ul className="space-y-1">
            {SECTIONS.map((s) => {
              const active = s.match(pathname);
              const Icon = s.icon;
              return (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition",
                      active ? "bg-leaf-soft font-semibold text-leaf-dark" : "font-medium text-ink-soft hover:bg-white",
                      focus,
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden />
                    {s.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto space-y-3">
          <p className="px-3 text-[13px] text-muted">
            Sessão de <span className="font-semibold text-ink-soft">{userName}</span>
          </p>
          <Link
            href="/inicio"
            className={cn("flex items-center gap-2 rounded-xl px-3 py-2.5 text-[15px] font-medium text-leaf hover:bg-leaf-mist", focus)}
          >
            <ArrowLeft className="size-4" aria-hidden />
            Voltar à app
          </Link>
        </div>
      </div>
    </aside>
  );
}

/** Navegação de topo (telemóvel e tablet). */
export function AdminTopNav() {
  const pathname = usePathname();
  return (
    <div className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="flex items-center justify-between gap-3 px-4 pt-3">
        <Link href="/admin" className={cn("flex items-center gap-2 rounded-lg", focus)}>
          <span className="text-xl" aria-hidden>
            🌱
          </span>
          <span className="text-[16px] font-bold text-ink">
            Seed <span className="font-semibold text-muted">· Backoffice</span>
          </span>
        </Link>
        <Link href="/inicio" className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[14px] font-semibold text-leaf hover:bg-leaf-mist", focus)}>
          <ArrowLeft className="size-4" aria-hidden />
          App
        </Link>
      </div>
      <nav aria-label="Backoffice" className="no-scrollbar overflow-x-auto">
        <ul className="flex gap-1.5 px-4 py-2.5">
          {SECTIONS.map((s) => {
            const active = s.match(pathname);
            const Icon = s.icon;
            return (
              <li key={s.href} className="shrink-0">
                <Link
                  href={s.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[14px] transition",
                    active ? "border-leaf bg-leaf font-semibold text-white" : "border-line bg-white font-medium text-ink hover:border-leaf/40",
                    focus,
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {s.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
