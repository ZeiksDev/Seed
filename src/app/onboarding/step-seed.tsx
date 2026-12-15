"use client";

import { useId, useRef } from "react";
import { Palette, Pencil } from "lucide-react";
import { Chip } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { CHARACTER_OPTIONS, COLOR_OPTIONS, PERSONALITY_OPTIONS } from "@/lib/mascot";
import { cn } from "@/lib/cn";
import type { SeedDraft } from "./draft";
import { SEED_NAME_MAX } from "./options";

export function StepSeed({ seed, onChange }: { seed: SeedDraft; onChange: (patch: Partial<SeedDraft>) => void }) {
  const nameId = useId();
  const colorInput = useRef<HTMLInputElement>(null);

  function openCustomColor() {
    onChange({ color: "custom" });
    const input = colorInput.current;
    if (!input) return;
    try {
      input.showPicker();
    } catch {
      input.click();
    }
  }

  return (
    <section aria-labelledby="step3-title">
      <h1 id="step3-title" className="text-[30px] leading-[1.12] font-bold tracking-tight text-ink">
        Cria a tua Seed
      </h1>
      <p className="mt-2 text-[16px] text-muted leading-snug">A tua companheira de jornada. Muda-a sempre que quiseres.</p>

      <div className="mt-5 flex items-center gap-4 rounded-[var(--radius-card)] bg-gradient-to-r from-leaf-soft to-sun p-5">
        <Mascot
          character={seed.character}
          color={seed.color}
          customColor={seed.color === "custom" ? seed.customColor : null}
          size={96}
          animated
          className="shrink-0"
          title={`${seed.name || "A tua Seed"}, pré-visualização`}
        />
        <div className="min-w-0 flex-1">
          <label htmlFor={nameId} className="block text-[13px] font-semibold text-muted mb-1">
            Nome
          </label>
          <div className="relative">
            <input
              id={nameId}
              value={seed.name}
              onChange={(e) => onChange({ name: e.target.value.slice(0, SEED_NAME_MAX) })}
              maxLength={SEED_NAME_MAX}
              placeholder="Broto"
              aria-invalid={seed.name.trim().length === 0}
              className="w-full rounded-xl border border-line bg-white px-3 pr-9 h-11 text-[17px] font-semibold text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
            />
            <Pencil className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          </div>
          <p className="mt-2 text-[13px] text-muted">🌿 Ambiente: Jardim</p>
        </div>
      </div>
      {seed.name.trim().length === 0 && <p className="mt-2 text-sm text-red-700">Dá um nome à tua Seed para continuar.</p>}

      <fieldset className="mt-6">
        <legend className="text-[15px] font-semibold text-muted mb-2">Personagem</legend>
        <div className="flex flex-wrap gap-2">
          {CHARACTER_OPTIONS.map((o) => (
            <Chip key={o.value} selected={seed.character === o.value} onClick={() => onChange({ character: o.value })}>
              <span aria-hidden>{o.emoji}</span> {o.label}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-[15px] font-semibold text-muted mb-2">Cor</legend>
        <div className="flex flex-wrap items-center gap-3">
          {COLOR_OPTIONS.map((o) => {
            const selected = seed.color === o.value;
            const isCustom = o.value === "custom";
            return (
              <button
                key={o.value}
                type="button"
                aria-label={isCustom ? "Cor personalizada" : o.label}
                aria-pressed={selected}
                onClick={isCustom ? openCustomColor : () => onChange({ color: o.value })}
                className={cn(
                  "flex size-11 items-center justify-center rounded-full border border-line transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
                  selected && "ring-2 ring-leaf ring-offset-2 ring-offset-cream",
                )}
                style={{ background: isCustom ? (selected ? seed.customColor : "#ffffff") : o.hex }}
              >
                {isCustom && !selected && <Palette className="size-4 text-muted" aria-hidden />}
              </button>
            );
          })}
          <input
            ref={colorInput}
            type="color"
            value={seed.customColor}
            onChange={(e) => onChange({ color: "custom", customColor: e.target.value })}
            className="sr-only"
            tabIndex={-1}
            aria-label="Escolher cor personalizada"
          />
          {seed.color === "custom" && (
            <button type="button" onClick={openCustomColor} className="text-sm font-semibold text-leaf underline-offset-2 hover:underline">
              Mudar cor
            </button>
          )}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-[15px] font-semibold text-muted mb-2">Personalidade</legend>
        <div className="flex flex-wrap gap-2">
          {PERSONALITY_OPTIONS.map((o) => (
            <Chip key={o.value} selected={seed.personality === o.value} onClick={() => onChange({ personality: o.value })}>
              {o.label}
            </Chip>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
