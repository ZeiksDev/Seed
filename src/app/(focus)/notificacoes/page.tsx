import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, EmptyState, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/cn";
import { postVisibleTo } from "@/lib/services/community";
import { MarkRead } from "./mark-read";

export const metadata: Metadata = { title: "Notificações" };

const TYPE_EMOJI: Record<string, string> = {
  comment: "💬",
  reaction: "✨",
  follow: "🌱",
  solution: "✅",
  milestone: "🏅",
  group: "👥",
  challenge: "🏁",
};

function linkFor(n: { type: string; postId: string | null; actorId: string | null }, visiblePosts: Set<string>) {
  // Só ligamos a publicações que a pessoa ainda pode ver (ex.: saiu do grupo onde foi partilhada).
  if (n.postId && visiblePosts.has(n.postId)) return `/comunidade/${n.postId}`;
  if (n.type === "follow" && n.actorId) return `/perfil/${n.actorId}`;
  if (n.type === "milestone") return "/crescer/evolucao";
  if (n.type === "group") return "/grupo";
  if (n.type === "challenge") return "/explorar";
  return null;
}

export default async function NotificationsPage() {
  const user = await requireOnboardedUser();
  const seenAt = new Date();
  const notifications = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { actor: { select: { id: true, name: true, avatarColor: true } } },
  });
  const unread = notifications.filter((n) => !n.readAt).length;
  const postIds = [...new Set(notifications.flatMap((n) => (n.postId ? [n.postId] : [])))];
  const visiblePosts = new Set(
    postIds.length
      ? (await db.post.findMany({ where: { id: { in: postIds }, ...postVisibleTo(user.id) }, select: { id: true } })).map((p) => p.id)
      : [],
  );

  return (
    <>
      <TopBar back="/comunidade" />
      <div className="mb-5 mt-2">
        <h1 className="text-[32px] font-bold leading-[1.12] tracking-tight text-ink">Notificações</h1>
        <p className="mt-2 text-[16px] leading-snug text-muted">
          {unread > 0
            ? `${unread} ${unread === 1 ? "novidade" : "novidades"} desde a última vez.`
            : "Respostas, reações, conquistas e novidades do teu grupo e dos teus desafios aparecem aqui."}
        </p>
      </div>

      {unread > 0 && <MarkRead seenAt={seenAt.toISOString()} />}

      {notifications.length === 0 ? (
        <EmptyState emoji="🔔" title="Tudo calmo por aqui">
          Quando alguém responder ou reagir ao que partilhaste, quando ganhares uma conquista ou concluíres um desafio, vais saber aqui.
        </EmptyState>
      ) : (
        <ul className="space-y-2">
          {notifications.map((n) => {
            const href = linkFor(n, visiblePosts);
            const isNew = !n.readAt;
            const content = (
              <>
                {n.actor ? (
                  <Avatar name={n.actor.name} color={n.actor.avatarColor} size={44} />
                ) : (
                  <span aria-hidden className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-leaf-soft text-xl">
                    {TYPE_EMOJI[n.type] ?? "🌱"}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-[15px] leading-snug text-ink", isNew && "font-semibold")}>{n.message}</span>
                  <span className="mt-0.5 block text-[13px] text-muted">
                    {timeAgo(n.createdAt)}
                    {isNew && <span className="sr-only"> · nova</span>}
                  </span>
                </span>
                {isNew && <span aria-hidden className="mt-2 size-2.5 shrink-0 rounded-full bg-leaf" />}
              </>
            );
            const box = cn(
              "flex items-start gap-3 rounded-2xl px-4 py-3",
              isNew ? "bg-leaf-mist" : "bg-white shadow-[var(--shadow-card)]",
            );
            return (
              <li key={n.id}>
                {href ? (
                  <Link
                    href={href}
                    className={cn(box, "transition hover:bg-leaf-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf")}
                  >
                    {content}
                  </Link>
                ) : (
                  <div className={box}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
