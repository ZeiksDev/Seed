"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, CloudOff } from "lucide-react";
import { ExchangeView } from "@/components/assistant/exchange-view";
import { MessageText } from "@/components/assistant/message-text";
import { useAssistant } from "@/components/assistant/use-assistant";
import { useReducedMotion } from "@/components/exercise/use-reduced-motion";
import { ASSISTANT_MESSAGE_MAX } from "@/lib/ai/shared";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  hintLevel: number | null;
};

type Props = {
  conversationId: string;
  /** Chave das trocas desta página (o exercício, ou a própria conversa). */
  chatKey: string;
  isExercise: boolean;
  initialMessages: ChatMessage[];
  /** Porque não se pode continuar: IA desligada, ou exercício que deixou de estar disponível. */
  blockedReason: "ai" | "exercise" | null;
};

export function MentorChat({ conversationId, chatKey, isExercise, initialMessages, blockedReason }: Props) {
  const assistant = useAssistant(blockedReason === "ai");
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const reduceMotion = useReducedMotion();
  const lastText = assistant.exchanges.at(-1)?.text.length ?? 0;

  useEffect(() => {
    if (assistant.exchanges.length === 0) return;
    endRef.current?.scrollIntoView({ block: "end", behavior: reduceMotion ? "auto" : "smooth" });
  }, [assistant.exchanges.length, lastText, reduceMotion]);

  const blocked = assistant.blockedUntil !== null;
  const locked = assistant.busy || blocked;
  const canAsk = !assistant.unavailable && blockedReason !== "exercise";

  function send() {
    const text = input.trim();
    if (!text || locked || !canAsk) return;
    assistant.send(chatKey, { action: "ask", conversationId, message: text }, text);
    setInput("");
    inputRef.current?.focus();
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  }

  const empty = initialMessages.length === 0 && assistant.exchanges.length === 0;

  return (
    <div className="flex flex-1 flex-col">
      <div role="log" aria-label="Conversa com o assistente" className="flex-1 space-y-3 pt-3 pb-4">
        {empty && (
          <p className="rounded-2xl border border-dashed border-line px-4 py-3 text-[15px] leading-snug text-muted">
            {isExercise
              ? "Escreve uma pergunta sobre este exercício. Para pistas e explicações do teu erro, usa o painel do assistente dentro da lição."
              : "Escreve uma pergunta sobre os teus passatempos ou sobre como aprender. As respostas são geradas por IA e podem ter erros."}
          </p>
        )}

        {initialMessages.length > 0 && (
          <ol className="space-y-3" aria-label="Mensagens guardadas">
            {initialMessages.map((m) => (
              <li key={m.id}>
                <Bubble message={m} />
              </li>
            ))}
          </ol>
        )}

        {assistant.exchanges.length > 0 && (
          <ol className="space-y-3" aria-live="polite" aria-label="Novas mensagens">
            {assistant.exchanges.map((exchange) => (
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
        <div ref={endRef} />
      </div>

      <div className="pb-safe sticky bottom-0 -mx-5 bg-cream/95 px-5 pt-2 backdrop-blur">
        {assistant.unavailable ? (
          <p className="mb-3 flex items-start gap-2 rounded-2xl border border-dashed border-line bg-white/70 px-4 py-3 text-[14.5px] leading-snug text-muted">
            <CloudOff className="mt-0.5 size-4.5 shrink-0" aria-hidden />
            <span>
              <strong className="font-semibold text-ink">Assistente IA indisponível.</strong> Podes rever esta conversa, mas não
              é possível continuá-la neste momento.
            </span>
          </p>
        ) : blockedReason === "exercise" ? (
          <p className="mb-3 rounded-2xl border border-dashed border-line bg-white/70 px-4 py-3 text-[14.5px] leading-snug text-muted">
            Este exercício já não está disponível, por isso a conversa fica só para consulta.
          </p>
        ) : (
          <>
            {blocked && (
              <p role="status" className="mb-2 text-[13.5px] text-muted">
                Atingiste o limite de pedidos por agora. Podes voltar a perguntar daqui a pouco.
              </p>
            )}
            <form
              onSubmit={onSubmit}
              className="mb-3 flex items-end gap-2 rounded-[28px] border border-line bg-white py-1.5 pr-1.5 pl-4 focus-within:border-leaf focus-within:ring-2 focus-within:ring-leaf/20"
            >
              <label htmlFor="assistente-mensagem" className="sr-only">
                Pergunta ao assistente
              </label>
              <textarea
                id="assistente-mensagem"
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={ASSISTANT_MESSAGE_MAX}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Escreve a tua pergunta…"
                className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[16px] text-ink outline-none placeholder:text-muted/80"
              />
              <button
                type="submit"
                disabled={locked || input.trim().length === 0}
                aria-label="Enviar pergunta"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-leaf text-white transition-colors hover:bg-leaf-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:opacity-45"
              >
                <ArrowUp className="size-5" aria-hidden />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end pl-12">
        <p className="rounded-[20px] bg-leaf px-4 py-3 text-[16px] leading-snug break-words text-white">
          <span className="sr-only">Tu: </span>
          {message.content}
        </p>
      </div>
    );
  }
  return (
    <div className="flex justify-start pr-10">
      <div className="rounded-[20px] bg-white px-4 py-3 text-[16px] leading-snug text-ink shadow-[var(--shadow-card)]">
        <span className="sr-only">Assistente: </span>
        <MessageText text={message.content} />
        {message.hintLevel ? (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-[12px] font-semibold text-sun-ink">
            <span aria-hidden>💡</span> Pista {message.hintLevel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
