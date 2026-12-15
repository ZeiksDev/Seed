import Link from "next/link";
import { Avatar } from "@/components/ui";
import { FollowButton } from "./follow-button";

export type PersonRowData = { id: string; name: string; avatarColor: string; subtitle: string };

/** Linha de pessoa: avatar, nome (abre o perfil), subtítulo e botão Seguir opcional. */
export function PersonRow({ person, following, showFollow = true }: { person: PersonRowData; following?: boolean; showFollow?: boolean }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <Link
        href={`/perfil/${person.id}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
      >
        <Avatar name={person.name} color={person.avatarColor} size={48} />
        <span className="min-w-0">
          <span className="block truncate text-[17px] font-bold text-ink">{person.name}</span>
          {person.subtitle && <span className="block text-[14px] leading-snug text-muted">{person.subtitle}</span>}
        </span>
      </Link>
      {showFollow && <FollowButton userId={person.id} name={person.name} following={Boolean(following)} />}
    </li>
  );
}
