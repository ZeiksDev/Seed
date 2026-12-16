import { permanentRedirect } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

/** Página antiga de interesse: o percurso de cada passatempo vive agora em /aprender/[slug]. */
export default async function OldInterestPage({ params }: Props) {
  const { slug } = await params;
  permanentRedirect(`/aprender/${encodeURIComponent(decodeSlug(slug))}`);
}

function decodeSlug(raw: string) {
  try {
    return decodeURIComponent(raw).slice(0, 80);
  } catch {
    return raw.slice(0, 80);
  }
}
