import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { getSeedProfile } from "@/lib/services/seed";
import { MENTOR_FIRST_CHUNK_MS, describeAIError, isAIEnabled } from "@/lib/ai/client";
import {
  buildMentorContext,
  buildMessages,
  buildTurnInstruction,
  planHint,
  streamMentorReply,
  type HistoryMessage,
  type MentorStreamEnd,
} from "@/lib/ai/mentor";
import { offlineMentorReply } from "@/lib/ai/offline";
import {
  DEFAULT_CONVERSATION_TITLE,
  conversationTitle,
  getMentorInterests,
  relatedPostFor,
} from "@/lib/ai/conversations";
import {
  MENTOR_ACTIONS,
  MENTOR_ACTION_LABELS,
  MENTOR_HEADERS,
  MENTOR_MESSAGE_MAX,
  STREAM_RESET_OFFLINE,
  appendStreamChunk,
  type MentorMode,
} from "@/lib/ai/shared";

// POST /api/mentor — envia uma mensagem (ou ação rápida) ao mentor e recebe a resposta em streaming (text/plain).
// Cabeçalhos: X-Conversation-Id, X-Hint-Level (1-3 ou vazio), X-Mentor-Mode (ai|offline), X-Related-Post (JSON codificado).

const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 10 * 60 * 1000;

const bodySchema = z
  .object({
    conversationId: z.string().trim().min(1).max(64).nullish(),
    exerciseId: z.string().trim().min(1).max(64).nullish(),
    message: z
      .string()
      .trim()
      .max(MENTOR_MESSAGE_MAX, `A mensagem pode ter no máximo ${MENTOR_MESSAGE_MAX} caracteres.`)
      .nullish(),
    action: z.enum(MENTOR_ACTIONS).nullish(),
  })
  .refine((b) => Boolean(b.action) || Boolean(b.message), { message: "Escreve uma mensagem primeiro." });

