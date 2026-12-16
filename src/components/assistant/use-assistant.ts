"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AssistantRequestError, requestAssistant, type AssistantRequest } from "./request";

// Estado das trocas com o assistente (pedido → resposta em streaming), partilhado pelo painel das
// lições e pela página de conversa. Nunca produz texto próprio: só mostra o que o servidor envia.

export type ExchangePhase =
  | "waiting" // pedido enviado, à espera do primeiro texto
  | "streaming" // o texto está a chegar
  | "done"
  | "stopped" // a pessoa parou a resposta
  | "refused" // o modelo recusou (texto descartado)
  | "truncated" // cortada pelo limite de tamanho
  | "error"
  | "rate_limited";

export type Exchange = {
  id: string;
  /** Agrupa as trocas (ex.: id do exercício). */
  key: string;
  /** O que a pessoa pediu (rótulo da ação ou a pergunta escrita). */
  question: string;
  request: AssistantRequest;
  text: string;
  phase: ExchangePhase;
  error: string | null;
  hintLevel: number | null;
};

export function isActive(phase: ExchangePhase) {
  return phase === "waiting" || phase === "streaming";
}

let counter = 0;
const nextId = () => `troca-${Date.now()}-${++counter}`;

export function useAssistant(initiallyUnavailable = false) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [unavailable, setUnavailable] = useState(initiallyUnavailable);
  const [blockedUntil, setBlockedUntil] = useState<number | null>(null);
  const [conversationIds, setConversationIds] = useState<Record<string, string>>({});
  const controller = useRef<AbortController | null>(null);
  const conversationRef = useRef(conversationIds);
  useEffect(() => {
    conversationRef.current = conversationIds;
  }, [conversationIds]);

  // Cancela um pedido em curso ao sair da página.
  useEffect(() => () => controller.current?.abort(), []);

  // Volta a permitir pedidos quando o limite expira.
  useEffect(() => {
    if (!blockedUntil) return;
    const timer = setTimeout(() => setBlockedUntil(null), Math.max(0, blockedUntil - Date.now()));
    return () => clearTimeout(timer);
  }, [blockedUntil]);

  const patch = useCallback((id: string, change: Partial<Exchange>) => {
    setExchanges((list) => list.map((e) => (e.id === id ? { ...e, ...change } : e)));
  }, []);

  const run = useCallback(
    async (exchange: Exchange) => {
      if (controller.current) return;
      const abort = new AbortController();
      controller.current = abort;
      const known = conversationRef.current[exchange.key];
      const request: AssistantRequest = { ...exchange.request, conversationId: exchange.request.conversationId ?? known ?? null };
      try {
        const result = await requestAssistant(request, {
          signal: abort.signal,
          onOpen: (meta) => {
            if (meta.conversationId) {
              const conversationId = meta.conversationId;
              setConversationIds((ids) => (ids[exchange.key] === conversationId ? ids : { ...ids, [exchange.key]: conversationId }));
            }
            patch(exchange.id, { hintLevel: meta.hintLevel });
          },
          onText: (text) => patch(exchange.id, { text, phase: "streaming" }),
        });
        switch (result.outcome) {
          case "complete":
            patch(exchange.id, { text: result.text, phase: "done" });
            break;
          case "truncated":
            patch(exchange.id, { text: result.text, phase: "truncated" });
            break;
          case "stopped":
            patch(exchange.id, { text: result.text, phase: "stopped", hintLevel: null });
            break;
          case "refusal":
            patch(exchange.id, { text: "", phase: "refused", hintLevel: null });
            break;
          case "error":
            patch(exchange.id, {
              text: result.text,
              phase: "error",
              hintLevel: null,
              error: "A resposta foi interrompida. Tenta outra vez.",
            });
            break;
        }
      } catch (e) {
        const err = e instanceof AssistantRequestError ? e : new AssistantRequestError("Não foi possível falar com o assistente. Tenta outra vez.", "failed");
        if (err.code === "unavailable") {
          setUnavailable(true);
          setExchanges((list) => list.filter((x) => x.id !== exchange.id));
        } else if (err.code === "rate_limited") {
          setBlockedUntil(Date.now() + (err.retryAfter ?? 60) * 1000);
          patch(exchange.id, { phase: "rate_limited", error: err.message, hintLevel: null });
        } else {
          patch(exchange.id, { phase: "error", error: err.message, hintLevel: null });
        }
      } finally {
        controller.current = null;
      }
    },
    [patch],
  );

  const busy = exchanges.some((e) => isActive(e.phase));

  const send = useCallback(
    (key: string, request: AssistantRequest, question: string) => {
      if (controller.current) return;
      const exchange: Exchange = { id: nextId(), key, question, request, text: "", phase: "waiting", error: null, hintLevel: null };
      setExchanges((list) => [...list, exchange]);
      void run(exchange);
    },
    [run],
  );

  const retry = useCallback(
    (id: string) => {
      if (controller.current) return;
      const exchange = exchanges.find((e) => e.id === id);
      if (!exchange) return;
      const fresh: Exchange = { ...exchange, text: "", phase: "waiting", error: null, hintLevel: null };
      patch(id, fresh);
      void run(fresh);
    },
    [exchanges, patch, run],
  );

  const stop = useCallback(() => controller.current?.abort(), []);

  return { exchanges, busy, unavailable, blockedUntil, conversationIds, send, retry, stop };
}
