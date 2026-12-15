import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { INTERESTS, getInterest, isCustomInterest } from "@/lib/content";
import { getSeedProfile } from "@/lib/services/seed";
import { GOALS, isOneOf, parseJson, type Goal } from "@/lib/types";
import { personalityLabel } from "@/lib/mascot";
import { Avatar, Card, SectionTitle, TopBar } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { experienceTitle } from "@/app/onboarding/options";
import { ProfileForm } from "./profile-form";
import { RhythmForm } from "./rhythm-form";
import { AddInterestForm } from "./add-interest-form";
import { PasswordForm } from "./password-form";
import { DeleteAccount, LogoutButton } from "./account-actions";

export const metadata: Metadata = { title: "Definições" };

export default async function SettingsPage() {
  const user = await requireOnboardedUser();
  const [userInterests, roadmaps, { seed, mascot }] = await Promise.all([
    db.userInterest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } }),
    db.roadmap.findMany({
      where: { userId: user.id },
      select: { interestSlug: true, stages: { where: { status: "current" }, select: { title: true }, take: 1 } },
    }),
    getSeedProfile(user.id),
  ]);

  const goals = parseJson<unknown[]>(user.goals, []).filter((g): g is Goal => isOneOf(GOALS, g));
  const currentStage = new Map(roadmaps.map((r) => [r.interestSlug, r.stages[0]?.title ?? null]));
  const chosen = new Set(userInterests.map((u) => u.interestSlug));
  const available = INTERESTS.filter((i) => !chosen.has(i.slug)).map(({ slug, name, emoji }) => ({ slug, name, emoji }));

  return (
    <>
      <TopBar back="/inicio" title="Definições" heading />

      <Card className="mt-3 flex items-center gap-4">
        <Avatar name={user.name} color={user.avatarColor} size={56} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[18px] font-bold text-ink">{user.name}</div>
          <Link href={`/perfil/${user.id}`} className="text-[15px] font-semibold text-leaf underline-offset-2 hover:underline">
            Ver o meu perfil público
          </Link>
        </div>
      </Card>

      <SectionTitle>Perfil</SectionTitle>
      <Card>
        <ProfileForm name={user.name} bio={user.bio} avatarColor={user.avatarColor} email={user.email} />
      </Card>

      <SectionTitle>Ritmo e objetivos</SectionTitle>
      <Card>
        <p className="mb-4 text-[15px] text-muted">Usamos isto para ajustar sugestões ao teu tempo — nunca para te pressionar.</p>
        <RhythmForm weeklyTime={user.weeklyTime} goals={goals} />
      </Card>

      <SectionTitle className="scroll-mt-4">
        <span id="interesses">Os meus interesses</span>
      </SectionTitle>
      <Card>
        {userInterests.length === 0 ? (
          <p className="mb-4 text-[15px] text-muted">Ainda não tens interesses. Planta o primeiro quando te apetecer.</p>
        ) : (
          <ul className="mb-4 divide-y divide-line">
            {userInterests.map((ui) => {
              const interest = getInterest(ui.interestSlug, ui.customName);
              const stage = currentStage.get(ui.interestSlug);
              const content = (
                <>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-leaf-mist text-xl" aria-hidden>
                    {interest.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{interest.name}</span>
                    <span className="block truncate text-[14px] text-muted">
                      {experienceTitle(ui.experience)}
                      {stage ? ` · ${stage}` : ""}
                    </span>
                  </span>
                </>
              );
              return (
                <li key={ui.id}>
                  {isCustomInterest(ui.interestSlug) ? (
                    <div className="flex items-center gap-3 py-3">{content}</div>
                  ) : (
                    <Link href={`/interesses/${ui.interestSlug}`} className="flex items-center gap-3 py-3 hover:opacity-80">
                      {content}
                      <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <AddInterestForm available={available} />
      </Card>

      <SectionTitle>A tua Seed</SectionTitle>
      <Link href="/minha-seed/personalizar" className="block rounded-[var(--radius-card)] focus-visible:outline-2 focus-visible:outline-leaf">
        <Card className="flex items-center gap-4 transition hover:bg-cream-dark/20">
          <Mascot {...mascot} size={56} title={seed.name} />
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-ink">{seed.name}</div>
            <div className="text-[14px] text-muted">{personalityLabel(seed.personality)} · Personalizar</div>
          </div>
          <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
        </Card>
      </Link>

      <SectionTitle>Segurança</SectionTitle>
      <Card>
        <PasswordForm />
      </Card>

      <SectionTitle>Conta</SectionTitle>
      <div className="space-y-3">
        <LogoutButton />
        <DeleteAccount />
      </div>

      <p className="mt-8 text-center text-[13px] text-muted">
        <Link href="/termos" className="underline underline-offset-2 hover:text-ink">
          Termos de Utilização
        </Link>{" "}
        ·{" "}
        <Link href="/privacidade" className="underline underline-offset-2 hover:text-ink">
          Política de Privacidade
        </Link>
      </p>
    </>
  );
}
