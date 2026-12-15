import type { Metadata } from "next";
import { ButtonLink, PageTitle } from "@/components/ui";
import { MascotBubble } from "@/components/mascot-bubble";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSeedProfile } from "@/lib/services/seed";
import { characterLabel, personalityLabel } from "@/lib/mascot";
import { memoryLine } from "@/lib/seed-voice";
import { TIME_ZONE, calendarParts, monthsBetween } from "@/lib/format";
import { SEED_ACCESSORIES, SEED_ENVIRONMENTS, isOneOf } from "@/lib/types";
import { SeedHome } from "./seed-home";
import { SeedGarden } from "./seed-garden";

export const metadata: Metadata = { title: "A Minha Seed" };

/** "março" ou, se não for deste ano, "março de 2025". */
function sinceLabel(date: Date, now = new Date()) {
  const month = new Intl.DateTimeFormat("pt-PT", { month: "long", timeZone: TIME_ZONE }).format(date).toLowerCase();
  const year = calendarParts(date).year;
  return year === calendarParts(now).year ? month : `${month} de ${year}`;
}

export default async function MinhaSeedPage() {
  const user = await requireOnboardedUser();
  const [{ seed, accessories, mascot }, exercisesDone, firstProject, milestones] = await Promise.all([
    getSeedProfile(user.id),
    db.exercise.count({ where: { userId: user.id, completedAt: { not: null } } }),
    db.project.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "asc" }, select: { title: true } }),
    db.milestone.findMany({
      where: { userId: user.id },
      orderBy: { achievedAt: "asc" },
      select: { id: true, title: true, emoji: true },
    }),
  ]);

  const environment = isOneOf(SEED_ENVIRONMENTS, seed.environment) ? seed.environment : "garden";
  const chosen = accessories.filter((a) => isOneOf(SEED_ACCESSORIES, a));
  const subtitle = `${characterLabel(seed.character)} · ${personalityLabel(seed.personality)} · contigo desde ${sinceLabel(seed.createdAt)}`;
  const memory = memoryLine({
    monthsCreating: monthsBetween(user.onboardedAt ?? user.createdAt),
    firstProjectTitle: firstProject?.title ?? null,
    exercisesDone,
  });

  return (
    <>
      <PageTitle>A Minha Seed</PageTitle>
      <SeedHome
        name={seed.name}
        subtitle={subtitle}
        mascot={{ character: mascot.character, color: mascot.color, customColor: mascot.customColor }}
        accessories={chosen}
        environment={environment}
      >
        <MascotBubble seed={mascot} size={48} className="mt-5">
          {memory}
        </MascotBubble>
        <div className="mt-5 space-y-3">
          <ButtonLink href="/mentor">
            <span aria-hidden>💬</span> Falar com o mentor
          </ButtonLink>
          <ButtonLink href="/minha-seed/personalizar" variant="secondary">
            <span aria-hidden>🎨</span> Personalizar a minha Seed
          </ButtonLink>
        </div>
      </SeedHome>
      <SeedGarden seedName={seed.name} milestones={milestones} />
    </>
  );
}