function jsonError(message: string, status: number, headers?: Record<string, string>) {
  return NextResponse.json({ error: message }, { status, headers });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("A tua sessão terminou. Entra outra vez para continuar.", 401);
  if (!user.onboardedAt) return jsonError("Termina primeiro a configuração da tua Seed.", 403);

  const raw = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Pedido inválido.", 400);
  }
  const { conversationId, exerciseId, message, action } = parsed.data;

  const limit = rateLimit(`mentor:${user.id}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.ok) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return jsonError(
      `Já conversámos bastante nos últimos minutos. Faz uma pausa e volta daqui a ${minutes} ${minutes === 1 ? "minuto" : "minutos"} — eu fico aqui.`,
      429,
      { "Retry-After": String(limit.retryAfterSec) },
    );
  }

  // ---------- Conversa e exercício (sempre da própria pessoa) ----------
  let conversation = conversationId
    ? await db.mentorConversation.findFirst({ where: { id: conversationId, userId: user.id } })
    : null;
  if (conversationId && !conversation) return jsonError("Não encontrámos esta conversa.", 404);

  let exercise = null;
  if (conversation?.exerciseId) {
    exercise = await db.exercise.findFirst({ where: { id: conversation.exerciseId, userId: user.id } });
  } else if (!conversation && exerciseId) {
    exercise = await db.exercise.findFirst({ where: { id: exerciseId, userId: user.id } });
    if (!exercise) return jsonError("Não encontrámos este exercício.", 404);
    conversation = await db.mentorConversation.findFirst({
      where: { userId: user.id, exerciseId: exercise.id },
      orderBy: { updatedAt: "desc" },
    });
  }

  const userText = action ? MENTOR_ACTION_LABELS[action] : (message ?? "");
  if (!conversation) {
    conversation = await db.mentorConversation.create({
      data: { userId: user.id, exerciseId: exercise?.id ?? null, title: conversationTitle(exercise?.title, userText) },
    });
  }

  const recent = await db.mentorMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { role: true, content: true, hintLevel: true },
  });
  const history: HistoryMessage[] = recent.reverse();

  const plan = planHint({ isExercise: Boolean(exercise), action: action ?? null, text: message ?? "", history });

  await db.mentorMessage.create({ data: { conversationId: conversation.id, role: "user", content: userText } });
  const firstMessage = history.length === 0;
  await db.mentorConversation.update({
    where: { id: conversation.id },
    data: {
      updatedAt: new Date(),
      ...(firstMessage && conversation.title === DEFAULT_CONVERSATION_TITLE
        ? { title: conversationTitle(exercise?.title, userText) }
        : {}),
    },
  });
  revalidatePath("/mentor");

  // ---------- Contexto ----------
  const [{ seed }, interests] = await Promise.all([getSeedProfile(user.id), getMentorInterests(user.id)]);
  const fullHistory: HistoryMessage[] = [...history, { role: "user", content: userText, hintLevel: null }];
  const related = await relatedPostFor({
    userId: user.id,
    exerciseTitle: exercise?.title,
    interestSlug: exercise?.interestSlug ?? interests[0]?.slug ?? null,
    userMessages: fullHistory.filter((m) => m.role === "user").map((m) => m.content),
  }).catch(() => null);

  const offline = () =>
    offlineMentorReply({
      userId: user.id,
      action: action ?? null,
      plan,
      text: message ?? "",
      exercise,
      seed,
      interests,
      turn: history.length,
    });

  // ---------- Resposta: IA em streaming, com mentor offline como rede de segurança ----------
  const abort = new AbortController();
  request.signal.addEventListener("abort", () => abort.abort(), { once: true });

  let mode: MentorMode = "offline";
  let firstChunk = "";
  let iterator: AsyncIterator<string, MentorStreamEnd> | null = null;

  if (isAIEnabled()) {
    const messages = buildMessages(
      buildMentorContext(user, seed, exercise, interests),
      fullHistory,
      buildTurnInstruction({ action: action ?? null, isExercise: Boolean(exercise), plan }),
    );
    try {
      iterator = streamMentorReply({ messages, signal: abort.signal })[Symbol.asyncIterator]();
      // Não deixamos a pessoa minutos a olhar para os três pontinhos: sem primeiro pedaço a tempo,
      // cancela o pedido à API e responde o mentor offline.
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<"timeout">((resolve) => {
        timer = setTimeout(() => resolve("timeout"), MENTOR_FIRST_CHUNK_MS);
      });
      const first = await Promise.race([iterator.next(), timeout]).finally(() => clearTimeout(timer));
      if (first === "timeout") {
        abort.abort();
        throw new Error(`sem resposta em ${MENTOR_FIRST_CHUNK_MS / 1000} s`);
      }
      if (first.done) throw new Error("resposta vazia");
      firstChunk = first.value;
      mode = "ai";
    } catch (error) {
      console.error(`[seed:mentor] A usar o mentor offline: ${describeAIError(error)}`);
      iterator = null;
      mode = "offline";
    }
  }
  if (mode === "offline") firstChunk = await offline();

  const conversationRef = conversation.id;
  const encoder = new TextEncoder();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let text = "";
      let closed = false;
      const send = (chunk: string) => {
        if (!chunk) return;
        text = appendStreamChunk(text, chunk).text;
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
        }
      };

      // A pista só fica gasta se a resposta chegou inteira (offline conta sempre).
      let countsAsHint = true;
      send(firstChunk);
      if (iterator) {
        try {
          for (;;) {
            const next = await iterator.next();
            if (next.done) {
              countsAsHint = next.value.complete;
              // Cortada pelo limite sem nada de útil: responde o mentor offline (essa resposta é inteira)
              if (next.value.stopReason === "max_tokens" && !text.replace(/…$/, "").trim()) {
                send(STREAM_RESET_OFFLINE + (await offline()));
                countsAsHint = true;
              }
              break;
            }
            send(next.value);
          }
        } catch (error) {
          countsAsHint = false;
          if (!abort.signal.aborted) {
            console.error(`[seed:mentor] Falha a meio da resposta: ${describeAIError(error)}`);
            send(STREAM_RESET_OFFLINE + (await offline()));
            countsAsHint = true;
          }
        }
      }

      const content = text.trim();
      if (content) {
        await db.mentorMessage.create({
          data: {
            conversationId: conversationRef,
            role: "assistant",
            content,
            hintLevel: countsAsHint ? plan.hintLevel : null,
          },
        });
        await db.mentorConversation.update({ where: { id: conversationRef }, data: { updatedAt: new Date() } });
      }
      if (!closed) {
        try {
          controller.close();
        } catch {
          // O cliente já fechou a ligação.
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
      [MENTOR_HEADERS.conversationId]: conversationRef,
      [MENTOR_HEADERS.hintLevel]: plan.hintLevel ? String(plan.hintLevel) : "",
      [MENTOR_HEADERS.mode]: mode,
      ...(related ? { [MENTOR_HEADERS.relatedPost]: encodeURIComponent(JSON.stringify(related)) } : {}),
    },
  });
}
