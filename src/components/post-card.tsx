import Link from "next/link";
import { AttachmentView } from "@/components/attachment-view";
import { ReactionBar } from "@/components/reaction-bar";
import { Avatar, Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import type { FeedPost } from "@/lib/services/community";
import { uploadKind } from "@/lib/uploads";

const chipBase = "inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold";

/**
 * Cartão de publicação (Server Component).
 * `variant="feed"`: texto resumido e o cartão inteiro abre a publicação.
 * `variant="full"`: texto completo e todos os anexos (ecrã de detalhe).
 */
export function PostCard({ post, variant = "feed", className }: { post: FeedPost; variant?: "feed" | "full"; className?: string }) {
  const feed = variant === "feed";
  const href = `/comunidade/${post.id}`;
  const attachments = feed ? post.attachments.slice(0, 1) : post.attachments;
  const extra = post.attachments.length - attachments.length;
  const meta = [post.interest?.name, timeAgo(post.createdAt)].filter(Boolean).join(" · ");
  const replies = `${post.commentCount} ${post.commentCount === 1 ? "resposta" : "respostas"}`;

  return (
    <article
      className={cn(
        "relative rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)]",
        feed && "transition hover:shadow-[0_1px_2px_rgb(29_42_33/0.06),0_12px_28px_-12px_rgb(29_42_33/0.2)]",
        className,
      )}
    >
      {feed && (
        <Link
          href={href}
          aria-label={`Abrir publicação de ${post.author.name}: ${post.body.slice(0, 80) || post.typeMeta.label}`}
          className="absolute inset-0 rounded-[var(--radius-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
        />
      )}

      <header className="flex items-start gap-3">
        <Avatar name={post.author.name} color={post.author.avatarColor} size={40} />
        <div className="min-w-0 flex-1">
          <Link
            href={`/perfil/${post.author.id}`}
            className="relative z-10 block truncate font-bold text-ink hover:underline focus-visible:outline-2 focus-visible:outline-leaf"
          >
            {post.author.name}
          </Link>
          <div className="truncate text-[13px] text-muted">{meta}</div>
        </div>
        <Badge tone={post.typeMeta.tone}>
          <span aria-hidden>{post.typeMeta.emoji}</span>
          {post.typeMeta.label}
        </Badge>
      </header>

      {post.body && (
        <p className={cn("mt-3 whitespace-pre-line break-words text-[16px] leading-snug text-ink", feed && "line-clamp-5")}>{post.body}</p>
      )}

      {attachments.length > 0 && (
        <div className={cn("mt-3 space-y-2", !feed && "space-y-3")}>
          {attachments.map((a) => (
            <div key={a.id} className={cn(uploadKind(a.mimeType) !== "image" && "relative z-10")}>
              <AttachmentView upload={a} />
            </div>
          ))}
          {extra > 0 && (
            <div className="text-[13px] font-semibold text-muted">
              + {extra} {extra === 1 ? "anexo" : "anexos"}
            </div>
          )}
        </div>
      )}

      {(post.wantsCritique || post.exercise || post.project || post.challenge || (post.group && !feed)) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {post.wantsCritique && <span className={cn(chipBase, "bg-leaf-soft text-leaf")}>Aceita críticas construtivas</span>}
          {post.exercise &&
            (post.exercise.href ? (
              <Link
                href={post.exercise.href}
                aria-label={`Exercício resolvido: ${post.exercise.title} (${post.exercise.hobbyName}). Abrir o percurso.`}
                className={cn(chipBase, "relative z-10 bg-sun text-sun-ink hover:underline")}
              >
                <span aria-hidden>✅</span>
                <span className="truncate">
                  {post.exercise.title} · {post.exercise.hobbyName}
                </span>
              </Link>
            ) : (
              <span className={cn(chipBase, "bg-sun text-sun-ink")}>
                <span aria-hidden>✅</span>
                <span className="truncate">
                  {post.exercise.title} · {post.exercise.hobbyName}
                </span>
              </span>
            ))}
          {post.project &&
            (post.project.isMine ? (
              <Link href={`/projetos/${post.project.id}`} className={cn(chipBase, "relative z-10 bg-peach text-peach-ink hover:underline")}>
                <span aria-hidden>📁</span>
                <span className="truncate">{post.project.title}</span>
              </Link>
            ) : (
              <span className={cn(chipBase, "bg-peach text-peach-ink")}>
                <span aria-hidden>📁</span>
                <span className="truncate">{post.project.title}</span>
              </span>
            ))}
          {post.challenge && (
            <Link
              href={`/desafios/${post.challenge.slug}`}
              className={cn(chipBase, "relative z-10 bg-lilac text-lilac-ink hover:underline")}
            >
              <span aria-hidden>{post.challenge.emoji}</span>
              <span className="truncate">Desafio: {post.challenge.title}</span>
            </Link>
          )}
          {post.group && !feed && (
            <span className={cn(chipBase, "bg-cream-dark text-muted")}>
              <span aria-hidden>👥</span>
              <span className="truncate">Partilhado com {post.group.name}</span>
            </span>
          )}
        </div>
      )}

      <ReactionBar
        postId={post.id}
        items={post.reactions}
        readOnly={post.isMine}
        className="mt-4"
        trailing={
          feed ? (
            <Link href={href} className="relative z-10 px-1 text-[15px] text-muted hover:text-ink hover:underline">
              {replies}
            </Link>
          ) : (
            <span className="px-1 text-[15px] text-muted">{replies}</span>
          )
        }
      />
    </article>
  );
}
