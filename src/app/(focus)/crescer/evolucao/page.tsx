import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Card, EmptyState, SectionTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { TIME_ZONE, formatMonthYear, monthStart } from "@/lib/format";
import { getGrowthSummary, interestResolver, monthParam, type GrowthSummary } from "@/lib/services/growth";
import { CreationTile, StatTiles, Timeline, creationCaptions, focusRing } from "@/app/(app)/crescer/_components/evolution";

export const metadata: Metadata = { title: "A tua evolução" };

const TIMELINE_LIMIT = 40;

function monthName(date: Date) {
  return new Intl.DateTimeFormat("pt-PT", { month: "long", timeZone: TIME_ZONE }).format(date).toLowerCase();
}

export default async function EvolucaoPage() {
  const user = await requireOnboardedUser();
  const [summary, interestOf] = await Promise.all([getGrowthSummary(user.id), interestResolver(user.id)]);
  const now = new Date();

  const first = summary.firstCreation;
  const latest = summary.latestCreation && summary.latestCreation.id !== first?.id ? summary.latestCreation : null;
  const fallbackSlug = summary.primaryInterestSlug;
  const firstSlug = first?.interestSlug ?? fallbackSlug;
  const captions = creationCaptions(firstSlug);
  const emojiFor = (slug: string | null) => (slug ? interestOf(slug).emoji : "🌱");
  const timeline = summary.timeline.slice(0, TIMELINE_LIMIT);

  return (
    <>
      <TopBar back="/crescer" />
      <h1 className="mt-3 text-[32px] font-bold leading-[1.12] tracking-tight text-ink">A tua evolução</h1>
      <p className="mt-2 mb-5 text-[16px] leading-snug text-muted">Não contamos dias. Mostramos quem te tornaste.</p>

      <Card className="p-4">
        {first ? (
          <div className="grid grid-cols-2 gap-3">
            <CreationTile creation={first} caption={captions.first} emoji={emojiFor(first.interestSlug)} tone="stone" />
            <CreationTile
              creation={latest}
              caption={creationCaptions(latest?.interestSlug ?? firstSlug).latest}
              emoji={emojiFor(latest?.interestSlug ?? null)}
              tone="glow"
            />
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <span aria-hidden className="inline-flex size-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-peach to-lilac text-[36px]">
              {emojiFor(fallbackSlug)}
            </span>
            <p className="text-[15px] leading-snug text-ink-soft">
              Quando criares algo num exercício ou num projeto, a tua primeira criação fica guardada aqui — para um dia a
              comparares com a mais recente.
            </p>
          </div>
        )}
      </Card>

      <div className="mt-4">
        <StatTiles months={summary.monthsCreating} projects={summary.counts.projects} techniques={summary.counts.newTechniques} />
      </div>

      <SectionTitle>Linha do tempo</SectionTitle>
      <Timeline events={timeline} />
      {summary.timeline.length > timeline.length && (
        <p className="mt-3 text-[14px] text-muted">
          Mostramos os {TIMELINE_LIMIT} momentos mais recentes. Os relatórios mensais guardam o resto da história.
        </p>
      )}

      <Comparison summary={summary} />
      {summary.yearly && <Yearly yearly={summary.yearly} />}

      <div className="mt-auto pt-8">
        <ButtonLink href={`/crescer/relatorio/${monthParam(now)}`} variant="secondary">
          <span aria-hidden>📄</span> Relatório mensal de {monthName(now)}
        </ButtonLink>
      </div>
    </>
  );
}

