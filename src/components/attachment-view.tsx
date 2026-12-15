import { FileText } from "lucide-react";
import { uploadKind, uploadUrl } from "@/lib/uploads";
import { cn } from "@/lib/cn";

/** Mostra um upload guardado (imagem, áudio, vídeo ou ficheiro). Server Component. */
export function AttachmentView({
  upload,
  className,
}: {
  upload: { id: string; mimeType: string; originalName: string };
  className?: string;
}) {
  const url = uploadUrl(upload.id);
  const kind = uploadKind(upload.mimeType);
  if (kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt={upload.originalName} className={cn("w-full rounded-2xl object-cover max-h-96 bg-cream-dark", className)} loading="lazy" />
    );
  }
  if (kind === "audio") return <audio controls src={url} className={cn("w-full", className)} preload="none" />;
  if (kind === "video") return <video controls src={url} className={cn("w-full rounded-2xl", className)} preload="metadata" />;
  return (
    <a href={url} className={cn("flex items-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-[15px] text-ink", className)}>
      <FileText className="size-5 text-muted" aria-hidden />
      <span className="truncate">{upload.originalName}</span>
    </a>
  );
}
