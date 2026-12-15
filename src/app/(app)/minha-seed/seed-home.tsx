"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition, type ReactNode } from "react";
import { Chip } from "@/components/ui";
import { Mascot, type MascotProps } from "@/components/mascot";
import { ACCESSORY_OPTIONS, ENVIRONMENT_OPTIONS, environmentOption } from "@/lib/mascot";
import type { SeedAccessory, SeedEnvironment } from "@/lib/types";
import { cn } from "@/lib/cn";
import { saveAccessories, saveEnvironment } from "./actions";

const DECORATIONS: Record<SeedEnvironment, [string, string]> = {
  garden: ["🌼", "🌿"],
  bedroom: ["🛏️", "🪴"],
  workshop: ["🛠️", "🪵"],
  studio: ["🎙️", "🎧"],
};

type Look = { accessories: SeedAccessory[]; environment: SeedEnvironment };

/**
 * Cartão principal da Seed + escolhas rápidas (acessórios e ambiente) com atualização otimista.
 * `children` fica entre o cartão e as escolhas (frase da mascote e botões).
 */
export function SeedHome({
  name,
  subtitle,
  mascot,
  accessories,
  environment,
  children,
}: {
  name: string;
  subtitle: string;
  mascot: Pick<MascotProps, "character" | "color" | "customColor">;
  accessories: SeedAccessory[];
  environment: SeedEnvironment;
  children?: ReactNode;
}) {
  const [look, setLook] = useOptimistic<Look, Partial<Look>>({ accessories, environment }, (cur, patch) => ({ ...cur, ...patch }));
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [cheering, setCheering] = useState(false);
  const cheerTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(cheerTimer.current), []);

  function cheer() {
    setCheering(true);
    clearTimeout(cheerTimer.current);
    cheerTimer.current = setTimeout(() => setCheering(false), 1400);
  }

  function toggleAccessory(value: SeedAccessory) {
    const adding = !look.accessories.includes(value);
    const next = adding ? [...look.accessories, value] : look.accessories.filter((a) => a !== value);
    setError(null);
    if (adding) cheer();
    startTransition(async () => {
      setLook({ accessories: next });
      const res = await saveAccessories(next);
      if (!res.ok) setError(res.error);
    });
  }

  function chooseEnvironment(value: SeedEnvironment) {
    if (value === look.environment) return;
    setError(null);
    startTransition(async () => {
      setLook({ environment: value });
      const res = await saveEnvironment(value);
      if (!res.ok) setError(res.error);
    });
  }

  const env = environmentOption(look.environment);
  const [left, right] = DECORATIONS[look.environment];

  return (
    <>
      <section
        aria-label={`${name}, a tua Seed, no ambiente ${env.label}`}
        className={cn("relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-b px-5 pt-6 pb-5 text-center transition-colors", env.bg)}
      >
        <span aria-hidden className="pointer-events-none absolute left-[15%] top-[42%] text-[30px] select-none">
          {left}
        </span>
        <span aria-hidden className="pointer-events-none absolute right-[15%] top-[52%] text-[30px] select-none">
          {right}
        </span>
        <span aria-hidden className="pointer-events-none absolute left-[8%] top-[12%] text-[16px] opacity-60 select-none">
          {right}
        </span>
        <span aria-hidden className="pointer-events-none absolute right-[9%] top-[14%] text-[16px] opacity-60 select-none">
          {left}
        </span>
        <Mascot
          {...mascot}
          accessories={look.accessories}
          mood={cheering ? "excited" : "happy"}
          size={124}
          animated
          className="relative mx-auto"
          title={name}
        />
        <h2 className="mt-2 text-[24px] font-bold leading-tight text-ink">{name}</h2>
        <p className="mt-1 text-[14px] text-ink-soft/80">{subtitle}</p>
      </section>

      {children}

      <div role="group" aria-labelledby="seed-accessories" className="mt-6">
        <h2 id="seed-accessories" className="mb-3 text-[18px] font-bold text-ink">
          Acessórios
        </h2>
        <div className="flex flex-wrap gap-2">
          {ACCESSORY_OPTIONS.map((o) => (
            <Chip key={o.value} selected={look.accessories.includes(o.value)} onClick={() => toggleAccessory(o.value)}>
              <span aria-hidden>{o.emoji}</span> {o.label}
            </Chip>
          ))}
        </div>
      </div>

      <div role="group" aria-labelledby="seed-environment" className="mt-6">
        <h2 id="seed-environment" className="mb-3 text-[18px] font-bold text-ink">
          Ambiente
        </h2>
        <div className="flex flex-wrap gap-2">
          {ENVIRONMENT_OPTIONS.map((o) => (
            <Chip key={o.value} selected={look.environment === o.value} onClick={() => chooseEnvironment(o.value)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
    </>
  );
}
