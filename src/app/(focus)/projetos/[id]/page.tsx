import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AttachmentView } from "@/components/attachment-view";
import { PostCard } from "@/components/post-card";
import { Avatar, Badge, ButtonLink, EmptyState, SectionTitle, TopBar } from "@/components/ui";
import { getCurrentUser, requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { formatDate, formatMonthYear, timeAgo } from "@/lib/format";
import { getPostForViewer, type FeedPost } from "@/lib/services/community";
import { uploadKind } from "@/lib/uploads";
import { PROJECT_STATUS_META } from "@/app/(app)/crescer/_components/project-status";
import { deleteEntry, deleteProject } from "../actions";
import { ConfirmButton } from "./confirm-button";
import { EditProject } from "./edit-project";
import { EntryForm } from "./entry-form";
import { StatusChips } from "./status-chips";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";
const LINKED_POSTS = 10;

async function loadProject(id: string) {
  if (!id || id.length > 64) return null;
  return db.project.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, avatarColor: true } },
      cover: { select: { id: true, mimeType: true, originalName: true } },
      entries: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        include: { upload: { select: { id: true, mimeType: true, originalName: true } } },
      },
    },
  });
}

export async function generateMetadata(props: PageProps<"/projetos/[id]">): Promise<Metadata> {
  // Comunidade fechada: sem sessão não revelamos nada (os metadados são enviados antes do redirect)
  const viewer = await getCurrentUser();
  if (!viewer?.onboardedAt) return { title: "Projeto" };
  const { id } = await props.params;
  const project = id && id.length <= 64 ? await db.project.findUnique({ where: { id }, select: { title: true } }) : null;
  return { title: project?.title ?? "Projeto" };
}

export default async function ProjetoPage(props: PageProps<"/projetos/[id]">) {
  const viewer = await requireOnboardedUser();
  const { id } = await props.params;
  const project = await loadProject(id);
  if (!project) notFound();

  const isOwner = project.userId === viewer.id;
  const [ownerInterest, postRows] = await Promise.all([
    db.userInterest.findUnique({
      where: { userId_interestSlug: { userId: project.userId, interestSlug: project.interestSlug } },
      select: { customName: true },
    }),
    db.post.findMany({
      where: { projectId: project.id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: LINKED_POSTS,
      select: { id: true },
    }),
  ]);
  const posts = (await Promise.all(postRows.map((p) => getPostForViewer(p.id, viewer.id)))).filter(
    (p): p is FeedPost => p !== null,
  );

  const interest = getInterest(project.interestSlug, ownerInterest?.customName);
  const status = PROJECT_STATUS_META[project.status as keyof typeof PROJECT_STATUS_META] ?? PROJECT_STATUS_META.in_progress;
  const coverIsImage = project.cover && uploadKind(project.cover.mimeType) === "image";
  const shareHref = `/comunidade/nova?tipo=showcase&projeto=${project.id}&voltar=${encodeURIComponent(`/projetos/${project.id}`)}`;
  const now = new Date();

  return (
    <>
      <TopBar back={isOwner ? "/crescer?tab=projetos" : `/perfil/${project.userId}`} title={isOwner ? "O meu projeto" : "Projeto"} />

      {coverIsImage ? (
        <AttachmentView upload={project.cover!} className="mt-2 aspect-[16/10] max-h-none" />
      ) : (
        <div aria-hidden className="mt-2 flex aspect-[16/7] items-center justify-center rounded-2xl bg-gradient-to-br from-leaf-mist to-sun text-[52px]">
          {interest.emoji}
        </div>
      )}

      <header className="mt-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="muted">
            <span aria-hidden>{interest.emoji}</span> {interest.name}
          </Badge>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight text-ink break-words">{project.title}</h1>
        <Link href={`/perfil/${project.user.id}`} className={cn("mt-3 inline-flex items-center gap-2.5 rounded-full pr-2", focusRing)}>
          <Avatar name={project.user.name} color={project.user.avatarColor} size={36} />
          <span className="text-[15px] font-semibold text-ink">{isOwner ? "Tu" : project.user.name}</span>
          <span className="text-[13px] text-muted">
            · começado em {formatMonthYear(project.createdAt).toLowerCase()}
            {project.status === "finished" && project.finishedAt && ` · terminado a ${formatDate(project.finishedAt)}`}
          </span>
        </Link>
        {project.description && <p className="mt-4 whitespace-pre-line text-[16px] leading-relaxed text-ink-soft">{project.description}</p>}
      </header>

      {isOwner && (
        <section aria-label="Gerir projeto" className="mt-5 space-y-4">
          <StatusChips projectId={project.id} status={project.status} />
          <div className="flex flex-wrap items-start gap-2">
            <EditProject projectId={project.id} title={project.title} description={project.description} hasCover={!!project.cover} />
            <ButtonLink href={shareHref} variant="secondary" size="sm">
              <span aria-hidden>🏆</span> Partilhar na comunidade
            </ButtonLink>
          </div>
        </section>
      )}

      <SectionTitle>Diário do projeto</SectionTitle>
      {isOwner && (
        <div className="mb-4">
          <EntryForm projectId={project.id} />
        </div>
      )}

      {project.entries.length === 0 ? (
        <EmptyState emoji="📓" title={isOwner ? "O diário ainda está em branco" : "Ainda não há entradas no diário"}>
          {isOwner
            ? "Regista uma ideia, um esboço, uma dúvida. Daqui a uns meses vais gostar de ver como tudo começou."
            : "Quando houver novidades neste projeto, aparecem aqui."}
        </EmptyState>
      ) : (
        <ol className="relative space-y-4 border-l-2 border-leaf-soft pl-5">
          {project.entries.map((entry) => (
            <li key={entry.id} className="relative">
              <span aria-hidden className="absolute -left-[27px] top-1.5 size-3 rounded-full bg-leaf ring-4 ring-cream" />
              <div className="rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between gap-2">
                  <time dateTime={entry.createdAt.toISOString()} className="text-[13px] font-semibold text-leaf">
                    {formatDate(entry.createdAt)} · {timeAgo(entry.createdAt, now)}
                  </time>
                </div>
                {entry.note && <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink">{entry.note}</p>}
                {entry.upload && <AttachmentView upload={entry.upload} className="mt-3" />}
                {isOwner && (
                  <div className="mt-3">
                    <ConfirmButton
                      action={deleteEntry.bind(null, entry.id)}
                      label="Apagar entrada"
                      question="Apagar esta entrada do diário? Não é possível desfazer."
                      confirmLabel="Sim, apagar"
                      pendingLabel="A apagar…"
                      className="rounded text-[13px] font-semibold text-muted hover:text-red-700"
                    />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="partilhas">
          <SectionTitle>
            <span id="partilhas">Partilhado na comunidade</span>
          </SectionTitle>
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {isOwner && (
        <div className="mt-10 border-t border-line pt-5">
          <ConfirmButton
            action={deleteProject.bind(null, project.id)}
            label="Apagar projeto"
            question="Apagar este projeto e todo o diário? As publicações na comunidade ficam, mas deixam de estar ligadas ao projeto."
            confirmLabel="Sim, apagar projeto"
            pendingLabel="A apagar…"
            className="rounded text-[14px] font-semibold text-red-700 hover:underline"
          />
        </div>
      )}
    </>
  );
}
