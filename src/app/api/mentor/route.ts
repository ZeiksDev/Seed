import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { BodyTooLargeError, readLimitedJson } from "@/lib/http/read-limited";
import { classifyAIError, describeAIError, isAIEnabled } from "@/lib/ai/client";
import {
  buildMessages,
  buildSystem,
  buildTurnInstruction,
  exerciseContextBlock,
  REVEAL_AFTER_ATTEMPTS,
  freeContextBlock,
  streamAssistantReply,
  type AssistantChunk,
  type AssistantEnd,
  type TurnInput,
} from "@/lib/ai/mentor";
import {
  DEFAULT_CONVERSATION_TITLE,
  conversationTitle,
  findExerciseConversation,
  getConversationHistory,
  getHobbyNames,
  loadAssistantExercise,
  type AssistantExercise,
} from "@/lib/ai/conversations";
import {
  ASSISTANT_ACTIONS,
  ASSISTANT_ACTION_LABELS,
  ASSISTANT_HEADERS,
  ASSISTANT_MESSAGE_MAX,
  STREAM_STATUS_MARK,
  type AssistantErrorBody,
  type AssistantErrorCode,
  type StreamStatus,
} from "@/lib/ai/shared";

// POST /api/mentor — pedido ao assistente; a resposta chega em streaming (text/plain).
// Corpo: { exerciseId?, action: hint|explain|next|ask, message?, conversationId? }.
// Cabeçalhos da resposta: X-Conversation-Id, X-Assistant-Mode (ação), X-Hint-Level (pistas).
// Se a resposta não terminar normalmente, o fluxo acaba com STREAM_STATUS_MARK + estado.
// Erros antes de a resposta começar: JSON { error, code, retryAfter? }.

const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 10 * 60 * 1000;
/** Teto do corpo JSON (a mensagem tem no máximo ASSISTANT_MESSAGE_MAX caracteres; sobra margem). */
const MAX_BODY_BYTES = 16 * 1024;

const id = z.string().trim().min(1).max(64);

const bodySchema = z
  .object({
    exerciseId: id.nullish(),
    conversationId: id.nullish(),
    action: z.enum(ASSISTANT_ACTIONS),
    message: z
      .string()
      .trim()
      .max(ASSISTANT_MESSAGE_MAX, `A pergunta pode ter no máximo ${ASSISTANT_MESSAGE_MAX} caracteres.`)
      .nullish(),
  })
  .refine((b) => b.action !== "ask" || Boolean(b.message), { message: "Escreve a tua pergunta primeiro." })
  .refine((b) => b.action === "ask" || Boolean(b.exerciseId) || Boolean(b.conversationId), {
    message: "Abre um exercício para pedires esta ajuda.",
  });

function jsonError(code: AssistantErrorCode, error: string, status: number, retryAfter?: number) {
  const body: AssistantErrorBody = { error, code, ...(retryAfter ? { retryAfter } : {}) };
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) },
  });
}

