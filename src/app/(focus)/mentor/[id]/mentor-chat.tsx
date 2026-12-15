"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { chipClass } from "@/components/ui";
import {
  EXERCISE_ACTIONS,
  FREE_ACTIONS,
  MAX_HINTS,
  MENTOR_ACTION_LABELS,
  MENTOR_HEADERS,
  MENTOR_MESSAGE_MAX,
  appendStreamChunk,
  type MentorAction,
  type RelatedPost,
} from "@/lib/ai/shared";
import { MessageText } from "./message-text";
import { RelatedPostCard } from "./related-post-card";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  hintLevel: number | null;
  offline?: boolean;
};

type Props = {
  conversationId: string;
  isExercise: boolean;
  exerciseTitle: string | null;
  initialMessages: ChatMessage[];
  initialRelated: RelatedPost | null;
};

class ChatRequestError extends Error {
  constructor(
    message: string,
    readonly beforeResponse: boolean,
  ) {
    super(message);
  }
}

function errorForStatus(status: number) {
  if (status === 401) return "A tua sessão terminou. Entra outra vez para continuar.";
  if (status === 429) return "Já conversámos bastante nos últimos minutos. Faz uma pausa e tenta daqui a pouco.";
  if (status === 404) return "Não encontrámos esta conversa.";
  return "Algo correu mal do nosso lado. Tenta outra vez daqui a pouco.";
}

function parseRelated(header: string | null): RelatedPost | null {
  if (!header) return null;
  try {
    const value = JSON.parse(decodeURIComponent(header)) as Partial<RelatedPost>;
    return typeof value.id === "string" && typeof value.excerpt === "string" ? { id: value.id, excerpt: value.excerpt } : null;
  } catch {
    return null;
  }
}

let tempCounter = 0;
const tempId = (prefix: string) => `${prefix}-${Date.now()}-${++tempCounter}`;

