import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { Avatar, Badge, EmptyState, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import { getPostComments, getPostForViewer, postTypeMeta } from "@/lib/services/community";
import { CommentForm } from "./comment-form";
import { ConfirmActionButton } from "./confirm-action-button";
import { PendingSubmit } from "./pending-submit";
import { deleteComment, deletePost, toggleSolution } from "../actions";

export const metadata: Metadata = { title: "Publicação" };

export default async function PostPage(props: PageProps<"/comunidade/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await props.params;
  const post = await getPostForViewer(id, user.id);
  if (!post) notFound();
  const comments = await getPostComments(post.id);
  const canMarkSolution = post.isMine && post.type === "question";

  return (
    <>
      <TopBar
        back="/comunidade"
        title={post.group ? post.group.name : "Comunidade"}
        right={
          post.isMine ? (
            <ConfirmActionButton
              action={deletePost.bind(null, post.id)}
              confirmText="Apagar esta publicação? As respostas e reações também desaparecem."
              label="Apagar"
              pendingLabel="A apagar…"
              ariaLabel="Apagar publicação"
              className="h-10 rounded-full border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
            />
          ) : undefined
        }
      />

      <h1 className="sr-only">{`${postTypeMeta(post.type).label} de ${post.author.name}`}</h1>
      <PostCard post={post} variant="full" className="mt-2" />

      <section id="respostas" aria-labelledby="respostas-titulo" className="mt-7">
        <h2 id="respostas-titulo" className="mb-3 text-[18px] font-bold text-ink">
          Respostas {comments.length > 0 && <span className="font-semibold text-muted">· {comments.length}</span>}
        </h2>

        {comments.length === 0 ? (
          <EmptyState emoji="💬" title="Ainda sem respostas">
            {post.isMine
              ? "Quando alguém responder, recebes uma notificação."
              : post.type === "question"
                ? "Já passaste por algo parecido? A tua experiência pode ajudar."
                : "Deixa uma palavra de apoio ou partilha a tua perspetiva."}
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {comments.map((c) => {
              const canDelete = c.authorId === user.id || post.isMine;
              const canToggle = canMarkSolution && c.authorId !== user.id;
              return (
                <li
                  key={c.id}
                  className={
                    c.isSolution
                      ? "rounded-[var(--radius-card)] border-2 border-leaf/40 bg-leaf-mist p-4"
                      : "rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]"
                  }
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={c.author.name} color={c.author.avatarColor} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Link href={`/perfil/${c.author.id}`} className="font-bold text-ink hover:underline">
                          {c.author.name}
                        </Link>
                        <span className="text-[13px] text-muted">{timeAgo(c.createdAt)}</span>
                        {c.isSolution && <Badge tone="leaf">✅ Solução</Badge>}
                      </div>
                      <p className="mt-1 whitespace-pre-line break-words text-[15px] leading-snug text-ink">{c.body}</p>
                      {(canToggle || canDelete) && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {canToggle && (
                            <form action={toggleSolution.bind(null, c.id)}>
                              <PendingSubmit
                                pressed={c.isSolution}
                                pendingLabel="A guardar…"
                                className="h-8 rounded-full border border-leaf/40 bg-white px-3 text-[13px] font-semibold text-leaf hover:bg-leaf-mist disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-leaf"
                              >
                                {c.isSolution ? "Desmarcar solução" : "✅ Marcar como solução"}
                              </PendingSubmit>
                            </form>
                          )}
                          {canDelete && (
                            <ConfirmActionButton
                              action={deleteComment.bind(null, c.id)}
                              confirmText="Apagar esta resposta?"
                              label="Apagar"
                              pendingLabel="A apagar…"
                              ariaLabel={`Apagar resposta de ${c.author.name}`}
                              className="h-8 rounded-full px-3 text-[13px] font-semibold text-muted hover:bg-cream-dark/60 hover:text-red-700"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-label="Responder" className="mt-6">
        <CommentForm
          postId={post.id}
          wantsCritique={post.wantsCritique}
          isQuestion={post.type === "question"}
          isMine={post.isMine}
        />
      </section>
    </>
  );
}
