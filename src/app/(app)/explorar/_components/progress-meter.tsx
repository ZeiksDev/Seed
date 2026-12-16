import { cn } from "@/lib/cn";

/**
 * Barra de progresso acessível (com nome) para desafios, grupos e perfis.
 * `tone="onGreen"` para cartões verdes; a animação respeita prefers-reduced-motion (.motion-progress).
 */
export function ProgressMeter({
  value,
  label,
  tone = "leaf",
  className,
}: {
  /** 0-100 */
  value: number;
  label: string;
  tone?: "leaf" | "onGreen";
  className?: string;
}) {
  const v = Math.round(Math.max(0, Math.min(100, value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-2 w-full overflow-hidden rounded-full", tone === "onGreen" ? "bg-white/25" : "bg-cream-dark", className)}
    >
      <div className={cn("motion-progress h-full rounded-full", tone === "onGreen" ? "bg-white" : "bg-leaf")} style={{ width: `${v}%` }} />
    </div>
  );
}