export function MentorChat({ conversationId, isExercise, exerciseTitle, initialMessages, initialRelated }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [streaming, setStreaming] = useState<ChatMessage | null>(null);
  const [related, setRelated] = useState<RelatedPost | null>(initialRelated);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Acompanha a conversa enquanto a resposta chega.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" });
  }, [messages.length, streaming?.content, error]);

  async function send(payload: { message?: string; action?: MentorAction }) {
    if (busy) return;
    const text = payload.action ? MENTOR_ACTION_LABELS[payload.action] : (payload.message ?? "").trim();
    if (!text) return;
    if (text.length > MENTOR_MESSAGE_MAX) {
      setError(`A mensagem pode ter no máximo ${MENTOR_MESSAGE_MAX} caracteres.`);
      return;
    }

    setError(null);
    setBusy(true);
    const userMessage: ChatMessage = { id: tempId("u"), role: "user", content: text, hintLevel: null };
    setMessages((list) => [...list, userMessage]);
    if (!payload.action) setInput("");

    const reply: ChatMessage = { id: tempId("a"), role: "assistant", content: "", hintLevel: null };
    setStreaming(reply);

    try {
      let response: Response;
      try {
        response = await fetch("/api/mentor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationId, message: payload.message, action: payload.action }),
        });
      } catch {
        throw new ChatRequestError("Sem ligação. Verifica a internet e tenta outra vez.", true);
      }
      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new ChatRequestError(data?.error ?? errorForStatus(response.status), true);
      }

      const hint = Number(response.headers.get(MENTOR_HEADERS.hintLevel));
      reply.hintLevel = Number.isInteger(hint) && hint > 0 ? hint : null;
      reply.offline = response.headers.get(MENTOR_HEADERS.mode) === "offline";
      const nextRelated = parseRelated(response.headers.get(MENTOR_HEADERS.relatedPost));

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const next = appendStreamChunk(reply.content, decoder.decode(value, { stream: true }));
          reply.content = next.text;
          reply.offline = reply.offline || next.offline;
          // Uma recusa não gasta pista (o servidor também não a guarda como tal)
          if (next.refused) reply.hintLevel = null;
          setStreaming({ ...reply });
        }
      } catch {
        throw new ChatRequestError("A ligação falhou a meio da resposta. Tenta outra vez.", false);
      }

      if (!reply.content.trim()) throw new ChatRequestError(errorForStatus(500), false);
      if (nextRelated) setRelated(nextRelated);
    } catch (e) {
      const err = e instanceof ChatRequestError ? e : new ChatRequestError(errorForStatus(500), false);
      setError(err.message);
      if (err.beforeResponse) {
        // A mensagem não chegou a ser guardada: devolve-a à caixa de texto.
        setMessages((list) => list.filter((m) => m.id !== userMessage.id));
        if (!payload.action) setInput(text);
      }
    } finally {
      const finished = reply.content.trim() ? { ...reply } : null;
      if (finished) setMessages((list) => [...list, finished]);
      setStreaming(null);
      setBusy(false);
      if (!payload.action) inputRef.current?.focus();
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send({ message: input });
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send({ message: input });
    }
  }

  const actions = isExercise ? EXERCISE_ACTIONS : FREE_ACTIONS;
  const waiting = streaming !== null && streaming.content === "";

  return (
    <div className="flex flex-1 flex-col">
      <div role="log" aria-live="polite" aria-label="Conversa com o mentor" className="flex-1 space-y-3 pt-3 pb-4">
        {messages.length === 0 && !streaming && (
          <Bubble role="assistant">
            <p>
              {exerciseTitle
                ? `Olá! Vamos olhar juntos para "${exerciseTitle}". Em que parte estás com dificuldade? Conta-me o que já experimentaste.`
                : "Olá! 🌱 Não te dou tudo feito, mas ajudo-te a descobrir o caminho. Em que estás a trabalhar?"}
            </p>
          </Bubble>
        )}

        {messages.map((m) => (
          <Bubble key={m.id} role={m.role} hintLevel={m.hintLevel} offline={m.offline}>
            <MessageText text={m.content} />
          </Bubble>
        ))}

        {streaming && (
          <Bubble role="assistant" hintLevel={streaming.content ? streaming.hintLevel : null} offline={streaming.offline}>
            {waiting ? <TypingDots /> : <MessageText text={streaming.content} />}
          </Bubble>
        )}

        {related && !streaming && <RelatedPostCard post={related} />}

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-red-800">
            {error}
          </p>
        )}
        <div ref={endRef} />
      </div>

      <div className="pb-safe sticky bottom-0 -mx-5 bg-cream/95 px-5 pt-2 backdrop-blur">
        <div className="mb-3 flex flex-wrap gap-2">
          {actions.map((action) => (
            <button
              key={action}
              type="button"
              disabled={busy}
              onClick={() => void send({ action })}
              // Compactos (como no ecrã 09): duas pistas por linha a 390px, para sobrar espaço para a conversa
              className={chipClass(false, "h-9 whitespace-nowrap px-2.5 text-[14px] font-semibold disabled:opacity-50")}
            >
              {MENTOR_ACTION_LABELS[action]}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex items-end gap-2 rounded-[28px] border border-line bg-white py-1.5 pr-1.5 pl-4 focus-within:border-leaf focus-within:ring-2 focus-within:ring-leaf/20">
          <label htmlFor="mentor-input" className="sr-only">
            Mensagem para o mentor
          </label>
          <textarea
            id="mentor-input"
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={MENTOR_MESSAGE_MAX}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Escreve uma mensagem…"
            className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[16px] text-ink outline-none placeholder:text-muted/70"
          />
          <button
            type="submit"
            disabled={busy || input.trim().length === 0}
            aria-label={busy ? "A responder…" : "Enviar mensagem"}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-leaf text-white transition hover:bg-leaf-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:opacity-50"
          >
            <ArrowUp className="size-5" aria-hidden />
          </button>
        </form>
      </div>
    </div>
  );
}

function Bubble({
  role,
  hintLevel,
  offline,
  children,
}: {
  role: "user" | "assistant";
  hintLevel?: number | null;
  offline?: boolean;
  children: ReactNode;
}) {
  if (role === "user") {
    return (
      <div className="flex justify-end pl-12">
        <div className="animate-pop rounded-[20px] bg-leaf px-4 py-3 text-[16px] leading-snug text-white">{children}</div>
      </div>
    );
  }
  return (
    <div className="flex justify-start pr-10">
      <div className="animate-pop rounded-[20px] bg-white px-4 py-3 text-[16px] leading-snug text-ink shadow-[var(--shadow-card)]">
        {children}
        {(hintLevel || offline) && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {hintLevel ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-lilac px-2.5 py-1 text-[13px] font-semibold text-lilac-ink">
                <span aria-hidden>💡</span> Pista {hintLevel} de {MAX_HINTS}
              </span>
            ) : null}
            {offline && <span className="text-[12px] text-muted">modo offline</span>}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-1.5" aria-label="O mentor está a escrever">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-2 animate-pulse rounded-full bg-muted/60"
          style={{ animationDelay: `${i * 160}ms` }}
        />
      ))}
    </span>
  );
}
