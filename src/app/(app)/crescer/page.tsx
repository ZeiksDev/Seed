import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { focusRing } from "./_components/evolution";
import { EvolucaoTab } from "./evolucao-tab";
import { PercursoTab } from "./percurso-tab";
import { ProjetosTab } from "./projetos-tab";

export const metadata: Metadata = { title: "Crescer" };

const TABS = [
  { value: "percurso", label: "Percurso" },
  { value: "evolucao", label: "Evolução" },
  { value: "projetos", label: "Projetos" },
] as const;
type Tab = (typeof TABS)[number]["value"];

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CrescerPage(props: PageProps<"/crescer">) {
  const user = await requireOnboardedUser();
  const params = await props.searchParams;
  const rawTab = single(params.tab);
  const tab: Tab = TABS.some((t) => t.value === rawTab) ? (rawTab as Tab) : "percurso";
  const interesse = single(params.interesse)?.slice(0, 80) ?? null;

  return (
    <>
      <PageTitle className="mt-6">O meu crescimento</PageTitle>

      <nav aria-label="Secções de crescimento" className="mb-5 grid grid-cols-3 gap-1 rounded-2xl bg-cream-dark p-1">
        {TABS.map((t) => {
          const active = t.value === tab;
          return (
            <Link
              key={t.value}
              href={`/crescer?tab=${t.value}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center justify-center rounded-xl text-[15px] transition",
                active ? "bg-white font-bold text-ink shadow-[var(--shadow-card)]" : "font-medium text-muted hover:text-ink",
                focusRing,
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      {tab === "percurso" && <PercursoTab userId={user.id} selectedSlug={interesse} />}
      {tab === "evolucao" && <EvolucaoTab userId={user.id} createdAt={user.createdAt} />}
      {tab === "projetos" && <ProjetosTab userId={user.id} />}
    </>
  );
}
