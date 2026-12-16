import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Card, EmptyState, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { capitalize, getGroupOverview, GROUP_MAX_MEMBERS } from "@/lib/services/groups";
import { ProgressMeter } from "@/app/(app)/explorar/_components/progress-meter";
import { JoinGroupButton } from "./join-group-button";

export const metadata: Metadata = { title: "Grupos Crescer Juntos" };

export default async function GroupsPage() {
  const user = await requireOnboardedUser();
  const overview = await getGroupOverview(user.id);

  return (
    <>
      <TopBar back="/comunidade" title="Crescer Juntos" />

      <div className="mb-5 mt-2">
        <h1 className="text-[30px] font-bold leading-[1.12] tracking-tight text-ink">Grupos Crescer Juntos</h1>
        <p className="mt-2 text-[16px] leading-snug text-ink-soft">
          Pequenos grupos (até {GROUP_MAX_MEMBERS} pessoas) no mesmo passatempo e na mesma lição. Partilham dúvidas e descobertas e
          acompanham a evolução umas das outras — cada pessoa ao seu ritmo.
        </p>
      </div>

      {overview.length === 0 ? (
        <EmptyState emoji="👥" title="Ainda não tens passatempos no teu percurso">
          Os grupos formam-se à volta de um passatempo.{" "}
          <Link href="/explorar" className="font-semibold text-leaf hover:underline">
            Escolhe um passatempo em Explorar
          </Link>{" "}
          e volta aqui para encontrar o teu grupo.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {overview.map((o) => (
            <li key={o.hobby.slug}>
              <Card>
                <div className="flex items-start gap-3">
                  <span className="text-[28px] leading-none" aria-hidden>
                    {o.hobby.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[18px] font-bold leading-snug text-ink">{o.hobby.name}</h2>
                    <p className="text-[14px] text-muted">
                      {o.lesson ? `A tua lição: ${o.lesson.index + 1} · ${o.lesson.title}` : "Ainda sem lições publicadas"}
                    </p>
                  </div>
                </div>
                <ProgressMeter value={o.percent} label={`Progresso em ${o.hobby.name}`} className="mt-3" />
                <p className="mt-1 text-[13px] text-muted">{o.percent}% do percurso</p>

                {o.group ? (
                  <div className="mt-4 rounded-2xl bg-leaf-mist p-3">
                    <p className="text-[15px] font-semibold text-ink">
                      <span aria-hidden>👥 </span>
                      {o.group.memberCount} {o.group.memberCount === 1 ? "pessoa" : "pessoas"} · {capitalize(o.group.goal)}
                    </p>
                    {o.outdated && (
                      <p className="mt-1 text-[14px] text-ink-soft">
                        Já estás noutra lição. Podes mudar para o grupo de quem está na mesma lição que tu.
                      </p>
                    )}
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <ButtonLink href={`/grupo/${o.group.id}`} size="md" className="sm:flex-1" fullWidth>
                        Abrir o grupo
                      </ButtonLink>
                      {o.outdated && (
                        <JoinGroupButton hobbySlug={o.hobby.slug} label="Mudar para a minha lição" variant="secondary" className="sm:flex-1" />
                      )}
                    </div>
                  </div>
                ) : (
                  o.lesson && <JoinGroupButton hobbySlug={o.hobby.slug} label="Juntar-me a um grupo" className="mt-4" />
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
