"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowDown, ArrowUp, Check, GripVertical, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ExerciseCode } from "./exercise-code";
import type { InputProps } from "./input-types";

type FocusTarget = { id: string; which: "handle" | "up" | "down" };

function move(order: string[], from: number, to: number) {
  const next = [...order];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

/**
 * Ordenar passos: arrastar pela pega (rato ou toque), botões subir/descer, ou teclado
 * (setas ↑/↓ com a pega focada). Cada movimento é anunciado aos leitores de ecrã.
 */
export function OrderStepsInput({ exercise, draft, onChange, locked, result }: InputProps<"order_steps">) {
  const order = draft.order;
  const textOf = (id: string) => exercise.steps.find((s) => s.id === id)?.text ?? id;
  const parts = result?.parts ?? null;

  const [dragId, setDragId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const listRef = useRef<HTMLOListElement>(null);
  const orderRef = useRef(order);
  const onChangeRef = useRef(onChange);
  const focusAfter = useRef<FocusTarget | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    orderRef.current = order;
    onChangeRef.current = onChange;
  });

  // Depois de mover, devolve o foco ao controlo usado (o elemento pode ter mudado de sítio).
  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    const el = buttons.current.get(`${target.id}:${target.which}`);
    if (el && !el.disabled) el.focus();
    else buttons.current.get(`${target.id}:handle`)?.focus();
  }, [order]);

  const announce = (id: string, next: string[]) => {
    setAnnouncement(`«${textOf(id)}» está agora na posição ${next.indexOf(id) + 1} de ${next.length}.`);
  };

  const moveBy = (id: string, delta: number, which: FocusTarget["which"]) => {
    if (locked) return;
    const from = order.indexOf(id);
    const to = Math.max(0, Math.min(order.length - 1, from + delta));
    if (from === to) return;
    const next = move(order, from, to);
    orderRef.current = next;
    focusAfter.current = { id, which };
    onChange({ order: next });
    announce(id, next);
  };

  const onHandleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      moveBy(id, e.key === "ArrowUp" ? -1 : 1, "handle");
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      moveBy(id, e.key === "Home" ? -order.length : order.length, "handle");
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (locked || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    setDragId(id);

    const onMove = (ev: PointerEvent) => {
      const list = listRef.current;
      if (!list) return;
      const current = orderRef.current;
      const items = Array.from(list.querySelectorAll<HTMLElement>("[data-step-id]"));
      let target = 0;
      for (const el of items) {
        if (el.dataset.stepId === id) continue;
        const rect = el.getBoundingClientRect();
        if (ev.clientY > rect.top + rect.height / 2) target++;
      }
      const from = current.indexOf(id);
      if (from === target) return;
      const next = move(current, from, target);
      orderRef.current = next;
      onChangeRef.current({ order: next });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      setDragId(null);
      announce(id, orderRef.current);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const register = (key: string) => (el: HTMLButtonElement | null) => {
    if (el) buttons.current.set(key, el);
    else buttons.current.delete(key);
  };

  const iconButton =
    "motion-press inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-ink-soft hover:bg-cream-dark/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-leaf disabled:opacity-30";

  return (
    <>
      <ExerciseCode exercise={exercise} />
      <p id={`ordem-ajuda-${exercise.id}`} className="mb-2 text-[14px] font-semibold text-muted">
        Arrasta pela pega ou usa as setas para pôr os passos pela ordem certa.
      </p>
      <ol ref={listRef} className="space-y-2.5" aria-describedby={`ordem-ajuda-${exercise.id}`}>
        {order.map((id, index) => {
          const state = parts ? (parts[index] ? "correct" : "wrong") : "idle";
          const dragging = dragId === id;
          return (
            <li
              key={id}
              data-step-id={id}
              className={cn(
                "flex items-center gap-2 rounded-2xl border-2 py-2 pl-3 pr-1.5 transition-[box-shadow,transform,border-color] duration-150 motion-reduce:transition-none",
                state === "idle" && "border-line bg-white",
                state === "correct" && "border-leaf bg-leaf-soft",
                state === "wrong" && "border-red-300 bg-red-50",
                dragging && "relative z-10 scale-[1.02] border-leaf shadow-[0_12px_28px_-10px_rgb(29_42_33/0.35)]",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold",
                  state === "correct" ? "bg-leaf text-white" : state === "wrong" ? "bg-red-600 text-white" : "bg-cream-dark text-ink-soft",
                )}
              >
                {state === "correct" ? <Check className="size-4" strokeWidth={3} /> : state === "wrong" ? <X className="size-4" strokeWidth={3} /> : index + 1}
              </span>
              <span className="min-w-0 flex-1 py-1 text-[15.5px] leading-snug text-ink">
                <span className="sr-only">Posição {index + 1}: </span>
                {textOf(id)}
                {state === "correct" && <span className="sr-only"> (posição certa)</span>}
                {state === "wrong" && <span className="sr-only"> (posição errada)</span>}
              </span>
              {!locked && (
                <span className="flex shrink-0 items-center">
                  <button
                    ref={register(`${id}:up`)}
                    type="button"
                    onClick={() => moveBy(id, -1, "up")}
                    disabled={index === 0}
                    aria-label={`Subir «${textOf(id)}»`}
                    className={iconButton}
                  >
                    <ArrowUp className="size-4" aria-hidden />
                  </button>
                  <button
                    ref={register(`${id}:down`)}
                    type="button"
                    onClick={() => moveBy(id, 1, "down")}
                    disabled={index === order.length - 1}
                    aria-label={`Descer «${textOf(id)}»`}
                    className={iconButton}
                  >
                    <ArrowDown className="size-4" aria-hidden />
                  </button>
                  <button
                    ref={register(`${id}:handle`)}
                    type="button"
                    onPointerDown={(e) => onPointerDown(e, id)}
                    onKeyDown={(e) => onHandleKeyDown(e, id)}
                    aria-label={`Mover «${textOf(id)}» (posição ${index + 1} de ${order.length}). Usa as setas para cima e para baixo.`}
                    className={cn(iconButton, "cursor-grab touch-none active:cursor-grabbing")}
                  >
                    <GripVertical className="size-5" aria-hidden />
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}
