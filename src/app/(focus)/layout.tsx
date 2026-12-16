import { SkipLink } from "@/components/shell/skip-link";
import { requireOnboardedUser } from "@/lib/auth";

// Ecrãs de foco (lição, exercício, mentor, nova publicação, etc.): sem navegação principal.
// Coluna centrada de 480 px no telemóvel e mais larga em desktop (focus-column). Os ecrãs que
// precisam de mais espaço (leitor de lições, percurso) alargam-se a si próprios em lg+ com margens
// negativas calculadas a partir desta coluna — por isso o padding horizontal fica sempre em px-5.
export default async function FocusLayout({ children }: LayoutProps<"/">) {
  await requireOnboardedUser();
  return (
    <>
      <SkipLink />
      <main
        id="conteudo"
        tabIndex={-1}
        className="focus-column mx-auto flex min-h-dvh w-full flex-col px-5 pt-[max(env(safe-area-inset-top),0.5rem)] pb-6 outline-none lg:pb-10"
      >
        {children}
      </main>
    </>
  );
}
