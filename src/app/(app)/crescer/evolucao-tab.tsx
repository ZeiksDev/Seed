import { ButtonLink, Card, EmptyState, SectionTitle } from "@/components/ui";
import { formatMonthYear, monthsBetween } from "@/lib/format";
import { getGrowthCounts, getTimeline, monthParam } from "@/lib/services/growth";
import { StatTiles, Timeline } from "./_components/evolution";

/** Versão compacta de "A tua evolução" dentro do separador Crescer (só dados reais da pessoa). */
export async function EvolucaoTab({ userId, createdAt }: { userId: string; createdAt: Date }) {
  const [counts, timeline] = await Promise.all([getGrowthCounts(userId), getTimeline(userId, createdAt)]);
  const now = new Date();
  const recent = timeline.slice(0, 5);
  const rows = [
    { value: counts.attempts, one: "resposta dada", many: "respostas dadas" },
    { value: counts.hobbiesPractised, one: "passatempo praticado", many: "passatempos praticados" },
    { value: counts.milestones, one: "conquista", many: "conquistas" },
    { value: counts.projects, one: "projeto", many: "projetos" },
    { value: counts.posts, one: "partilha", many: "partilhas" },
    { value: counts.peopleHelped, one: "pessoa ajudada", many: "pessoas ajudadas" },
  ];

  return (
    <>
      <p className="mb-4 text-[16px] leading-snug text-muted">Não contamos dias. Mostramos o que já aprendeste.</p>
      <StatTiles months={monthsBetween(createdAt, now)} lessons={counts.lessonsCompleted} solved={counts.exercisesSolved} />

      <Card className="mt-4">
        <ul className="grid grid-cols-2 gap-y-3 text-[15px]">
          {rows.map((r) => (
            <li key={r.one}>
              <span className="font-bold text-ink">{r.value}</span> <span className="text-muted">{r.value === 1 ? r.one : r.many}</span>
            </li>
          ))}
        </ul>
      </Card>

      <SectionTitle>Linha do tempo</SectionTitle>
      {counts.attempts === 0 && timeline.length <= 1 ? (
        <EmptyState emoji="🌱" title="A tua história começa no primeiro exercício">
          Quando responderes ao primeiro exercício, cada passo importante fica guardado aqui.
        </EmptyState>
      ) : (
        <Timeline events={recent} />
      )}
      {timeline.length > recent.length && (
        <p className="mt-3 text-[14px] text-muted">
          E mais {timeline.length - recent.length} {timeline.length - recent.length === 1 ? "momento" : "momentos"} desde{" "}
          {formatMonthYear(createdAt).toLowerCase()}.
        </p>
      )}

      <ButtonLink href="/crescer/evolucao" className="mt-6">
        Ver a minha evolução completa
      </ButtonLink>
      <ButtonLink href={`/crescer/relatorio/${monthParam(now)}`} variant="secondary" className="mt-3">
        <span aria-hidden>📄</span> Relatório deste mês
      </ButtonLink>
    </>
  );
}
