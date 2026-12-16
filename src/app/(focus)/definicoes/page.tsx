import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getHobbyMeta, getHobbyPath, listPublishedHobbies } from "@/lib/learning/catalog";
import { getSeedProfile } from "@/lib/services/seed";
import { GOALS, isOneOf, parseJson, type Goal } from "@/lib/types";
import { personalityLabel } from "@/lib/mascot";
import { Avatar, Card, SectionTitle, TopBar } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { experienceTitle } from "@/app/onboarding/options";
import { ProfileForm } from "./profile-form";
import { RhythmForm } from "./rhythm-form";
import { hobbyTintBg } from "@/app/(app)/crescer/_components/hobby";
import { AddInterestForm } from "./add-interest-form";
import { HobbyList, type HobbyRow } from "./hobby-list";
import { PasswordForm } from "./password-form";
import { DeleteAccount, LogoutButton } from "./account-actions";

export const metadata: Metadata = { title: "Definições" };

export default async function SettingsPage() {
  const user = await requireOnboardedUser();
  const [userInterests, published, { seed, mascot }] = await Promise.all([
    db.userInterest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } }),
    listPublishedHobbies(),
    getSeedProfile(user.id),
  ]);

  const goals = parseJson<unknown[]>(user.goals, []).filter((g): g is Goal => isOneOf(GOALS, g));
  const chosen = new Set(userInterests.map((u) => u.interestSlug));
  const available = published.filter((h) => !chosen.has(h.slug)).map(({ slug, name, emoji }) => ({ slug, name, emoji }));
  const rows: HobbyRow[] = await Promise.all(
    userInterests.map(async (ui) => {
      const [meta, path] = await Promise.all([getHobbyMeta(ui.interestSlug), getHobbyPath(user.id, ui.interestSlug)]);
      const progress = path
        ? path.total > 0
          ? `${path.percent}% do percurso`
          : "Lições a caminho"
        : "Indisponível de momento";
      return {
        slug: ui.interestSlug,
        name: meta.name,
        emoji: meta.emoji,
        tintClass: hobbyTintBg(meta.tint),
        detail: `${experienceTitle(ui.experience)} · ${progress}`,
        href: path ? `/aprender/${ui.interestSlug}` : null,
      };
    }),
  );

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
        <span id="interesses">Os meus passatempos</span>
      </SectionTitle>
      <Card>
        <HobbyList rows={rows} />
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
