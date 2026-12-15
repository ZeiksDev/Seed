import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AttachmentView } from "@/components/attachment-view";
import { MascotBubble } from "@/components/mascot-bubble";
import { Badge, Card, SectionTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { formatDate, formatMonthYear } from "@/lib/format";
import { POST_TYPE_META } from "@/lib/services/community";
import { getMonthlyReport, interestResolver, monthParam, monthlySummaryLine, parseMonthParam } from "@/lib/services/growth";
import { getSeedProfile } from "@/lib/services/seed";
import { focusRing } from "@/app/(app)/crescer/_components/evolution";
import { PROJECT_STATUS_META } from "@/app/(app)/crescer/_components/project-status";

export async function generateMetadata(props: PageProps<"/crescer/relatorio/[mes]">): Promise<Metadata> {
  const { mes } = await props.params;
  const parsed = parseMonthParam(mes);
  if (!parsed) return { title: "Relatório mensal" };
  return { title: `Relatório de ${formatMonthYear(new Date(parsed.year, parsed.month - 1, 1))}` };
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export default async function RelatorioPage(props: PageProps<"/crescer/relatorio/[mes]">) {
  const user = await requireOnboardedUser();
  const { mes } = await props.params;
  const parsed = parseMonthParam(mes);
  if (!parsed) notFound();

  const now = new Date();
  const start = new Date(parsed.year, parsed.month - 1, 1);
  const firstMonth = new Date(user.createdAt.getFullYear(), user.createdAt.getMonth(), 1);
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  if (start > currentMonth || start < firstMonth) notFound();

  const [report, profile, interestOf] = await Promise.all([
    getMonthlyReport(user.id, parsed.year, parsed.month),
    getSeedProfile(user.id),
    interestResolver(user.id),
  ]);

  const prev = new Date(parsed.year, parsed.month - 2, 1);
  const next = new Date(parsed.year, parsed.month, 1);
  const hasPrev = prev >= firstMonth;
  const hasNext = next <= currentMonth;
  const isCurrent = start.getTime() === currentMonth.getTime();
  const label = formatMonthYear(start);

  return (
    <>
      <TopBar back="/crescer/evolucao" />
      <h1 className="mt-3 text-[30px] font-bold leading-[1.12] tracking-tight text-ink">Relatório de {label}</h1>
      {isCurrent && <p className="mt-1.5 text-[15px] text-muted">Este mês ainda está a acontecer.</p>}

      <MascotBubble seed={profile.mascot} className="mt-5">
        {monthlySummaryLine(report)}
      </MascotBubble>

      {report.total > 0 && (
        <ul className="mt-5 grid grid-cols-3 gap-2.5">
          {[
            { value: report.exercises.length, label: report.exercises.length === 1 ? "exercício" : "exercícios" },
            { value: report.activities.total, label: report.activities.total === 1 ? "atividade" : "atividades" },
            { value: report.postsTotal, label: report.postsTotal === 1 ? "partilha" : "partilhas" },
          ].map((s) => (
            <li key={s.label} className="rounded-2xl border border-line bg-white px-3.5 py-3">
              <div className="text-[22px] font-bold leading-tight text-leaf">{s.value}</div>
              <div className="text-[13px] text-muted">{s.label}</div>
            </li>
          ))}
        </ul>
      )}

      {report.images.length > 0 && (
        <section aria-labelledby="criacoes">
          <SectionTitle>
            <span id="criacoes">O que criaste</span>
          </SectionTitle>
          <ul className="grid grid-cols-2 gap-2.5">
            {report.images.map((img) => (
              <li key={img.id}>
                <AttachmentView upload={img} className="aspect-square max-h-none" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {report.exercises.length > 0 && (
        <Section title="Exercícios completos" emoji="🥇">
          <ul className="space-y-2">
            {report.exercises.map((e) => {
              const interest = interestOf(e.interestSlug);
              return (
                <li key={e.id}>
                  <Link href={`/exercicios/${e.id}`} className={cn("flex items-start gap-2 rounded-lg hover:underline", focusRing)}>
                    <span aria-hidden>{interest.emoji}</span>
                    <span className="min-w-0 flex-1 text-[15px] text-ink">{e.title}</span>
                    <span className="shrink-0 text-[13px] text-muted">{formatDate(e.completedAt)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {report.stagesCompleted.length > 0 && (
        <Section title="Etapas concluídas" emoji="🪜">
          <ul className="space-y-1.5">
            {report.stagesCompleted.map((s) => {
              const interest = interestOf(s.interestSlug);
              return (
                <li key={s.id} className="text-[15px] text-ink">
                  <span aria-hidden>{interest.emoji}</span> {s.title} <span className="text-muted">· {interest.name}</span>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {report.activities.total > 0 && (
        <Section title="Pequenas atividades" emoji="✨">
          <p className="mb-2 text-[15px] text-ink-soft">
            {plural(report.activities.total, "atividade", "atividades")}
            {report.activities.minutes > 0 && ` · cerca de ${plural(report.activities.minutes, "minuto", "minutos")} a experimentar`}
          </p>
          <ul className="flex flex-wrap gap-2">
            {report.activities.byTitle.map((a) => (
              <li key={a.title} className="rounded-full bg-cream px-3 py-1 text-[13px] font-medium text-ink-soft">
                {a.title}
                {a.count > 1 && ` ×${a.count}`}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(report.projectsTouched.length > 0 || report.projectsFinished.length > 0) && (
        <Section title="Projetos" emoji="📁">
          {report.projectsFinished.length > 0 && (
            <p className="mb-2 text-[15px] font-semibold text-ink">
              <span aria-hidden>🎉</span> Terminaste {report.projectsFinished.map((p) => `“${p.title}”`).join(", ")}
            </p>
          )}
          {report.projectsTouched.length > 0 && (
            <ul className="space-y-2">
              {report.projectsTouched.map((p) => {
                const status = PROJECT_STATUS_META[p.status as keyof typeof PROJECT_STATUS_META] ?? PROJECT_STATUS_META.in_progress;
                return (
                  <li key={p.id}>
                    <Link href={`/projetos/${p.id}`} className={cn("flex items-center gap-2 rounded-lg hover:underline", focusRing)}>
                      <span className="min-w-0 flex-1 truncate text-[15px] text-ink">{p.title}</span>
                      {p.entries > 0 && (
                        <span className="shrink-0 text-[13px] text-muted">{plural(p.entries, "entrada", "entradas")}</span>
                      )}
                      <Badge tone={status.tone} className="shrink-0 px-2.5 py-0.5 text-[12px]">
                        {status.label}
                      </Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      )}

      {(report.postsTotal > 0 || report.commentsGiven > 0) && (
        <Section title="Comunidade" emoji="💬">
          {report.postsByType.length > 0 && (
            <ul className="mb-2 flex flex-wrap gap-2">
              {report.postsByType.map((p) => (
                <li key={p.type} className="rounded-full bg-cream px-3 py-1 text-[13px] font-medium text-ink-soft">
                  <span aria-hidden>{POST_TYPE_META[p.type].emoji}</span> {POST_TYPE_META[p.type].label} · {p.count}
                </li>
              ))}
            </ul>
          )}
          {report.commentsGiven > 0 && (
            <p className="text-[15px] text-ink-soft">
              {plural(report.commentsGiven, "resposta dada", "respostas dadas")}
              {report.peopleHelped > 0 && ` · ajudaste ${plural(report.peopleHelped, "pessoa", "pessoas")}`}
            </p>
          )}
        </Section>
      )}

      {report.milestones.length > 0 && (
        <Section title="Conquistas" emoji="🌟">
          <ul className="grid grid-cols-2 gap-2.5">
            {report.milestones.map((m, i) => (
              <li key={m.id} className={cn("rounded-2xl p-3.5", i % 2 === 0 ? "bg-sun" : "bg-lilac")}>
                <div aria-hidden className="text-[22px] leading-none">
                  {m.emoji}
                </div>
                <div className="mt-1.5 text-[14px] font-semibold leading-snug text-ink">{m.title}</div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {report.total === 0 && (
        <Card tint="leaf" className="mt-6">
          <p className="text-[15px] leading-snug text-ink-soft">
            {isCurrent
              ? "Se te apetecer, uma pequena atividade de 5 minutos já é um bom começo."
              : "Descansar também faz crescer. O teu percurso continua exatamente onde o deixaste."}
          </p>
          {isCurrent && (
            <Link href="/comecar" className={cn("mt-2 inline-block rounded font-semibold text-leaf hover:underline", focusRing)}>
              Experimentar algo pequeno →
            </Link>
          )}
        </Card>
      )}

      <nav aria-label="Navegar entre meses" className="mt-auto flex items-center justify-between gap-3 pt-8">
        {hasPrev ? (
          <Link
            href={`/crescer/relatorio/${monthParam(prev)}`}
            className={cn("inline-flex h-11 items-center gap-1 rounded-xl border border-line bg-white px-3.5 text-[14px] font-semibold text-ink hover:bg-cream-dark/40", focusRing)}
          >
            <ChevronLeft className="size-4" aria-hidden /> {formatMonthYear(prev)}
          </Link>
        ) : (
          <span />
        )}
        {hasNext ? (
          <Link
            href={`/crescer/relatorio/${monthParam(next)}`}
            className={cn("inline-flex h-11 items-center gap-1 rounded-xl border border-line bg-white px-3.5 text-[14px] font-semibold text-ink hover:bg-cream-dark/40", focusRing)}
          >
            {formatMonthYear(next)} <ChevronRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}

function Section({ title, emoji, children }: { title: string; emoji: string; children: ReactNode }) {
  return (
    <section>
      <SectionTitle>
        <span>
          <span aria-hidden>{emoji}</span> {title}
        </span>
      </SectionTitle>
      <Card>{children}</Card>
    </section>
  );
}
