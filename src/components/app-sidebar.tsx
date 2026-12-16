"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Settings, ShieldCheck, Sparkles } from "lucide-react";
import { Avatar, ButtonLink } from "@/components/ui";
import { MAIN_NAV, isNavActive } from "@/components/shell/nav-items";
import { cn } from "@/lib/cn";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

const itemClass =
  "motion-press group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-small";

function itemState(active: boolean) {
  return active ? "bg-leaf-soft font-semibold text-leaf-dark" : "font-medium text-ink-soft hover:bg-white hover:text-ink";
}

/** Indicador da secção ativa: pequena barra à esquerda que cresce ao ativar (instantânea com "reduzir movimento"). */
function ActiveBar() {
  return <span aria-hidden className="motion-indicator absolute top-2 bottom-2 -left-1 w-1 rounded-full bg-leaf" />;
}

export type AppSidebarProps = {
  /** Calculado no servidor com `isAdmin(user)` — aqui só decide se o atalho aparece. */
  showAdmin: boolean;
  unreadNotifications: number;
  user: { name: string; avatarColor: string };
};

/**
 * Navegação lateral das 5 secções em desktop (lg+). Inclui o atalho "Começar", notificações,
 * definições e, só para administradores, o Backoffice. Notificações, definições e Backoffice abrem
 * fora deste grupo (ecrãs de foco / backoffice), por isso nunca ficam marcados como ativos aqui.
 */
export function AppSidebar({ showAdmin, unreadNotifications, user }: AppSidebarProps) {
  const pathname = usePathname();
  const unreadLabel = unreadNotifications > 9 ? "9+" : String(unreadNotifications);

  return (
    <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:border-r lg:border-line xl:w-72">
      <div className="sticky top-0 flex h-dvh flex-col gap-6 overflow-y-auto px-4 pt-6 pb-5">
        <Link href="/inicio" className={cn("flex items-center gap-2.5 rounded-xl px-3 py-1", focusRing)}>
          <span aria-hidden className="flex size-9 items-center justify-center rounded-xl bg-leaf-soft text-[20px]">
            🌱
          </span>
          <span className="text-[20px] font-bold tracking-tight text-ink">Seed</span>
        </Link>

        <nav aria-label="Navegação principal">
          <ul className="space-y-1">
            {MAIN_NAV.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(itemClass, itemState(active), focusRing)}
                  >
                    <ActiveBar />
                    <span aria-hidden className="w-6 text-center text-[19px] leading-none">
                      {item.emoji}
                    </span>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <ButtonLink href="/comecar" size="md" fullWidth>
          <Sparkles className="size-[18px]" aria-hidden />
          Começar
        </ButtonLink>

        <div className="mt-auto space-y-1 border-t border-line pt-4">
          <Link
            href="/notificacoes"
            aria-label={unreadNotifications > 0 ? `Notificações: ${unreadNotifications} por ler` : undefined}
            className={cn(itemClass, itemState(false), focusRing)}
          >
            <Bell className="size-5 shrink-0" aria-hidden />
            <span className="flex-1">Notificações</span>
            {unreadNotifications > 0 && (
              <span
                aria-hidden
                className="inline-flex min-w-6 items-center justify-center rounded-full bg-leaf px-1.5 text-[12px] leading-6 font-bold text-white"
              >
                {unreadLabel}
              </span>
            )}
          </Link>

          {showAdmin && (
            <Link href="/admin" className={cn(itemClass, itemState(false), focusRing)}>
              <ShieldCheck className="size-5 shrink-0" aria-hidden />
              Backoffice
            </Link>
          )}

          <Link
            href="/definicoes"
            aria-label={`Definições da conta de ${user.name}`}
            className={cn(itemClass, itemState(false), focusRing)}
          >
            <Avatar name={user.name} color={user.avatarColor} size={28} />
            <span className="min-w-0 flex-1 truncate">{user.name}</span>
            <Settings className="size-[18px] shrink-0 text-muted" aria-hidden />
          </Link>
        </div>
      </div>
    </aside>
  );
}
