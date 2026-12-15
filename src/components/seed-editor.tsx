"use client";

import { useId, useRef, useState } from "react";
import { Palette, Pencil } from "lucide-react";
import { Chip } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import {
  CHARACTER_OPTIONS,
  COLOR_OPTIONS,
  PERSONALITY_OPTIONS,
  characterLabel,
  environmentOption,
  personalityLabel,
} from "@/lib/mascot";
import { homePrompt } from "@/lib/seed-voice";
import type { SeedCharacter, SeedColor, SeedPersonality } from "@/lib/types";
import { cn } from "@/lib/cn";

/** Limite do nome da Seed (igual ao do onboarding e ao validado no servidor). */
export const SEED_NAME_LIMIT = 24;
export const DEFAULT_CUSTOM_COLOR = "#f2a0b5";

export type SeedEditorValue = {
  name: string;
  character: SeedCharacter;
  color: SeedColor;
  customColor: string;
  personality: SeedPersonality;
};

export type SeedEditorErrors = Partial<Record<keyof SeedEditorValue, string>>;

/**
 * Editor da mascote: nome, personagem, cor (incl. cor personalizada) e personalidade,
 * com pré-visualização ao vivo. Usa-se dentro de um <form>: envia os campos
 * `name`, `character`, `color`, `customColor` e `personality`.
 */
export function SeedEditor({
  defaultValue,
  accessories = [],
  environment = "garden",
  errors,
  onChange,
}: {
  defaultValue: SeedEditorValue;
  accessories?: string[];
  environment?: string;
  errors?: SeedEditorErrors;
  onChange?: (value: SeedEditorValue) => void;
}) {
  const [value, setValue] = useState<SeedEditorValue>(defaultValue);
  const nameId = useId();
  const nameErrorId = useId();
  const colorInput = useRef<HTMLInputElement>(null);
  const env = environmentOption(environment);

  function update(patch: Partial<SeedEditorValue>) {
    const next = { ...value, ...patch };
    setValue(next);
    onChange?.(next);
  }

  function openCustomColor() {
    update({ color: "custom" });
    const input = colorInput.current;
    if (!input) return;
    try {
      input.showPicker();
    } catch {
      input.click();
    }
  }

  const trimmed = value.name.trim();
  const nameError = errors?.name ?? (trimmed.length === 0 ? "Dá um nome à tua Seed." : undefined);
  const displayName = trimmed || "A tua Seed";

  return (
    <div>
      <input type="hidden" name="character" value={value.character} />
      <input type="hidden" name="color" value={value.color} />
      <input type="hidden" name="customColor" value={value.customColor} />
      <input type="hidden" name="personality" value={value.personality} />

      {/* Pré-visualização ao vivo */}
      <div className={cn("rounded-[var(--radius-card)] bg-gradient-to-br p-5", env.bg)}>
        <div className="flex items-center gap-4">
          <Mascot
            character={value.character}
            color={value.color}
            customColor={value.color === "custom" ? value.customColor : null}
            accessories={accessories}
            size={104}
            animated
            className="shrink-0"
            title={`${displayName}, pré-visualização`}
          />
          <div className="min-w-0 flex-1">
            <label htmlFor={nameId} className="mb-1 block text-[13px] font-semibold text-muted">
              Nome
            </label>
            <div className="relative">
              <input
                id={nameId}
                name="name"
                value={value.name}
                onChange={(e) => update({ name: e.target.value.slice(0, SEED_NAME_LIMIT) })}
                maxLength={SEED_NAME_LIMIT}
                required
                autoComplete="off"
                placeholder="Broto"
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? nameErrorId : undefined}
                className="h-11 w-full rounded-xl border border-line bg-white px-3 pr-9 text-[17px] font-semibold text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
              />
              <Pencil className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            </div>
            <p className="mt-2 text-[13px] text-ink-soft">
              {characterLabel(value.character)} · {personalityLabel(value.personality)}
            </p>
            <p className="text-[13px] text-muted">
              <span aria-hidden>{env.emoji}</span> Ambiente: {env.label}
            </p>
          </div>
        </div>
        <p className="mt-4 rounded-2xl rounded-tl-md bg-white/80 px-4 py-3 text-[15px] leading-snug text-ink" aria-live="polite">
          <span className="font-semibold">{displayName}:</span> {homePrompt(value.personality, 0)}
        </p>
      </div>
      {nameError && (
        <p id={nameErrorId} className="mt-2 text-sm text-red-700">
          {nameError}
        </p>
      )}

      <fieldset className="mt-6">
        <legend className="mb-2 text-[15px] font-semibold text-muted">Personagem</legend>
        <div className="flex flex-wrap gap-2">
          {CHARACTER_OPTIONS.map((o) => (
            <Chip key={o.value} selected={value.character === o.value} onClick={() => update({ character: o.value })}>
              <span aria-hidden>{o.emoji}</span> {o.label}
            </Chip>
          ))}
        </div>
        {errors?.character && <p className="mt-2 text-sm text-red-700">{errors.character}</p>}
      </fieldset>

      <fieldset className="mt-6">
        <legend className="mb-2 text-[15px] font-semibold text-muted">Cor</legend>
        <div className="flex flex-wrap items-center gap-3">
          {COLOR_OPTIONS.map((o) => {
            const selected = value.color === o.value;
            const isCustom = o.value === "custom";
            return (
              <button
                key={o.value}
                type="button"
                aria-label={isCustom ? "Cor personalizada" : o.label}
                aria-pressed={selected}
                onClick={isCustom ? openCustomColor : () => update({ color: o.value })}
                className={cn(
                  "flex size-11 items-center justify-center rounded-full border border-line transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
                  selected && "ring-2 ring-leaf ring-offset-2 ring-offset-cream",
                )}
                style={{ background: isCustom ? (selected ? value.customColor : "#ffffff") : o.hex }}
              >
                {isCustom && !selected && <Palette className="size-4 text-muted" aria-hidden />}
              </button>
            );
          })}
        </div>
        <div className={cn("mt-3 flex items-center gap-3", value.color !== "custom" && "sr-only")}>
          <label className="flex items-center gap-3 rounded-2xl border border-line bg-white px-3 py-2 text-[15px] font-medium text-ink">
            <input
              ref={colorInput}
              type="color"
              value={value.customColor}
              onChange={(e) => update({ color: "custom", customColor: e.target.value.toLowerCase() })}
              tabIndex={value.color === "custom" ? 0 : -1}
              className="size-8 cursor-pointer rounded-lg border-0 bg-transparent p-0"
            />
            A tua cor
          </label>
          <span className="font-mono text-sm text-muted">{value.customColor.toUpperCase()}</span>
        </div>
        {(errors?.color || errors?.customColor) && (
          <p className="mt-2 text-sm text-red-700">{errors?.color ?? errors?.customColor}</p>
        )}
      </fieldset>

      <fieldset className="mt-6">
        <legend className="mb-2 text-[15px] font-semibold text-muted">Personalidade</legend>
        <div className="flex flex-wrap gap-2">
          {PERSONALITY_OPTIONS.map((o) => (
            <Chip key={o.value} selected={value.personality === o.value} onClick={() => update({ personality: o.value })}>
              {o.label}
            </Chip>
          ))}
        </div>
        {errors?.personality && <p className="mt-2 text-sm text-red-700">{errors.personality}</p>}
      </fieldset>
    </div>
  );
}