function minutesLabel(seconds: number) {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("unauthenticated", "A tua sessão terminou. Entra outra vez para continuar.", 401);
  if (!user.onboardedAt) return jsonError("forbidden", "Termina primeiro a configuração da tua conta.", 403);
  if (!isAIEnabled()) return jsonError("unavailable", "O assistente com IA não está disponível neste momento.", 503);

  let raw: unknown;
  try {
    raw = await readLimitedJson(request, MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof BodyTooLargeError) return jsonError("invalid", "O pedido é demasiado grande.", 413);
    return jsonError("invalid", "Pedido inválido.", 400);
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return jsonError("invalid", parsed.error.issues[0]?.message ?? "Pedido inválido.", 400);
  const { action } = parsed.data;
  const message = parsed.data.message ?? "";

  const limit = rateLimit(`mentor:${user.id}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.ok) {
    return jsonError(
      "rate_limited",
      `Fizeste muitos pedidos ao assistente. Podes voltar a perguntar daqui a ${minutesLabel(limit.retryAfterSec)}.`,
      429,
      limit.retryAfterSec,
    );
  }

  // ---------- Conversa e exercício (sempre da própria pessoa; o servidor decide tudo) ----------
  let conversation = parsed.data.conversationId
    ? await db.mentorConversation.findFirst({ where: { id: parsed.data.conversationId, userId: user.id } })
    : null;
  if (parsed.data.conversationId && !conversation) return jsonError("not_found", "Não encontrámos esta conversa.", 404);

  const exerciseId = conversation ? conversation.exerciseId : (parsed.data.exerciseId ?? null);
  if (conversation && parsed.data.exerciseId && parsed.data.exerciseId !== conversation.exerciseId) {
    return jsonError("invalid", "Esta conversa é sobre outro exercício.", 400);
  }

  let exercise: AssistantExercise | null = null;
  if (exerciseId) {
    exercise = await loadAssistantExercise(user.id, exerciseId);
    if (!exercise) return jsonError("not_found", "Este exercício já não está disponível.", 404);
    if (!conversation) conversation = await findExerciseConversation(user.id, exercise.id);
  }

  // ---------- Regras de cada ação (com o progresso guardado, nunca com dados do browser) ----------
  if (action !== "ask" && !exercise) return jsonError("invalid", "Abre um exercício para pedires esta ajuda.", 400);
  if (action === "explain" && exercise && (exercise.progress.attempts === 0 || exercise.progress.lastCorrect)) {
    return jsonError("precondition", "Esta ajuda aparece depois de uma resposta errada. Responde primeiro ao exercício.", 409);
  }
  if (action === "next" && exercise && !exercise.progress.solved && !exercise.pathLesson.completedAt) {
    return jsonError("precondition", "Resolve primeiro este exercício para veres o próximo passo.", 409);
  }

  const history = conversation ? await getConversationHistory(conversation.id) : [];
  const hintLevel =
    action === "hint" && exercise && !exercise.progress.solved
      ? history.reduce((max, m) => (m.role === "assistant" && m.hintLevel ? Math.max(max, m.hintLevel) : max), 0) + 1
      : null;

  const userText = action === "ask" ? message : ASSISTANT_ACTION_LABELS[action];

  let turn: TurnInput;
  if (!exercise) turn = { action: "ask", exercise: null };
  else if (action === "hint") turn = { action, exercise: exercise.context, progress: exercise.progress, hintLevel: hintLevel ?? 1 };
  else if (action === "next") {
    turn = {
      action,
      exercise: exercise.context,
      progress: exercise.progress,
      path: exercise.path,
      lessonId: exercise.lessonId,
      exerciseId: exercise.id,
    };
  } else turn = { action, exercise: exercise.context, progress: exercise.progress };

  const contextBlock = exercise
    ? exerciseContextBlock(exercise.context, { hobbyName: exercise.hobbyName, lessonTitle: exercise.lessonTitle })
    : freeContextBlock(await getHobbyNames(user.id));

  // ---------- Pedido à API: só respondemos depois de a API aceitar (erros ainda vão em JSON) ----------
  const abort = new AbortController();
  request.signal.addEventListener("abort", () => abort.abort(), { once: true });

  let iterator: AsyncIterator<AssistantChunk, AssistantEnd>;
  try {
    iterator = streamAssistantReply({
      system: buildSystem(contextBlock),
      messages: buildMessages(history, userText, buildTurnInstruction(turn)),
      signal: abort.signal,
    })[Symbol.asyncIterator]();
    const first = await iterator.next();
    if (first.done) throw new Error("resposta vazia");
    // "Explica o meu erro" a partir da 3.ª tentativa pode revelar a resposta: conta como solução vista,
    // tal como "Mostrar a solução" (sem a conquista "Não desististe" para este exercício).
    if (action === "explain" && exercise && !exercise.progress.solved && exercise.progress.attempts >= REVEAL_AFTER_ATTEMPTS) {
      await db.exerciseProgress.updateMany({
        where: { userId: user.id, exerciseId: exercise.id, revealedAt: null },
        data: { revealedAt: new Date() },
      });
    }
  } catch (error) {
    if (abort.signal.aborted) return new Response(null, { status: 499 });
    console.error(`[seed:assistente] Falha ao pedir resposta: ${describeAIError(error)}`);
    const kind = classifyAIError(error);
    if (kind === "busy") return jsonError("busy", "O assistente está com muitos pedidos neste momento. Tenta outra vez daqui a pouco.", 503);
    if (kind === "unavailable") return jsonError("unavailable", "O assistente com IA não está disponível neste momento.", 503);
    return jsonError("failed", "Não foi possível falar com o assistente. Tenta outra vez.", 502);
  }

  // ---------- A API aceitou: guarda a mensagem da pessoa e abre a conversa se for nova ----------
  if (!conversation) {
    conversation = await db.mentorConversation.create({
      data: { userId: user.id, exerciseId: exercise?.id ?? null, title: conversationTitle(exercise?.context.title, userText) },
    });
  } else if (history.length === 0 && conversation.title === DEFAULT_CONVERSATION_TITLE) {
    conversation = await db.mentorConversation.update({
      where: { id: conversation.id },
      data: { title: conversationTitle(exercise?.context.title, userText) },
    });
  }
  const conversationRef = conversation.id;
  await db.mentorMessage.create({ data: { conversationId: conversationRef, role: "user", content: userText } });
  await db.mentorConversation.update({ where: { id: conversationRef }, data: { updatedAt: new Date() } });
  revalidatePath("/mentor");

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let text = "";
      let closed = false;
      const write = (chunk: string) => {
        if (closed || !chunk) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
        }
      };

      let status: StreamStatus | null = null;
      try {
        for (;;) {
          const next = await iterator.next();
          if (next.done) {
            if (next.value.status === "refusal") status = "refusal";
            else if (next.value.status === "truncated") status = "truncated";
            break;
          }
          if (next.value.kind === "text") {
            text += next.value.text;
            write(next.value.text);
          }
        }
      } catch (error) {
        if (!abort.signal.aborted) {
          console.error(`[seed:assistente] Falha a meio da resposta: ${describeAIError(error)}`);
          status = "error";
        }
      }
      if (status) write(STREAM_STATUS_MARK + status);

      // Guarda só texto real do modelo. Uma recusa é descartada (o texto parcial não conta).
      const content = status === "refusal" ? "" : text.trim();
      if (content) {
        try {
          await db.mentorMessage.create({
            data: {
              conversationId: conversationRef,
              role: "assistant",
              content,
              // A pista só fica gasta se a resposta chegou inteira.
              hintLevel: status === null && !abort.signal.aborted ? hintLevel : null,
            },
          });
          await db.mentorConversation.update({ where: { id: conversationRef }, data: { updatedAt: new Date() } });
        } catch (error) {
          console.error(`[seed:assistente] Não foi possível guardar a resposta: ${error instanceof Error ? error.message : "erro"}`);
        }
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
      [ASSISTANT_HEADERS.conversationId]: conversationRef,
      [ASSISTANT_HEADERS.mode]: action,
      [ASSISTANT_HEADERS.hintLevel]: hintLevel ? String(hintLevel) : "",
    },
  });
}
