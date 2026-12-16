import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { STATUS_LABELS, STATUS_TONES, asStatus } from "@/lib/admin/status";
import { TIME_ZONE } from "@/lib/format";

const dateFormatter = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", year: "numeric", timeZone: TIME_ZONE });

/** Data curta com ano (ex.: 16/12/2026 → «16 de dez. de 2026»). */
export function formatAdminDate(date: Date) {
  return dateFormatter.format(date);
}

// Peças visuais do backoffice (sem estado; podem ser usadas em Server Components).

export type Crumb = { href: string; label: string };

export function AdminPageHeader({
  crumbs = [],
  title,
  subtitle,
  actions,
  badge,
}: {
  crumbs?: Crumb[];
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  badge?: ReactNode;
}) {
  return (
    <header className="mb-6">
      {crumbs.length > 0 && (
        <nav aria-label="Caminho" className="mb-2">
          <ol className="flex flex-wrap items-center gap-1 text-[14px] text-muted">
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1 min-w-0">
                <Link href={c.href} className="truncate max-w-[16rem] rounded hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-leaf">
                  {c.label}
                </Link>
                <ChevronRight className="size-3.5 shrink-0" aria-hidden />
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] sm:text-[30px] leading-tight font-bold tracking-tight text-ink break-words">{title}</h1>
            {badge}
          </div>
          {subtitle && <p className="mt-1.5 text-[15px] text-muted leading-snug max-w-2xl">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const s = asStatus(status);
  return (
    <Badge tone={STATUS_TONES[s]} className={cn("text-[12px] px-2.5 py-0.5", className)}>
      {STATUS_LABELS[s]}
    </Badge>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
      <div className="text-[13px] font-semibold text-muted">{label}</div>
      <div className="mt-1 text-[28px] font-bold tabular-nums text-ink leading-none">{value}</div>
      {hint && <div className="mt-1.5 text-[13px] text-muted leading-snug">{hint}</div>}
    </div>
  );
}

export function AdminSection({
  title,
  description,
  action,
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("mt-8 first:mt-0", className)}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-[18px] font-bold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-[14px] text-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Nota informativa (ex.: visibilidade na app, exemplos fora das métricas). */
export function AdminNote({ tone = "info", children, className }: { tone?: "info" | "warn"; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl px-4 py-3 text-[14px] leading-snug",
        tone === "warn" ? "bg-sun text-sun-ink" : "bg-sky text-sky-ink",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Lista em cartão com linhas separadas. */
export function AdminList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
      {children}
    </ul>
  );
}

/** Explica porque é que um conteúdo publicado pode não estar visível na app. */
export function visibilityText(chain: { label: string; status: string }[]): { visible: boolean; text: string } {
  const blocked = chain.filter((c) => asStatus(c.status) !== "published");
  if (blocked.length === 0) return { visible: true, text: "Visível na app." };
  return { visible: false, text: `Não aparece na app: ${blocked.map((b) => `${b.label} em «${STATUS_LABELS[asStatus(b.status)]}»`).join(", ")}.` };
}
