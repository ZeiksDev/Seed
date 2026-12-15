"use client";

import Link from "next/link";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Mascot, type MascotProps } from "@/components/mascot";
import { MascotBubble } from "@/components/mascot-bubble";
import { Button, ButtonLink, FormError, buttonClass, inputClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import { logQuickActivity, type LogActivityResult } from "./actions";
import { BottomBar } from "./bottom-bar";

type Activity = { key: string; interestSlug: string; title: string; minutes: number };
type Done = Extract<LogActivityResult, { ok: true }>;

function formatClock(totalSec: number) {
  const s = Math.max(0, Math.ceil(totalSec));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** O Botão Começar: convite → atividade a decorrer (com temporizador opcional) → celebração. */
export function StartingButton({
  activity,
  mascot,
  seedName,
  nextHref,
  intro,
}: {
  activity: Activity;
  mascot: MascotProps;
  seedName: string;
  nextHref: string | null;
  intro: ReactNode;
}) {
  const [mode, setMode] = useState<"idle" | "running" | "done">("idle");
  const [timerOn, setTimerOn] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [pausedTotal, setPausedTotal] = useState(0);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Done | null>(null);
  const [pending, startTransition] = useTransition();

  const running = mode === "running" && pausedAt === null;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [running]);

  const elapsedMs = Math.max(0, (pausedAt ?? now) - startedAt - pausedTotal);
  const remainingSec = activity.minutes * 60 - elapsedMs / 1000;
  const timeUp = timerOn && remainingSec <= 0;

  function start() {
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    setPausedAt(null);
    setPausedTotal(0);
    setError(null);
    setMode("running");
  }

  function togglePause() {
    const t = Date.now();
    if (pausedAt === null) {
      setPausedAt(t);
    } else {
      setPausedTotal((p) => p + (t - pausedAt));
      setPausedAt(null);
      setNow(t);
    }
  }

  function cancel() {
    setMode("idle");
    setPausedAt(null);
    setNote("");
    setError(null);
  }

  function finish() {
    const end = pausedAt ?? Date.now();
    const durationSec = Math.max(0, Math.round((end - startedAt - pausedTotal) / 1000));
    setError(null);
    startTransition(async () => {
      const res = await logQuickActivity({
        activityKey: activity.key,
        interestSlug: activity.interestSlug,
        durationSec,
        note: note.trim() || undefined,
      });
      if (res.ok) {
        setResult(res);
        setMode("done");
      } else {
        setError(res.error);
      }
    });
  }

  if (mode === "done" && result) {
    return (
      <div className="pb-40">
        <section aria-live="polite" className="animate-pop mt-4 rounded-[var(--radius-card)] bg-leaf-soft p-6 text-center">
          <Mascot {...mascot} mood="excited" size={120} animated className="mx-auto" title={seedName} />
          <h1 className="mt-3 text-[26px] font-bold leading-tight text-ink">Começaste. Isso é o mais difícil!</h1>
          <p className="mt-2 text-[16px] leading-snug text-ink-soft">
            <span className="font-semibold">{seedName}:</span> “{result.line}”
          </p>
          <p className="mt-3 text-[15px] text-muted">
            Dedicaste cerca de {result.minutes} {result.minutes === 1 ? "minuto" : "minutos"} a “{activity.title}”.
          </p>
          {result.milestones.length > 0 && (
            <ul className="mt-4 space-y-2 text-left">
              {result.milestones.map((m) => (
                <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
                  <span aria-hidden className="text-2xl">
                    {m.emoji}
                  </span>
                  <span>
                    <span className="block text-[12px] font-bold uppercase tracking-wide text-leaf">Nova conquista</span>
                    <span className="block text-[15px] font-semibold text-ink">{m.title}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <p className="mt-4 px-1 text-center text-[15px] text-muted">
          Ficou a meio ou saiu algo engraçado? O Workshop é o sítio certo para coisas inacabadas.
        </p>
        <BottomBar>
          <ButtonLink href="/comunidade/nova?tipo=workshop&voltar=/inicio">Partilhar no Workshop</ButtonLink>
          <ButtonLink href="/inicio" variant="secondary">
            Voltar ao início
          </ButtonLink>
        </BottomBar>
      </div>
    );
  }

  if (mode === "running") {
    return (
      <div className="pb-44">
        <div className="mt-2 mb-5">
          <p className="text-[15px] font-semibold text-muted">Estás a fazer</p>
          <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-ink">{activity.title}</h1>
        </div>

        {timerOn ? (
          <section className="mb-5 rounded-[var(--radius-card)] bg-white p-6 text-center shadow-[var(--shadow-card)]">
            <div
              role="timer"
              aria-live="off"
              aria-label={`Tempo restante: ${formatClock(remainingSec)}`}
              className={cn("text-[64px] font-bold leading-none tabular-nums tracking-tight", timeUp ? "text-leaf" : "text-ink")}
            >
              {formatClock(remainingSec)}
            </div>
            <p className="mt-3 text-[15px] text-muted" aria-live="polite">
              {timeUp
                ? "O tempo acabou. Se te apetecer continuar, continua — ninguém está a contar."
                : pausedAt !== null
                  ? "Em pausa. Retoma quando quiseres."
                  : `~${activity.minutes} min · sem pressa`}
            </p>
            {!timeUp && (
              <button
                type="button"
                onClick={togglePause}
                aria-pressed={pausedAt !== null}
                className={buttonClass("secondary", "md", "mt-4")}
              >
                {pausedAt === null ? (
                  <>
                    <Pause className="size-4" aria-hidden /> Pausar
                  </>
                ) : (
                  <>
                    <Play className="size-4" aria-hidden /> Retomar
                  </>
                )}
              </button>
            )}
          </section>
        ) : (
          <MascotBubble seed={mascot} className="mb-5">
            Estou aqui contigo. Quando terminares, carrega em <strong>Terminei</strong>.
          </MascotBubble>
        )}

        <label className="block">
          <span className="mb-1.5 block text-[15px] font-semibold text-ink-soft">Uma nota rápida (opcional)</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={280}
            placeholder="O que fizeste ou descobriste?"
            className={inputClass}
          />
        </label>
        <div className="mt-4">
          <FormError message={error} />
        </div>

        <BottomBar>
          <Button type="button" onClick={finish} disabled={pending} aria-busy={pending}>
            {pending ? "A guardar…" : "Terminei"}
          </Button>
          <Button type="button" variant="ghost" onClick={cancel} disabled={pending}>
            Afinal agora não
          </Button>
        </BottomBar>
      </div>
    );
  }

  return (
    <div className="pb-44">
      {intro}
      <MascotBubble seed={mascot}>
        <div className="flex items-center justify-between gap-3">
          <span id="timer-question">Queres que conte o tempo por ti?</span>
          <button
            type="button"
            role="switch"
            aria-checked={timerOn}
            aria-labelledby="timer-question"
            onClick={() => setTimerOn((v) => !v)}
            className={cn(
              "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
              timerOn ? "bg-leaf" : "bg-cream-dark",
            )}
          >
            <span
              aria-hidden
              className={cn("inline-block size-5 rounded-full bg-white shadow transition", timerOn ? "translate-x-6" : "translate-x-1")}
            />
          </button>
        </div>
      </MascotBubble>
      <BottomBar>
        <Button type="button" onClick={start}>
          Começar agora
        </Button>
        {nextHref && (
          <Link href={nextHref} className={buttonClass("secondary", "lg")}>
            Sugere outra coisa
          </Link>
        )}
      </BottomBar>
    </div>
  );
}
