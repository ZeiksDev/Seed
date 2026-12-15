import "server-only";
import { db } from "../db";
import type { NotificationType } from "../types";

export async function notify(input: {
  userId: string;
  type: NotificationType;
  message: string;
  actorId?: string | null;
  postId?: string | null;
}) {
  if (input.actorId && input.actorId === input.userId) return;
  await db.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      message: input.message,
      actorId: input.actorId ?? null,
      postId: input.postId ?? null,
    },
  });
}

export async function unreadNotificationCount(userId: string) {
  return db.notification.count({ where: { userId, readAt: null } });
}
