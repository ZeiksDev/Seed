import Link from "next/link";

const PLANTS = ["🌱", "🌿", "🍃", "🌼", "🌸", "🍀", "🌷", "🌻"];

/**
 * "A tua Seed cresceu contigo": cada conquista real deixa uma plantinha.
 * Opcional e fechado por omissão — é só por diversão, nunca uma meta.
 */
export function SeedGarden({
  seedName,
  milestones,
}: {
  seedName: string;
  milestones: { id: string; title: string; emoji: string }[];
}) {
  const count = milestones.length;
  return (
    <details className="group mt-8 rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-[var(--radius-card)] p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="text-2xl">
          🌿
        </span>
        <span className="flex-1">
          <span className="block text-[16px] font-bold text-ink">A tua Seed cresceu contigo</span>
          <span className="block text-[13px] text-muted">Opcional · só por diversão</span>
        </span>
        <span aria-hidden className="text-muted transition group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="px-5 pb-5">
        {count > 0 ? (
          <>
            <p className="text-[15px] leading-snug text-ink-soft">
              Cada coisa bonita que aconteceu no teu percurso deixou uma plantinha no jardim da {seedName}.{" "}
              {count === 1 ? "Já lá está a primeira." : `Já lá estão ${count}.`}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Jardim da ${seedName}`}>
              {milestones.map((m, i) => (
                <li
                  key={m.id}
                  title={`${m.emoji} ${m.title}`}
                  className="flex size-11 items-center justify-center rounded-2xl bg-leaf-mist text-[22px]"
                >
                  <span aria-hidden>{PLANTS[i % PLANTS.length]}</span>
                  <span className="sr-only">{m.title}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-[15px] leading-snug text-ink-soft">
            Ainda não há plantinhas — e está tudo bem. Quando algo acontecer no teu percurso, aparece aqui uma folha, ao teu ritmo.
          </p>
        )}
        <p className="mt-4 text-[13px] leading-snug text-muted">
          Nada aqui expira nem se perde. A {seedName} gosta de ti da mesma forma em qualquer fase.
        </p>
        {count > 0 && (
          <Link
            href="/crescer?tab=evolucao"
            className="mt-3 inline-block text-[14px] font-semibold text-leaf underline-offset-2 hover:underline"
          >
            Ver a tua evolução
          </Link>
        )}
      </div>
    </details>
  );
}
