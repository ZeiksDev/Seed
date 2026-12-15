"use client";

import { useActionState, useState } from "react";
import { Button, FormError, textareaClass } from "@/components/ui";
import { addComment, type FormState } from "../actions";

const MAX = 1500;

export function CommentForm({
  postId,
  wantsCritique,
  isQuestion,
  isMine,
}: {
  postId: string;
  wantsCritique: boolean;
  isQuestion: boolean;
  /** A publicação é de quem está a ver (a nota sobre "esta pessoa" não se aplica). */
  isMine: boolean;
}) {
  const [body, setBody] = useState("");
  const [state, formAction, pending] = useActionState<FormState, FormData>(async (prev, formData) => {
    const res = await addComment(prev, formData);
    if (res.ok) setBody("");
    return res;
  }, {});

  return (
    <form action={formAction} className="rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
      <input type="hidden" name="postId" value={postId} />
      <label htmlFor="comment-body" className="mb-2 block text-[16px] font-bold text-ink">
        A tua resposta
      </label>
      {/* Numa pergunta pede-se ajuda; e o próprio autor não precisa de ser avisado sobre si */}
      {!wantsCritique && !isQuestion && !isMine && (
        <p className="mb-3 rounded-2xl bg-leaf-mist px-3 py-2 text-[14px] text-leaf">Esta pessoa pediu apenas apreciação e incentivo 💚</p>
      )}
      <FormError message={state.error} />
      <textarea
        id="comment-body"
        name="body"
        rows={4}
        maxLength={MAX}
        value={body}
        onChange={(e) => setBody(e.target.value.slice(0, MAX))}
        aria-describedby="comment-body-count"
        placeholder={
          isMine
            ? "Responde a quem comentou ou acrescenta uma novidade…"
            : isQuestion
            ? "Partilha o que funcionou para ti ou uma pista para experimentar…"
            : wantsCritique
              ? "Que achas? Uma sugestão concreta e gentil ajuda muito."
              : "Deixa uma palavra de apoio…"
        }
        className={textareaClass}
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <span id="comment-body-count" className="text-[13px] text-muted">
          {body.length} / {MAX}
        </span>
        <Button type="submit" size="md" disabled={pending || body.trim().length === 0}>
          {pending ? "A enviar…" : "Responder"}
        </Button>
      </div>
      {state.ok && !pending && body.length === 0 && (
        <p role="status" className="mt-2 text-[14px] text-leaf">
          Resposta enviada. Obrigado por contribuíres 🌱
        </p>
      )}
    </form>
  );
}
