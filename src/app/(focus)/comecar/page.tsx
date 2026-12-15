import type { Metadata } from "next";
import Link from "next/link";
import { Badge, ButtonLink, Card, EmptyState, PageTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSeedProfile } from "@/lib/services/seed";
import { activityHref, buildActivityPools, findActivity, otherAreaSuggestions } from "./activities";
import { StartingButton } from "./starting-button";

export const metadata: Metadata = { title: "Botão Começar" };

function str(v: string | string[] | undefined) {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

export default async function StartPage(props: PageProps<"/comecar">) {
  const user = await requireOnboardedUser();
  const sp = await props.searchParams;

  const [interests, profile] = await Promise.all([
    db.userInterest.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      select: { interestSlug: true, customName: true },
    }),
    getSeedProfile(user.id),
  ]);

  const pools = buildActivityPools(interests);
  const nRaw = Number.parseInt(str(sp.n) ?? "", 10);
  const n = Number.isFinite(nRaw) && nRaw >= 0 ? nRaw : 0;
  const key = str(sp.atividade);
  const chosen = key ? findActivity(pools, key, str(sp.area)) : null;
  // Lista para rodar com "Sugere outra coisa": os teus interesses (ou também o catálogo, se houver pouca variedade).
  const rotation = pools.own.length > 1 ? pools.own : [...pools.own, ...pools.others];
  const current = chosen ?? (rotation.length > 0 ? rotation[n % rotation.length]! : null);

  if (!current) {
    return (
      <>
        <TopBar back="/inicio" title="Botão Começar" />
        <PageTitle subtitle="Não é uma obrigação — é um convite para começar.">Uma pequena atividade</PageTitle>
        <EmptyState emoji="🌱" title="Ainda não temos atividades para ti">
          Enquanto preparamos novas ideias, podes continuar o teu percurso.
        </EmptyState>
        <ButtonLink href="/crescer" className="mt-6">
          Ver o meu percurso
        </ButtonLink>
      </>
    );
  }

  const index = rotation.findIndex((a) => a.key === current.key && a.interestSlug === current.interestSlug);
  const position = index >= 0 ? index : n;
  const nextIndex = (position + 1) % rotation.length;
  const nextHref = rotation.length > 1 || index < 0 ? `/comecar?n=${nextIndex}` : null;
  const suggestions = otherAreaSuggestions(pools, current, position);

  const card = (
    <Card className="mb-6">
      <Badge tone="sun" className="mb-3">
        <span aria-hidden>{current.interestEmoji}</span> {current.interestName} · ~{current.minutes} min
      </Badge>
      <h2 className="text-[24px] font-bold leading-tight text-ink">{current.title}</h2>
      <div
        className="my-4 flex h-36 items-center justify-center gap-5 rounded-2xl bg-gradient-to-br from-sun to-peach text-5xl"
        aria-hidden
      >
        {current.emojis.map((e, i) => (
          <span key={i}>{e}</span>
        ))}
      </div>
      <p className="text-[16px] leading-snug text-muted">{current.description}</p>
    </Card>
  );

  const chips =
    suggestions.length > 0 ? (
      <section className="mb-6">
        <h2 className="mb-2 text-[16px] font-bold text-ink">Ou experimenta noutra área</h2>
        <ul className="flex flex-col items-start gap-2">
          {suggestions.map((a) => (
            <li key={`${a.interestSlug}:${a.key}`}>
              <Link
                href={activityHref(a)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[15px] font-medium text-ink transition hover:border-leaf/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
              >
                <span aria-hidden>{a.interestEmoji}</span> {a.shortTitle}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ) : null;

  return (
    <>
      <TopBar back="/inicio" title="Botão Começar" />
      <StartingButton
        key={`${current.interestSlug}:${current.key}`}
        activity={{
          key: current.key,
          interestSlug: current.interestSlug,
          title: current.title,
          minutes: current.minutes,
        }}
        mascot={profile.mascot}
        seedName={profile.seed.name}
        nextHref={nextHref}
        intro={
          <>
            <PageTitle subtitle="Não é uma obrigação — é um convite para começar.">Uma pequena atividade</PageTitle>
            {card}
            {chips}
          </>
        }
      />
    </>
  );
}
