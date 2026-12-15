import Link from "next/link";
import { cn } from "@/lib/cn";
import { formatMonthShort, formatMonthYear } from "@/lib/format";
import { uploadUrl } from "@/lib/uploads";
import type { Creation, TimelineEvent } from "@/lib/services/growth";

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

// ---------- Estatísticas ----------

export function StatTiles({ months, projects, techniques }: { months: number; projects: number; techniques: number }) {
  const tiles = [
    months === 0
      ? { value: "1.º mês", label: "a criar" }
      : { value: `${months} ${months === 1 ? "mês" : "meses"}`, label: "a criar" },
    { value: String(projects), label: projects === 1 ? "projeto" : "projetos" },
    { value: String(techniques), label: techniques === 1 ? "técnica nova" : "técnicas novas" },
  ];
  return (
    <ul className="grid grid-cols-3 gap-2.5">
      {tiles.map((t) => (
        <li key={t.label} className="rounded-2xl border border-line bg-white px-3.5 py-3">
          <div className="text-[20px] font-bold leading-tight text-leaf">{t.value}</div>
          <div className="mt-0.5 text-[13px] leading-tight text-muted">{t.label}</div>
        </li>
      ))}
    </ul>
  );
}

// ---------- Linha do tempo ----------

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="space-y-3">
      {events.map((e) => {
        const text = <span className="text-[16px] leading-snug text-ink">{e.text}</span>;
        return (
          <li key={e.id} className="flex items-start gap-3">
            <time
              dateTime={e.date.toISOString()}
              title={formatMonthYear(e.date)}
              className="w-10 shrink-0 pt-0.5 text-[12px] font-bold tracking-wide text-leaf"
            >
              {formatMonthShort(e.date)}
            </time>
            <span aria-hidden className="mt-[7px] size-2.5 shrink-0 rounded-full bg-leaf" />
            {e.href ? (
              <Link href={e.href} className={cn("min-w-0 rounded hover:underline", focusRing)}>
                {text}
              </Link>
            ) : (
              <span className="min-w-0">{text}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

// ---------- Criações (primeira vs mais recente) ----------

type Noun = { first: string; latest: string };
const NOUNS: Record<string, Noun> = {
  "digital-art": { first: "O primeiro desenho", latest: "O mais recente" },
  photography: { first: "A primeira fotografia", latest: "A mais recente" },
  "3d-modelling": { first: "O primeiro modelo", latest: "O mais recente" },
  "video-editing": { first: "O primeiro vídeo", latest: "O mais recente" },
  "music-production": { first: "A primeira música", latest: "A mais recente" },
  programming: { first: "O primeiro programa", latest: "O mais recente" },
  "game-development": { first: "O primeiro jogo", latest: "O mais recente" },
  woodworking: { first: "A primeira peça", latest: "A mais recente" },
  writing: { first: "O primeiro texto", latest: "O mais recente" },
};
const DEFAULT_NOUN: Noun = { first: "A primeira criação", latest: "A mais recente" };

export function creationCaptions(interestSlug: string | null | undefined): Noun {
  return (interestSlug && NOUNS[interestSlug]) || DEFAULT_NOUN;
}

export function CreationTile({
  creation,
  caption,
  emoji,
  tone,
}: {
  creation: Creation | null;
  caption: string;
  emoji: string;
  tone: "stone" | "glow";
}) {
  const tile = (
    <div
      className={cn(
        "flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl",
        tone === "stone" ? "bg-gradient-to-b from-cream-dark/70 to-cream-dark" : "bg-gradient-to-b from-peach to-lilac",
      )}
    >
      {creation?.upload ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={uploadUrl(creation.upload.id)} alt={creation.label} className="size-full object-cover" loading="lazy" />
      ) : (
        <span aria-hidden className="text-[44px]">
          {creation ? emoji : "🌱"}
        </span>
      )}
    </div>
  );

  return (
    <figure className="min-w-0">
      {creation ? (
        <Link href={creation.href} className={cn("block rounded-2xl", focusRing)} aria-label={`${caption}: ${creation.label}`}>
          {tile}
        </Link>
      ) : (
        tile
      )}
      <figcaption className="mt-2.5">
        <div className="text-[14px] font-bold text-leaf">{creation ? formatMonthYear(creation.date) : "Em breve"}</div>
        <div className="text-[15px] text-ink">{creation ? caption : "A próxima criação"}</div>
        {creation && <div className="mt-0.5 truncate text-[13px] text-muted">{creation.label}</div>}
      </figcaption>
    </figure>
  );
}
