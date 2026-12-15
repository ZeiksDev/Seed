"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { X } from "lucide-react";
import { FileUploader, type UploadedFile } from "@/components/file-uploader";
import { Button, FormError, Label, chipClass, inputClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import { createPost, type FormState } from "../actions";
import { SwitchRow } from "./switch-row";

const BODY_MAX = 2000;

export type LinkInfo = { emoji: string; text: string };

type TypeOption = { value: string; label: string; emoji: string; placeholder: string };

export function NewPostForm({
  types,
  defaultType,
  interests,
  defaultInterest,
  groups,
  defaultShare,
  links,
  exerciseId,
  projectId,
  challengeSlug,
  voltar,
  initialBody = "",
  initialUploads = [],
  closeHref,
}: {
  types: TypeOption[];
  defaultType: string;
  interests: { slug: string; label: string }[];
  defaultInterest: string;
  groups: { id: string; interestSlug: string; memberCount: number }[];
  defaultShare: boolean;
  links: LinkInfo[];
  exerciseId: string | null;
  projectId: string | null;
  challengeSlug: string | null;
  voltar: string | null;
  /** Texto inicial (ex.: a nota do resultado de um exercício). */
  initialBody?: string;
  /** Ficheiros já anexados (ex.: o resultado de um exercício). */
  initialUploads?: UploadedFile[];
  closeHref: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(createPost, {});
  const [type, setType] = useState(defaultType);
  const [body, setBody] = useState(() => initialBody.slice(0, BODY_MAX));
  const [interest, setInterest] = useState(defaultInterest);
  const [critique, setCritique] = useState(false);
  const [share, setShare] = useState(defaultShare);

  const group = groups.find((g) => g.interestSlug === interest) ?? null;
  const current = types.find((t) => t.value === type) ?? types[0];

  return (
    <form action={formAction} className="flex flex-1 flex-col">
      <div className="flex items-center gap-3 pb-3 pt-4">
        <Link
          href={closeHref}
          aria-label="Fechar"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-ink shadow-[var(--shadow-card)] hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
        >
          <X className="size-5" aria-hidden />
        </Link>
        <h1 className="flex-1 text-center text-[18px] font-bold text-ink">Nova publicação</h1>
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-xl px-2 py-2 text-[16px] font-bold text-leaf hover:bg-leaf-mist disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-leaf"
        >
          {pending ? "A publicar…" : "Publicar"}
        </button>
      </div>

      {exerciseId && <input type="hidden" name="exerciseId" value={exerciseId} />}
      {projectId && <input type="hidden" name="projectId" value={projectId} />}
      {challengeSlug && <input type="hidden" name="challengeSlug" value={challengeSlug} />}
      {voltar && <input type="hidden" name="voltar" value={voltar} />}

      <FormError message={state.error} />

      <fieldset className="mt-2">
        <legend className="mb-2 text-[16px] font-bold text-ink">Tipo de publicação</legend>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <label
              key={t.value}
              className={cn(
                chipClass(type === t.value),
                "h-10 cursor-pointer px-3.5 text-[15px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-leaf",
              )}
            >
              <input
                type="radio"
                name="type"
                value={t.value}
                checked={type === t.value}
                onChange={() => setType(t.value)}
                className="sr-only"
              />
              <span aria-hidden>{t.emoji}</span>
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)] focus-within:ring-2 focus-within:ring-leaf/20">
        <label htmlFor="post-body" className="sr-only">
          Texto da publicação
        </label>
        <textarea
          id="post-body"
          name="body"
          value={body}
          onChange={(e) => setBody(e.target.value.slice(0, BODY_MAX))}
          maxLength={BODY_MAX}
          rows={6}
          placeholder={current?.placeholder}
          aria-describedby="post-body-count"
          className="block w-full resize-none bg-transparent text-[17px] leading-snug text-ink outline-none placeholder:text-muted/70"
        />
        <div id="post-body-count" className="mt-2 text-[13px] text-muted">
          {body.length} / {BODY_MAX} caracteres
        </div>
      </div>

      <FileUploader name="uploadIds" max={4} initial={initialUploads} className="mt-4" />

      {links.map((l) => (
        <div key={l.text} className="mt-4 flex items-start gap-3 rounded-2xl bg-sun px-4 py-3 text-[15px] font-medium leading-snug text-sun-ink">
          <span aria-hidden className="text-lg leading-none">
            {l.emoji}
          </span>
          <span>{l.text}</span>
        </div>
      ))}

      {interests.length > 0 && (
        <div className="mt-5">
          <Label>
            <label htmlFor="post-interest">Interesse</label>
          </Label>
          <select
            id="post-interest"
            name="interestSlug"
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className={cn(inputClass, "appearance-none")}
          >
            {interests.map((i) => (
              <option key={i.slug} value={i.slug}>
                {i.label}
              </option>
            ))}
            <option value="">🌍 Geral</option>
          </select>
        </div>
      )}

      {(type !== "question" || group) && (
        <div className="mt-5 divide-y divide-line rounded-[var(--radius-card)] bg-white px-4 py-1 shadow-[var(--shadow-card)]">
          {/* Numa pergunta pede-se ajuda e soluções — a escolha entre crítica e incentivo não se aplica */}
          {type !== "question" && (
            <SwitchRow
              name="wantsCritique"
              title="Quero críticas construtivas"
              description="Ou recebe só apreciação e incentivo."
              checked={critique}
              onChange={setCritique}
            />
          )}
          {group && (
            <SwitchRow
              name="shareWithGroup"
              title="Partilhar com o meu grupo"
              description={`Crescer Juntos · ${group.memberCount} ${group.memberCount === 1 ? "pessoa" : "pessoas"}`}
              checked={share}
              onChange={setShare}
            />
          )}
        </div>
      )}

      <div className="sticky bottom-0 mt-auto bg-gradient-to-t from-cream via-cream to-cream/0 pb-safe pt-6">
        <Button type="submit" disabled={pending}>
          {pending ? "A publicar…" : "Publicar"}
        </Button>
      </div>
    </form>
  );
}
