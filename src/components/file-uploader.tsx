"use client";

import { useEffect, useRef, useState } from "react";
import { Paperclip, X, FileText, Music, Film } from "lucide-react";
import { cn } from "@/lib/cn";

export type UploadedFile = { id: string; url: string; kind: "image" | "audio" | "video" | "file"; name: string; mimeType: string };

/**
 * Envia ficheiros para /api/uploads e devolve os IDs através de inputs escondidos `name`
 * (para usar dentro de <form action={serverAction}>) e/ou do callback onChange.
 *
 * Se o formulário for submetido enquanto um ficheiro ainda está a ser enviado, a submissão espera:
 * é retomada automaticamente quando o envio termina (ou cancelada, com aviso, se o envio falhar).
 * `onBusyChange` permite ao formulário mostrar/desativar o que quiser durante o envio.
 */
export function FileUploader({
  name = "uploadIds",
  max = 4,
  accept = "image/*,audio/*,video/*,application/pdf",
  label = "+ Adicionar imagem, áudio ou ficheiro",
  initial = [],
  onChange,
  onBusyChange,
  className,
}: {
  name?: string;
  max?: number;
  accept?: string;
  label?: string;
  initial?: UploadedFile[];
  onChange?: (files: UploadedFile[]) => void;
  onBusyChange?: (busy: boolean) => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadedFile[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Refs com o estado mais recente: usados por código assíncrono e pelo listener de submit.
  const filesRef = useRef<UploadedFile[]>(initial);
  const busyRef = useRef(false);
  /** Submissão pedida durante um envio: `submitter` é o botão usado (ou null). */
  const queuedRef = useRef<{ submitter: HTMLElement | null } | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [resumeTick, setResumeTick] = useState(0);

  function update(next: UploadedFile[]) {
    filesRef.current = next;
    setFiles(next);
    onChange?.(next);
  }

  function setBusyState(value: boolean) {
    busyRef.current = value;
    setBusy(value);
    onBusyChange?.(value);
  }

  // Bloqueia a submissão do formulário pai enquanto há envios em curso (o React não corre a ação
  // de um <form action> quando o evento já vem com preventDefault) e guarda-a para depois.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const onSubmit = (event: SubmitEvent) => {
      if (!busyRef.current) return;
      event.preventDefault();
      queuedRef.current = { submitter: event.submitter };
      setWaiting(true);
    };
    form.addEventListener("submit", onSubmit);
    return () => form.removeEventListener("submit", onSubmit);
  }, []);

  // Retoma a submissão guardada depois de os inputs escondidos com os novos IDs estarem no DOM.
  useEffect(() => {
    if (resumeTick === 0) return;
    const queued = queuedRef.current;
    queuedRef.current = null;
    const form = inputRef.current?.form;
    if (!queued || !form) return;
    const submitter = queued.submitter && form.contains(queued.submitter) ? queued.submitter : null;
    form.requestSubmit(submitter);
  }, [resumeTick]);

  async function handleSelect(list: FileList | null) {
    if (!list || list.length === 0) return;
    setError(null);
    setBusyState(true);
    const added: UploadedFile[] = [];
    let failed = false;
    try {
      for (const file of Array.from(list).slice(0, Math.max(0, max - filesRef.current.length))) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/uploads", { method: "POST", body });
        const json = (await res.json().catch(() => ({}))) as Partial<UploadedFile> & { error?: string };
        if (!res.ok || !json.id) throw new Error(json.error ?? "Não foi possível enviar o ficheiro.");
        added.push(json as UploadedFile);
      }
    } catch (err) {
      failed = true;
      setError(err instanceof Error ? err.message : "Não foi possível enviar o ficheiro.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
      // Junta ao estado mais recente (um ficheiro removido durante o envio não volta a aparecer).
      if (added.length) update([...filesRef.current, ...added]);
      setBusyState(false);
      if (queuedRef.current) {
        setWaiting(false);
        // Não submete sem o ficheiro: a pessoa decide se tenta outra vez ou segue sem ele.
        if (failed) queuedRef.current = null;
        else setResumeTick((t) => t + 1);
      }
    }
  }

  return (
    <div className={className}>
      {files.map((f) => (
        <input key={f.id} type="hidden" name={name} value={f.id} />
      ))}

      {files.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-2">
          {files.map((f) => (
            <li key={f.id} className="relative overflow-hidden rounded-2xl border border-line bg-white">
              {f.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.url} alt={f.name} className="h-28 w-full object-cover" />
              ) : (
                <div className="flex h-28 flex-col items-center justify-center gap-1 px-3 text-center text-sm text-muted">
                  {f.kind === "audio" ? <Music className="size-6" /> : f.kind === "video" ? <Film className="size-6" /> : <FileText className="size-6" />}
                  <span className="line-clamp-2 break-all">{f.name}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => update(filesRef.current.filter((x) => x.id !== f.id))}
                className="absolute right-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-full bg-ink/70 text-white"
                aria-label={`Remover ${f.name}`}
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {files.length < max && (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-leaf/50 bg-leaf-mist px-4 py-5 text-[16px] font-semibold text-leaf transition hover:bg-leaf-soft",
            busy && "opacity-60",
          )}
        >
          <Paperclip className="size-4" aria-hidden />
          {busy ? "A enviar…" : label}
        </button>
      )}
      <input ref={inputRef} type="file" accept={accept} multiple={max > 1} className="hidden" onChange={(e) => handleSelect(e.target.files)} />
      {waiting && (
        <p role="status" className="mt-2 text-sm text-ink-soft">
          Só um momento: assim que o ficheiro acabar de enviar, seguimos.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
