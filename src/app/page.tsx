import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, shouldWelcomeBack } from "@/lib/auth";
import { listPublishedHobbies } from "@/lib/learning/catalog";
import { ButtonLink } from "@/components/ui";
import { Mascot } from "@/components/mascot";

const STEPS = [
  { emoji: "🌱", title: "Escolhe um passatempo", text: "Começa pelo que te dá curiosidade. Podes juntar outros quando quiseres." },
  { emoji: "🧩", title: "Resolve desafios curtos", text: "Lições de poucos minutos com exercícios que se resolvem aqui mesmo, sem programas externos." },
  { emoji: "🌿", title: "Vê o teu progresso real", text: "Lições concluídas, exercícios resolvidos e conquistas. Nunca contamos dias seguidos." },
];

export default async function WelcomePage() {
  const user = await getCurrentUser();
  if (user) {
    if (!user.onboardedAt) redirect("/onboarding");
    redirect(shouldWelcomeBack(user) ? "/regresso" : "/inicio");
  }
  // Passatempos publicados no backoffice (conteúdo público; nada de números ou testemunhos inventados).
  const hobbies = await listPublishedHobbies();

  return (
    <div className="min-h-dvh bg-gradient-to-b from-leaf-mist via-cream to-cream">
      <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-5 pt-[max(env(safe-area-inset-top),1rem)] pb-safe md:max-w-[720px]">
        <section className="flex flex-col items-center pt-8 text-center animate-pop">
          <Mascot size={140} animated title="Seed, a tua mascote" />
          <h1 className="mt-5 text-[56px] leading-none font-extrabold tracking-tight text-leaf">Seed</h1>
          <p className="mt-5 max-w-[360px] text-[19px] leading-snug font-semibold text-ink">
            Aprende um passatempo com desafios curtos, um exercício de cada vez.
          </p>
          <p className="mt-3 max-w-[340px] text-[15px] leading-snug text-muted">
            Tudo acontece dentro da app: lês, respondes e recebes explicações na hora — ao teu ritmo.
          </p>
        </section>

        <ol className="mt-8 grid gap-3 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2">
                <span aria-hidden className="text-[22px] leading-none">
                  {s.emoji}
                </span>
                <span className="text-[13px] font-bold tracking-wide text-muted uppercase">Passo {i + 1}</span>
              </div>
              <h2 className="mt-2 text-[17px] font-bold text-ink">{s.title}</h2>
              <p className="mt-1 text-[14px] leading-snug text-muted">{s.text}</p>
            </li>
          ))}
        </ol>

        {hobbies.length > 0 && (
          <section aria-labelledby="passatempos-titulo" className="mt-8">
            <h2 id="passatempos-titulo" className="text-[18px] font-bold text-ink">
              Passatempos disponíveis
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {hobbies.map((h) => (
                <li key={h.slug} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-[14px] font-medium text-ink">
                  <span aria-hidden>{h.emoji}</span> {h.name}
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-8 text-center text-[15px] leading-snug text-muted">“Não se come o fruto no dia em que se planta a semente.”</p>

        <div className="mt-auto flex flex-col gap-3 pt-8 md:mx-auto md:w-full md:max-w-[420px]">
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
