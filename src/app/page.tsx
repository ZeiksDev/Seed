import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, shouldWelcomeBack } from "@/lib/auth";
import { ButtonLink } from "@/components/ui";
import { Mascot } from "@/components/mascot";

export default async function WelcomePage() {
  const user = await getCurrentUser();
  if (user) {
    if (!user.onboardedAt) redirect("/onboarding");
    redirect(shouldWelcomeBack(user) ? "/regresso" : "/inicio");
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-leaf-mist via-cream to-cream">
      <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-5 pt-[max(env(safe-area-inset-top),1rem)] pb-safe">
        <section className="flex flex-1 flex-col items-center justify-center text-center animate-pop">
          <Mascot size={150} animated title="Seed, a tua mascote" />
          <h1 className="mt-6 text-[56px] leading-none font-extrabold tracking-tight text-leaf">Seed</h1>
          <p className="mt-6 max-w-[340px] text-[19px] leading-snug font-semibold text-ink">
            Planta um interesse. Desenvolve uma competência. Cria algo com significado.
          </p>
          <p className="mt-5 max-w-[320px] text-[15px] leading-snug text-muted">
            “Não se come o fruto no dia em que se planta a semente.”
          </p>
        </section>

        <div className="flex flex-col gap-3 pt-6">
          <ButtonLink href="/registar">Começar</ButtonLink>
          <ButtonLink href="/entrar" variant="secondary">
            Já tenho conta
          </ButtonLink>
          <p className="mt-1 text-center text-[13px] text-muted">
            Ao continuar, aceitas os{" "}
            <Link href="/termos" className="underline underline-offset-2 hover:text-ink">
              Termos
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" className="underline underline-offset-2 hover:text-ink">
              Política de Privacidade
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
