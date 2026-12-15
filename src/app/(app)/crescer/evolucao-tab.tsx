import { ButtonLink, Card, SectionTitle } from "@/components/ui";
import { formatMonthYear, monthsBetween } from "@/lib/format";
import { getGrowthCounts, getTimeline, monthParam } from "@/lib/services/growth";
import { StatTiles, Timeline } from "./_components/evolution";

/** Versão compacta de "A tua evolução" dentro do separador Crescer. */
export async function EvolucaoTab({ userId, createdAt }: { userId: string; createdAt: Date }) {
  const [counts, timeline] = await Promise.all([getGrowthCounts(userId), getTimeline(userId, createdAt)]);
  const now = new Date();
  const recent = timeline.slice(0, 5);

  return (
    <>
      <p className="mb-4 text-[16px] leading-snug text-muted">Não contamos dias. Mostramos quem te tornaste.</p>
      <StatTiles months={monthsBetween(createdAt, now)} projects={counts.projects} techniques={counts.newTechniques} />

      <Card className="mt-4">
        <ul className="grid grid-cols-2 gap-y-3 text-[15px]">
          <li>
            <span className="font-bold text-ink">{counts.exercisesCompleted}</span>{" "}
            <span className="text-muted">{counts.exercisesCompleted === 1 ? "exercício completo" : "exercícios completos"}</span>
          </li>
          <li>
            <span className="font-bold text-ink">{counts.finishedProjects}</span>{" "}
            <span className="text-muted">{counts.finishedProjects === 1 ? "projeto terminado" : "projetos terminados"}</span>
          </li>
          <li>
            <span className="font-bold text-ink">{counts.posts}</span>{" "}
            <span className="text-muted">{counts.posts === 1 ? "partilha" : "partilhas"}</span>
          </li>
          <li>
            <span className="font-bold text-ink">{counts.peopleHelped}</span>{" "}
            <span className="text-muted">{counts.peopleHelped === 1 ? "pessoa ajudada" : "pessoas ajudadas"}</span>
          </li>
        </ul>
      </Card>

      <SectionTitle>Linha do tempo</SectionTitle>
      <Timeline events={recent} />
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
