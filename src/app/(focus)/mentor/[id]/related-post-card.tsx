import Link from "next/link";
import type { RelatedPost } from "@/lib/ai/shared";

/** "A comunidade discutiu isto" — liga a dúvida a uma conversa real da comunidade. */
export function RelatedPostCard({ post }: { post: RelatedPost }) {
  return (
    <Link
      href={`/comunidade/${post.id}`}
      className="animate-pop flex items-start gap-3 rounded-[20px] bg-sky px-4 py-3 text-[15px] leading-snug text-ink transition hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-leaf"
    >
      <span aria-hidden className="text-lg leading-none">
        💬
      </span>
      <span>
        A comunidade discutiu isto: <span className="font-medium">“{post.excerpt}”</span>
      </span>
    </Link>
  );
}
