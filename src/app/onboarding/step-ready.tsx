"use client";

import { Badge, Card, FormError } from "@/components/ui";
import { Mascot, type MascotProps } from "@/components/mascot";
import { MascotBubble } from "@/components/mascot-bubble";
import { cn } from "@/lib/cn";
import type { OnboardingResult } from "./actions";

type Success = Extract<OnboardingResult, { ok: true }>;

export function StepReady({
  mascot,
  seedName,
  result,
  pending,
  error,
}: {
  mascot: MascotProps;
  seedName: string;
  result: Success | null;
  pending: boolean;
  error: string | null;
}) {
  if (!result) {
    return (
      <section aria-live="polite" aria-busy={pending}>
        <h1 className="text-[30px] leading-[1.12] font-bold tracking-tight text-ink">
          {pending ? "A guardar as tuas escolhas…" : "Quase lá"}
        </h1>
        <div className="mt-8 flex flex-col items-center text-center">
          <Mascot {...mascot} size={120} animated={pending} mood={pending ? "excited" : "happy"} />
          <p className="mt-4 max-w-[300px] text-[16px] text-muted">
            {pending
              ? `O ${seedName || "Broto"} está a plantar as tuas sementes e a preparar a primeira lição.`
              : "Não te preocupes: as tuas escolhas continuam guardadas."}
          </p>
        </div>
        {error && (
          <div className="mt-6">
            <FormError message={error} />
          </div>
        )}
        {pending && (
          <div className="mt-6 space-y-3" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-11 animate-pulse rounded-2xl bg-white/70" />
            ))}
          </div>
        )}
      </section>
    );
  }

  const { first, others } = result;
  return (
    <section aria-labelledby="step4-title">
      <h1 id="step4-title" className="text-[30px] leading-[1.12] font-bold tracking-tight text-ink">
        Está tudo pronto <span aria-hidden>🌿</span>
      </h1>

      <MascotBubble seed={mascot} size={60} className="mt-6">
        Olá! Sou o {result.seedName}. As lições são curtas e os exercícios resolvem-se aqui mesmo. Vamos ao teu ritmo.
      </MascotBubble>

      {first && (
        <Card className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 text-[18px] font-bold text-ink">
              <span aria-hidden>{first.emoji}</span> {first.name}
            </h2>
            {first.lessons.length > 0 && (
              <Badge tone="sun">
                {first.lessons.length} {first.lessons.length === 1 ? "lição" : "lições"}
              </Badge>
            )}
          </div>
          {first.lessons.length === 0 ? (
            <p className="mt-3 text-[15px] text-muted">As primeiras lições estão a ser preparadas pela equipa.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {first.lessons.map((l, i) => {
                const current = i === 0;
                return (
                  <li key={l.id} className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                        current ? "bg-leaf text-white" : "bg-leaf-mist text-leaf",
                      )}
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <span className={cn("min-w-0 flex-1 text-[15px] leading-snug", current ? "font-semibold text-ink" : "text-ink-soft")}>
                      {l.title}
                      <span className="block text-[13px] font-normal text-muted">
                        {l.exercises} {l.exercises === 1 ? "exercício" : "exercícios"} · ~{l.estimatedMinutes} min
                      </span>
                    </span>
                    {current && <Badge>A seguir</Badge>}
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      )}

      {others.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {others.map((o) => (
            <li key={o.slug} className="text-[14px] text-muted">
              + <span aria-hidden>{o.emoji}</span> {o.name} — também à tua espera no início
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
