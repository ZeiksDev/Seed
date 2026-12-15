import Link from "next/link";
import { Mascot, type MascotProps } from "@/components/mascot";
import { celebrateLine } from "@/lib/seed-voice";

/** Painel de celebração depois de concluir um exercício. */
export function Celebration({
  mascot,
  personality,
  seedName,
  milestones,
  stage = null,
}: {
  mascot: MascotProps;
  personality: string;
  seedName: string;
  milestones: { id: string; emoji: string; title: string }[];
  /** Etapa que este exercício fechou e a que se abriu a seguir (null se era a última). */
  stage?: { finished: string; opened: string | null } | null;
}) {
  return (
    <section aria-live="polite" className="animate-pop mb-4 rounded-[var(--radius-card)] bg-leaf-soft p-6 text-center">
      <Mascot {...mascot} mood="excited" size={112} animated className="mx-auto" title={seedName} />
      <h2 className="mt-3 text-[24px] font-bold leading-tight text-ink">{stage ? "Etapa concluída!" : "Exercício concluído!"}</h2>
      <p className="mt-2 text-[16px] leading-snug text-ink-soft">
        <span className="font-semibold">{seedName}:</span> “{celebrateLine(personality)}”
      </p>
      {stage && (
        <div className="mt-4 rounded-2xl bg-white px-4 py-4 text-left">
          <p className="text-[12px] font-bold uppercase tracking-wide text-leaf-dark">
            <span aria-hidden>🌿</span> Etapa concluída
          </p>
          <p className="mt-1 text-[16px] font-semibold leading-snug text-ink">{stage.finished}</p>
          <p className="mt-2 text-[15px] leading-snug text-ink-soft">
            {stage.opened ? (
              <>
                Abriu a etapa seguinte: <span className="font-semibold text-ink">{stage.opened}</span>
              </>
            ) : (
              "Chegaste ao fim deste percurso. Tudo o que criaste pelo caminho continua aqui."
            )}
          </p>
          <Link
            href="/crescer?tab=percurso"
            className="mt-3 inline-block text-[15px] font-semibold text-leaf-dark underline underline-offset-2 hover:text-leaf focus-visible:outline-2 focus-visible:outline-leaf"
          >
            Ver o meu percurso
          </Link>
        </div>
      )}
      {milestones.length > 0 && (
        <ul className="mt-4 space-y-2 text-left">
          {milestones.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
              <span aria-hidden className="text-2xl">
                {m.emoji}
              </span>
              <span>
                <span className="block text-[12px] font-bold uppercase tracking-wide text-leaf">Nova conquista</span>
                <span className="block text-[15px] font-semibold text-ink">{m.title}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
