"use client";

import { useRef, useState } from "react";
import { Paperclip, X, FileText, Music, Film } from "lucide-react";
import { cn } from "@/lib/cn";

export type UploadedFile = { id: string; url: string; kind: "image" | "audio" | "video" | "file"; name: string; mimeType: string };

/**
 * Envia ficheiros para /api/uploads e devolve os IDs através de inputs escondidos `name`
 * (para usar dentro de <form action={serverAction}>) e/ou do callback onChange.
 */
export function FileUploader({
  name = "uploadIds",
  max = 4,
  accept = "image/*,audio/*,video/*,application/pdf",
  label = "+ Adicionar imagem, áudio ou ficheiro",
  initial = [],
  onChange,
  className,
}: {
  name?: string;
  max?: number;
  accept?: string;
  label?: string;
  initial?: UploadedFile[];
  onChange?: (files: UploadedFile[]) => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadedFile[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update(next: UploadedFile[]) {
    setFiles(next);
    onChange?.(next);
  }

  async function handleSelect(list: FileList | null) {
    if (!list || list.length === 0) return;
    setError(null);
    setBusy(true);
    const added: UploadedFile[] = [];
    try {
      for (const file of Array.from(list).slice(0, Math.max(0, max - files.length))) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/uploads", { method: "POST", body });
        const json = (await res.json().catch(() => ({}))) as Partial<UploadedFile> & { error?: string };
        if (!res.ok || !json.id) throw new Error(json.error ?? "Não foi possível enviar o ficheiro.");
        added.push(json as UploadedFile);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível enviar o ficheiro.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
      if (added.length) update([...files, ...added]);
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
                onClick={() => update(files.filter((x) => x.id !== f.id))}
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
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
