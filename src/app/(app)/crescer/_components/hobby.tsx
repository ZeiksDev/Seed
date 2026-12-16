import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { HobbyPath, HobbySummary } from "@/lib/learning/catalog";
import { TINTS, type Tint } from "@/lib/types";

// Peças visuais partilhadas pelas superfícies de aprendizagem (Início, Crescer, Começar, Definições).

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

/** Cor de destaque de um passatempo → fundo suave do tema. */
const TINT_BG: Record<Tint, string> = {
  peach: "bg-peach",
  purple: "bg-lilac",
  blue: "bg-sky",
  teal: "bg-teal",
  yellow: "bg-sun",
  pink: "bg-pink",
  green: "bg-leaf-soft",
};

export function hobbyTintBg(tint: string) {
  return TINT_BG[(TINTS as readonly string[]).includes(tint) ? (tint as Tint) : "green"];
}

/** Emoji do passatempo num quadrado com a cor de destaque. */
export function HobbyIcon({ hobby, size = "md", className }: { hobby: Pick<HobbySummary, "emoji" | "tint">; size?: "sm" | "md" | "lg"; className?: string }) {
  const sizes = { sm: "size-10 rounded-xl text-[20px]", md: "size-12 rounded-2xl text-[24px]", lg: "size-16 rounded-[1.25rem] text-[32px]" };
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center", sizes[size], hobbyTintBg(hobby.tint), className)}>
      {hobby.emoji}
    </span>
  );
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

/** Resumo do progresso real num passatempo. */
export function pathStats(path: HobbyPath) {
  const lessonsDone = path.lessons.filter((l) => l.state === "done").length;
  const finished = path.total > 0 && path.solved === path.total;
  return { lessonsDone, lessonsTotal: path.lessons.length, finished };
}

/** Cartão de progresso de um passatempo, com ligação para o percurso. */
export function HobbyProgressCard({ path, className }: { path: HobbyPath; className?: string }) {
  const { lessonsDone, lessonsTotal, finished } = pathStats(path);
  const status =
    path.total === 0
      ? "Lições a caminho"
      : finished
        ? "Percurso completo 🏁"
        : path.currentLesson
          ? `A seguir: ${path.currentLesson.title}`
          : `${plural(lessonsDone, "lição concluída", "lições concluídas")}`;
  return (
    <Link
      href={`/aprender/${path.hobby.slug}`}
      aria-label={`${path.hobby.name}: ${path.percent}% do percurso. ${status}`}
      className={cn(
        "motion-press flex items-center gap-3.5 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)] transition hover:shadow-md",
        focusRing,
        className,
      )}
    >
      <HobbyIcon hobby={path.hobby} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[16px] font-bold text-ink">{path.hobby.name}</span>
          <span className="shrink-0 text-[14px] font-bold text-leaf">{path.percent}%</span>
        </span>
        <ProgressBar value={path.percent} className="mt-2" />
        <span className="mt-1.5 block truncate text-[13px] text-muted">
          {lessonsTotal > 0 ? `${lessonsDone}/${lessonsTotal} lições · ` : ""}
          {status}
        </span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
    </Link>
  );
}
