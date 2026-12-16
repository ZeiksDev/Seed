import type { Metadata } from "next";
import { ButtonLink, EmptyState, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { getUserHobbies } from "@/lib/learning/catalog";
import { NewProjectForm } from "./new-project-form";

export const metadata: Metadata = { title: "Novo projeto" };

export default async function NovoProjetoPage(props: PageProps<"/projetos/novo">) {
  const user = await requireOnboardedUser();
  const params = await props.searchParams;
  const wanted = typeof params.interesse === "string" ? params.interesse : null;
  const hobbies = await getUserHobbies(user.id);
  const options = hobbies.map((h) => ({ slug: h.slug, label: `${h.emoji} ${h.name}` }));
  const defaultInterest = options.find((o) => o.slug === wanted)?.slug ?? options[0]?.slug ?? "";

  return (
    <>
      <TopBar back="/crescer?tab=projetos" />
      <h1 className="mt-3 text-[30px] font-bold leading-[1.12] tracking-tight text-ink">Novo projeto</h1>
      <p className="mt-2 mb-6 text-[16px] leading-snug text-muted">
        Opcional e só teu: um diário para registares algo que estás a criar, ao teu ritmo. As lições e os exercícios não dependem disto.
      </p>

      {options.length === 0 ? (
        <>
          <EmptyState title="Primeiro, escolhe um passatempo">
            Os projetos ficam ligados a um dos teus passatempos. Escolhe um que te dê curiosidade.
          </EmptyState>
          <ButtonLink href="/explorar" className="mt-5">
            Ver passatempos
          </ButtonLink>
        </>
      ) : (
        <NewProjectForm interests={options} defaultInterest={defaultInterest} />
      )}
    </>
  );
}
