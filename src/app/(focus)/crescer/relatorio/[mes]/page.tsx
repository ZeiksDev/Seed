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
import { formatDate, formatMonthYear, monthStart, startOfMonth } from "@/lib/format";
import { POST_TYPE_META } from "@/lib/services/community";
import { getMonthlyReport, monthParam, monthlySummaryLine, parseMonthParam, type HobbyRef } from "@/lib/services/growth";
import { getSeedProfile } from "@/lib/services/seed";
import { focusRing } from "@/app/(app)/crescer/_components/evolution";
import { PROJECT_STATUS_META } from "@/app/(app)/crescer/_components/project-status";

export async function generateMetadata(props: PageProps<"/crescer/relatorio/[mes]">): Promise<Metadata> {
  const { mes } = await props.params;
  const parsed = parseMonthParam(mes);
  if (!parsed) return { title: "Relatório mensal" };
  return { title: `Relatório de ${formatMonthYear(monthStart(parsed.year, parsed.month))}` };
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export default async function RelatorioPage(props: PageProps<"/crescer/relatorio/[mes]">) {
  const user = await requireOnboardedUser();
  const { mes } = await props.params;
  const parsed = parseMonthParam(mes);
  if (!parsed) notFound();

  // Meses no calendário de Lisboa (o servidor corre em UTC).
  const start = monthStart(parsed.year, parsed.month);
  const firstMonth = startOfMonth(user.createdAt);
  const currentMonth = startOfMonth(new Date());
  if (start > currentMonth || start < firstMonth) notFound();

  const [report, profile] = await Promise.all([getMonthlyReport(user.id, parsed.year, parsed.month), getSeedProfile(user.id)]);

  const prev = monthStart(parsed.year, parsed.month - 1);
  const next = monthStart(parsed.year, parsed.month + 1);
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
            { value: report.exercisesSolved.length, label: report.exercisesSolved.length === 1 ? "exercício resolvido" : "exercícios resolvidos" },
            { value: report.lessonsCompleted.length, label: report.lessonsCompleted.length === 1 ? "lição concluída" : "lições concluídas" },
            { value: report.attempts, label: report.attempts === 1 ? "resposta dada" : "respostas dadas" },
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

      {report.hobbiesPractised.length > 0 && (
        <Section title="Passatempos praticados" emoji="🌱">
          <ul className="flex flex-wrap gap-2">
            {report.hobbiesPractised.map((h) => (
              <li key={h.slug} className="rounded-full bg-cream px-3 py-1 text-[13px] font-medium text-ink-soft">
                <span aria-hidden>{h.emoji}</span> {h.name} · {plural(h.attempts, "resposta", "respostas")}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {report.lessonsCompleted.length > 0 && (
        <Section title="Lições concluídas" emoji="🪜">
          <ul className="space-y-2">
            {report.lessonsCompleted.map((l) => (
              <li key={l.id}>
                <HobbyLink hobby={l.hobby}>
                  <span aria-hidden>{l.hobby.emoji}</span>
                  <span className="min-w-0 flex-1 text-[15px] text-ink">
                    {l.title} <span className="text-muted">· {l.hobby.name}</span>
                  </span>
                  <span className="shrink-0 text-[13px] text-muted">{formatDate(l.completedAt)}</span>
                </HobbyLink>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {report.exercisesSolved.length > 0 && (
        <Section title="Exercícios resolvidos" emoji="🥇">
          <ul className="space-y-2">
            {report.exercisesSolved.map((e) => (
              <li key={e.id}>
                <HobbyLink hobby={e.hobby}>
                  <span aria-hidden>{e.hobby.emoji}</span>
                  <span className="min-w-0 flex-1 text-[15px] text-ink">
                    {e.title} <span className="text-muted">· {e.lessonTitle}</span>
                  </span>
                  <span className="shrink-0 text-[13px] text-muted">{formatDate(e.solvedAt)}</span>
                </HobbyLink>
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
                      <Badge tone={status.tone} size="sm" className="shrink-0">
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
              ? "Se te apetecer, um exercício curto já é um bom começo."
              : "Descansar também faz crescer. O teu percurso continua exatamente onde o deixaste."}
          </p>
          {isCurrent && (
            <Link href="/comecar" className={cn("mt-2 inline-block rounded font-semibold text-leaf hover:underline", focusRing)}>
              Um desafio curto agora →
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

function HobbyLink({ hobby, children }: { hobby: HobbyRef; children: ReactNode }) {
  const className = "flex items-start gap-2 rounded-lg";
  if (!hobby.href) return <div className={className}>{children}</div>;
  return (
    <Link href={hobby.href} className={cn(className, "hover:underline", focusRing)}>
      {children}
    </Link>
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
