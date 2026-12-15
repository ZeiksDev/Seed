"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";
import { Chip, chipClass, inputClass, Button } from "@/components/ui";
import { customNameOf, isCustomKey, type InterestOption } from "./draft";
import { CUSTOM_INTEREST_MAX } from "./options";

export function StepInterests({
  interests,
  picks,
  onToggle,
  onAddCustom,
  onRemoveCustom,
}: {
  interests: InterestOption[];
  picks: string[];
  onToggle: (key: string) => void;
  onAddCustom: (name: string) => string | null;
  onRemoveCustom: (key: string) => void;
}) {
  const [showOther, setShowOther] = useState(false);
  const [otherName, setOtherName] = useState("");
  const [otherError, setOtherError] = useState<string | null>(null);
  const inputId = useId();
  const customs = picks.filter(isCustomKey);

  function add() {
    const err = onAddCustom(otherName);
    setOtherError(err);
    if (!err) {
      setOtherName("");
      setShowOther(false);
    }
  }

  return (
    <section aria-labelledby="step1-title">
      <h1 id="step1-title" className="text-[30px] leading-[1.12] font-bold tracking-tight text-ink">
        O que te apetece desenvolver?
      </h1>
      <p className="mt-2 text-[16px] text-muted leading-snug">Escolhe um ou mais interesses. Podes mudar quando quiseres.</p>

      <div className="mt-6 flex flex-wrap gap-2.5">
        {interests.map((i) => (
          <Chip key={i.slug} selected={picks.includes(i.slug)} onClick={() => onToggle(i.slug)}>
            <span aria-hidden>{i.emoji}</span> {i.name}
          </Chip>
        ))}
        {customs.map((key) => (
          <span key={key} className={chipClass(true, "pr-1.5")}>
            <span aria-hidden>🌱</span> {customNameOf(key)}
            <button
              type="button"
              onClick={() => onRemoveCustom(key)}
              aria-label={`Remover ${customNameOf(key)}`}
              className="ml-0.5 inline-flex size-8 items-center justify-center rounded-full hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="size-4" />
            </button>
          </span>
        ))}
        <Chip selected={false} aria-expanded={showOther} aria-controls={inputId} onClick={() => setShowOther((v) => !v)}>
          + Outro
        </Chip>
      </div>

      {showOther && (
        <div className="mt-4 animate-pop">
          <label htmlFor={inputId} className="block text-[15px] font-semibold text-ink-soft mb-1.5">
            Que interesse queres acrescentar?
          </label>
          <div className="flex gap-2">
            <input
              id={inputId}
              value={otherName}
              onChange={(e) => {
                setOtherName(e.target.value);
                setOtherError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  add();
                }
              }}
              maxLength={CUSTOM_INTEREST_MAX}
              placeholder="Ex.: Cerâmica, Caligrafia…"
              autoFocus
              aria-invalid={!!otherError}
              className={inputClass}
            />
            <Button type="button" size="md" className="h-14 shrink-0" onClick={add} disabled={otherName.trim().length === 0}>
              Adicionar
            </Button>
          </div>
          {otherError && (
            <p role="alert" className="mt-1.5 text-sm text-red-700">
              {otherError}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
