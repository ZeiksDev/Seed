import type { Metadata } from "next";
import { ButtonLink, EmptyState, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { NewProjectForm } from "./new-project-form";

export const metadata: Metadata = { title: "Novo projeto" };

export default async function NovoProjetoPage(props: PageProps<"/projetos/novo">) {
  const user = await requireOnboardedUser();
  const params = await props.searchParams;
  const wanted = typeof params.interesse === "string" ? params.interesse : null;
  const interests = await db.userInterest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
  const options = interests.map((i) => {
    const interest = getInterest(i.interestSlug, i.customName);
    return { slug: interest.slug, label: `${interest.emoji} ${interest.name}` };
  });
  const defaultInterest = options.find((o) => o.slug === wanted)?.slug ?? options[0]?.slug ?? "";

  return (
    <>
      <TopBar back="/crescer?tab=projetos" />
      <h1 className="mt-3 text-[30px] font-bold leading-[1.12] tracking-tight text-ink">Novo projeto</h1>
      <p className="mt-2 mb-6 text-[16px] leading-snug text-muted">
        Algo teu, ao teu ritmo. Vais registando o processo num diário — o começo também conta.
      </p>

      {options.length === 0 ? (
        <>
          <EmptyState title="Primeiro, planta um interesse">
            Os projetos ficam ligados a um interesse. Escolhe um que te dê curiosidade.
          </EmptyState>
          <ButtonLink href="/explorar" className="mt-5">
            Explorar interesses
          </ButtonLink>
        </>
      ) : (
        <NewProjectForm interests={options} defaultInterest={defaultInterest} />
      )}
    </>
  );
}
