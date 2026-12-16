"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowRight, ArrowUp, CloudOff, Lightbulb, SearchCheck, Sparkles } from "lucide-react";
import { useExerciseSession } from "@/components/exercise/session";
import { useReducedMotion } from "@/components/exercise/use-reduced-motion";
import { ASSISTANT_ACTION_LABELS, ASSISTANT_MESSAGE_MAX, type AssistantQuickAction } from "@/lib/ai/shared";
import { ExchangeView } from "./exchange-view";
import { useAssistant } from "./use-assistant";

// Assistente contextual dentro do leitor de lições (assistantSlot do LessonPlayer).
// Segue a sessão com useExerciseSession(): exercício atual, último resultado, tentativas.
// O servidor lê sempre o exercício e o progresso guardado; o browser só diz qual é o exercício.

const ACTION_ICONS = { hint: Lightbulb, explain: SearchCheck, next: ArrowRight } as const;
const QUICK_ACTIONS: AssistantQuickAction[] = ["hint", "explain", "next"];

export function AssistantPanel({ available }: { available: boolean }) {
  const session = useExerciseSession();
  const assistant = useAssistant(!available);
  const [question, setQuestion] = useState("");
  const logRef = useRef<HTMLOListElement>(null);
  const reduceMotion = useReducedMotion();

  // Exercício a que os pedidos se referem: o atual ou, no fim da lição, o último aberto.
  const target =
    session.phase === "exercise" ? session.exercise : session.phase === "done" ? (session.lesson.exercises[session.index] ?? null) : null;
  const entry = target ? (session.entries[target.id] ?? null) : null;
  const exchanges = target ? assistant.exchanges.filter((e) => e.key === target.id) : [];
  const lastText = exchanges.at(-1)?.text.length ?? 0;

  // Acompanha a resposta enquanto chega (só dentro do painel, sem mexer na página).
  useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [exchanges.length, lastText, reduceMotion]);

  if (assistant.unavailable) return <UnavailableCard />;

  const blocked = assistant.blockedUntil !== null;
  const locked = assistant.busy || blocked;
  const submitting = entry?.status === "submitting";
  const inExercise = session.phase === "exercise" && Boolean(target && entry);
  const wrongAnswer = Boolean(entry?.result && !entry.result.correct);

  const enabled: Record<AssistantQuickAction, boolean> = {
    hint: inExercise && !entry?.solved && !submitting,
    explain: inExercise && wrongAnswer && !submitting,
    next: Boolean(target) && (session.phase === "done" || Boolean(entry?.solved)) && !submitting,
  };

  let guidance: string;
  if (!target) guidance = "Começa a lição para pedires ajuda num exercício.";
  else if (session.phase === "done") guidance = "Lição terminada: pede uma sugestão para o próximo passo no teu percurso.";
  else if (entry?.solved) guidance = "Já resolveste este exercício. Pergunta porque funciona ou pede o próximo passo.";
  else if (wrongAnswer) guidance = "Podes pedir uma explicação do que correu mal na tua última resposta.";
  else guidance = "Pede uma pista quando precisares: não te dá a resposta, ajuda-te a chegar lá.";

  const ask = (action: AssistantQuickAction) => {
    if (!target || !enabled[action] || locked) return;
    assistant.send(target.id, { action, exerciseId: target.id }, ASSISTANT_ACTION_LABELS[action]);
  };

  const submitQuestion = () => {
    const text = question.trim();
    if (!target || !text || locked) return;
    assistant.send(target.id, { action: "ask", exerciseId: target.id, message: text }, text);
    setQuestion("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitQuestion();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submitQuestion();
    }
  };

  const conversationId = target ? assistant.conversationIds[target.id] : undefined;

  return (
    <section aria-labelledby="assistente-titulo" className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-2">
        <span className="inline-flex size-8 items-center justify-center rounded-full bg-leaf-soft text-leaf" aria-hidden>
          <Sparkles className="size-4.5" />
        </span>
        <h2 id="assistente-titulo" className="text-[16px] font-bold text-ink">
          Assistente
        </h2>
        <span className="rounded-full bg-lilac px-2 py-0.5 text-[12px] font-semibold text-lilac-ink">IA</span>
      </div>

      {exchanges.length === 0 ? (
        <div className="mt-3 space-y-2 text-[14.5px] leading-snug text-muted">
          <p>O assistente ajuda-te neste exercício sem estragar a descoberta:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>pistas progressivas, uma de cada vez;</li>
            <li>explicação do teu erro depois de responderes;</li>
            <li>o próximo passo quando acertares.</li>
          </ul>
        </div>
      ) : (
        <ol
          ref={logRef}
          aria-live="polite"
          aria-label="Respostas do assistente"
          className="-mx-1 mt-3 max-h-[42vh] space-y-3 overflow-y-auto overscroll-contain rounded-2xl bg-cream/70 p-2.5 lg:max-h-[46vh]"
        >
          {exchanges.map((exchange) => (
            <ExchangeView
              key={exchange.id}
              exchange={exchange}
              onStop={assistant.stop}
              onRetry={assistant.retry}
              canRetry={!locked}
            />
          ))}
        </ol>
      )}

      <p className="mt-3 text-[13.5px] leading-snug text-muted" aria-live="polite">
        {blocked ? "Atingiste o limite de pedidos por agora. Os botões voltam a ficar ativos daqui a pouco." : guidance}
      </p>

      <div className="mt-3 grid gap-2">
        {QUICK_ACTIONS.map((action) => {
          const Icon = ACTION_ICONS[action];
          return (
            <button
              key={action}
              type="button"
              onClick={() => ask(action)}
              disabled={!enabled[action] || locked}
              className="motion-press inline-flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-2 text-left text-[15px] font-semibold text-ink hover:border-leaf/40 hover:bg-leaf-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-line disabled:hover:bg-white"
            >
              <Icon className="size-4.5 shrink-0 text-leaf" aria-hidden />
              {ASSISTANT_ACTION_LABELS[action]}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={onSubmit}
        className="mt-3 flex items-end gap-2 rounded-2xl border border-line bg-white py-1.5 pr-1.5 pl-3.5 focus-within:border-leaf focus-within:ring-2 focus-within:ring-leaf/20"
      >
        <label htmlFor="assistente-pergunta" className="sr-only">
          Pergunta ao assistente sobre este exercício
        </label>
        <textarea
          id="assistente-pergunta"
          rows={1}
          value={question}
          maxLength={ASSISTANT_MESSAGE_MAX}
          disabled={!target}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={target ? "Pergunta sobre este exercício…" : "Abre um exercício para perguntar"}
          className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none bg-transparent py-2 text-[16px] text-ink outline-none placeholder:text-muted/80 disabled:cursor-not-allowed"
        />
        <button
          type="submit"
          disabled={!target || locked || question.trim().length === 0}
          aria-label="Enviar pergunta"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-leaf text-white transition-colors hover:bg-leaf-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:opacity-45"
        >
          <ArrowUp className="size-5" aria-hidden />
        </button>
      </form>

      <p className="mt-2.5 text-[12.5px] leading-snug text-muted">
        Respostas geradas por IA: podem ter erros.
        {conversationId && (
          <>
            {" "}
            <Link href={`/mentor/${conversationId}`} className="font-semibold text-leaf underline-offset-2 hover:underline">
              Ver conversa guardada
            </Link>
          </>
        )}
      </p>
    </section>
  );
}

/** Sem chave da API: diz-o claramente e remete para as pistas escritas pela equipa (abaixo). */
function UnavailableCard() {
  return (
    <section aria-labelledby="assistente-titulo" className="rounded-[var(--radius-card)] border border-dashed border-line bg-white/70 p-5">
      <h2 id="assistente-titulo" className="flex items-center gap-2 text-[16px] font-bold text-ink">
        <CloudOff className="size-5 text-muted" aria-hidden />
        Assistente IA indisponível
      </h2>
      <p className="mt-2 text-[14.5px] leading-snug text-muted">
        O assistente com inteligência artificial não está ativo neste momento. As pistas abaixo foram escritas pela equipa da Seed
        para esta lição.
      </p>
    </section>
  );
}
