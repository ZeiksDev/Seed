import Link from "next/link";
import { daysLeftLabel, participantsLabel, type ChallengeSummary } from "@/lib/services/challenges";

/** Linha compacta de um desafio (para listas de "outros desafios"). */
export function ChallengeRow({ challenge, now }: { challenge: ChallengeSummary; now: Date }) {
  return (
    <li>
      <Link
        href={`/desafios/${challenge.slug}`}
        className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)] transition hover:bg-cream-dark/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-leaf-soft text-2xl" aria-hidden>
          {challenge.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold leading-snug text-ink">{challenge.title}</span>
          <span className="block text-[14px] text-muted">
            {participantsLabel(challenge.participantCount)}
            {challenge.joined && " · estás a participar"}
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-sun px-3 py-1 text-[13px] font-semibold text-sun-ink">{daysLeftLabel(challenge.endsAt, now)}</span>
      </Link>
    </li>
  );
}
