import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export type StepperItem = {
  phase: string;
  label: string;
  state: "done" | "current" | "future";
  href: string | null;
  viewing: boolean;
};

/** Os 5 passos do ciclo. Passos feitos são clicáveis para rever. */
export function Stepper({ items }: { items: StepperItem[] }) {
  return (
    <nav aria-label="Fases do exercício" className="mb-5">
      <ol className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const circle = (
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-full transition",
                item.state === "done" && "bg-leaf text-white",
                item.state === "current" && "border-2 border-leaf bg-white",
                item.state === "future" && "border-2 border-line bg-white/60",
                item.viewing && item.state === "done" && "ring-4 ring-leaf/25",
              )}
              aria-hidden
            >
              {item.state === "done" && <Check className="size-5" strokeWidth={3} />}
              {item.state === "current" && <span className="size-3.5 rounded-full bg-leaf" />}
            </span>
          );
          const label = (
            <span
              className={cn(
                "mt-1.5 block text-center text-[12px] leading-tight",
                item.state === "current" ? "font-bold text-leaf" : item.state === "done" ? "font-semibold text-leaf" : "text-muted",
              )}
            >
              {item.label}
            </span>
          );
          const status = item.state === "done" ? "feito" : item.state === "current" ? "fase atual" : "por fazer";
          return (
            <li key={item.phase} className="flex flex-col items-center">
              {item.href ? (
                <Link
                  href={item.href}
                  scroll={false}
                  aria-current={item.viewing ? "step" : undefined}
                  aria-label={`${item.label} (${status})`}
                  className="flex flex-col items-center rounded-xl p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  {circle}
                  {label}
                </Link>
              ) : (
                <div className="flex flex-col items-center p-0.5" aria-label={`${item.label} (${status})`}>
                  {circle}
                  {label}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