function Comparison({ summary }: { summary: GrowthSummary }) {
  const { comparison } = summary;
  const rows = comparison.rows.filter((r) => r.now > 0 || r.then > 0);
  const title = `${comparison.sinceLabel} vs agora`;

  return (
    <section aria-labelledby="comparacao-titulo">
      <SectionTitle>
        <span id="comparacao-titulo">{title}</span>
      </SectionTitle>
      {rows.length === 0 ? (
        <EmptyState emoji="🌱" title="Ainda estás no começo">
          À medida que fores criando, mostramos aqui o caminho que já fizeste.
        </EmptyState>
      ) : (
        <Card>
          <table className="w-full text-[15px]">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr className="text-left text-[13px] text-muted">
                <th scope="col" className="pb-2 font-semibold">
                  <span className="sr-only">Indicador</span>
                </th>
                <th scope="col" className="pb-2 text-right font-semibold">
                  {comparison.sinceLabel === "No início" ? "No início" : formatMonthYear(comparison.since)}
                </th>
                <th scope="col" className="pb-2 text-right font-semibold">
                  Agora
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const diff = r.now - r.then;
                return (
                  <tr key={r.key} className="border-t border-line/70">
                    <th scope="row" className="py-2.5 pr-2 text-left font-medium text-ink-soft">
                      {r.label}
                    </th>
                    <td className="py-2.5 text-right text-muted">{r.then}</td>
                    <td className="py-2.5 pl-3 text-right font-bold text-ink">
                      {r.now}
                      {diff > 0 && <span className="ml-1.5 text-[13px] font-semibold text-leaf">+{diff}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {comparison.learned.length > 0 && (
            <div className="mt-4 rounded-2xl bg-leaf-mist p-3.5">
              <div className="text-[14px] font-semibold text-ink">Coisas que aprendeste desde então</div>
              <ul className="mt-1.5 space-y-1">
                {comparison.learned.map((e) => (
                  <li key={e.id}>
                    <Link href={`/exercicios/${e.id}`} className={cn("rounded text-[14px] text-ink-soft hover:underline", focusRing)}>
                      <span aria-hidden className="text-leaf">
                        ✓
                      </span>{" "}
                      {e.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </section>
  );
}

function Yearly({ yearly }: { yearly: NonNullable<GrowthSummary["yearly"]> }) {
  const stats = [
    { value: yearly.exercisesCompleted, one: "exercício completo", many: "exercícios completos" },
    { value: yearly.projectsStarted, one: "projeto começado", many: "projetos começados" },
    { value: yearly.projectsFinished, one: "projeto terminado", many: "projetos terminados" },
    { value: yearly.posts, one: "partilha", many: "partilhas" },
    { value: yearly.peopleHelped, one: "pessoa ajudada", many: "pessoas ajudadas" },
  ].filter((s) => s.value > 0);
  const busiest = yearly.busiestMonth ? monthStart(yearly.busiestMonth.year, yearly.busiestMonth.month) : null;

  return (
    <section aria-labelledby="retrospetiva-titulo">
      <SectionTitle>
        <span id="retrospetiva-titulo">O teu último ano</span>
      </SectionTitle>
      <Card tint="sun">
        <p className="text-[14px] text-sun-ink">
          De {formatMonthYear(yearly.from).toLowerCase()} a {formatMonthYear(yearly.to).toLowerCase()}
        </p>
        {stats.length > 0 ? (
          <ul className="mt-3 grid grid-cols-2 gap-2.5">
            {stats.map((s) => (
              <li key={s.one} className="rounded-2xl bg-white/70 px-3.5 py-2.5">
                <div className="text-[20px] font-bold text-ink">{s.value}</div>
                <div className="text-[13px] text-ink-soft">{s.value === 1 ? s.one : s.many}</div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[15px] text-ink-soft">Um ano mais tranquilo. A tua semente continua aqui, pronta para quando quiseres.</p>
        )}
        {yearly.favouriteInterest && (
          <p className="mt-3 text-[15px] text-ink-soft">
            O interesse onde mais praticaste foi{" "}
            <strong className="text-ink">
              <span aria-hidden>{yearly.favouriteInterest.emoji}</span> {yearly.favouriteInterest.name}
            </strong>
            .
          </p>
        )}
        {busiest && (
          <p className="mt-1.5 text-[15px] text-ink-soft">
            O mês com mais criações foi{" "}
            <Link
              href={`/crescer/relatorio/${monthParam(busiest)}`}
              className={cn("rounded font-semibold text-ink underline underline-offset-2", focusRing)}
            >
              {formatMonthYear(busiest).toLowerCase()}
            </Link>
            .
          </p>
        )}
        {yearly.milestones.length > 0 && (
          <div className="mt-3">
            <div className="text-[14px] font-semibold text-ink">Conquistas deste ano</div>
            <ul className="mt-1.5 flex flex-wrap gap-2">
              {yearly.milestones.map((m) => (
                <li key={m.id} className="rounded-full bg-white/80 px-3 py-1 text-[13px] font-medium text-ink">
                  <span aria-hidden>{m.emoji}</span> {m.title}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </section>
  );
}
