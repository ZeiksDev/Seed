import type { Metadata } from "next";
import { ButtonLink, PageTitle } from "@/components/ui";
import { MascotBubble } from "@/components/mascot-bubble";
import { isAdmin, requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPersonalTotals } from "@/lib/learning/progress";
import { getSeedProfile } from "@/lib/services/seed";
import { characterLabel, personalityLabel } from "@/lib/mascot";
import { memoryLine } from "@/lib/seed-voice";
import { TIME_ZONE, calendarParts } from "@/lib/format";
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
  const [{ seed, accessories, mascot }, totals, firstLesson, milestones] = await Promise.all([
    getSeedProfile(user.id),
    getPersonalTotals(user.id),
    db.lessonProgress.findFirst({
      where: { userId: user.id, completedAt: { not: null } },
      orderBy: { completedAt: "asc" },
      select: { lesson: { select: { title: true } } },
    }),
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
    exercisesSolved: totals.solved,
    lessonsDone: totals.lessonsDone,
    firstLessonTitle: firstLesson?.lesson.title ?? null,
  });
  const stats = [
    { value: totals.solved, one: "exercício resolvido", many: "exercícios resolvidos" },
    { value: totals.lessonsDone, one: "lição concluída", many: "lições concluídas" },
    { value: milestones.length, one: "conquista", many: "conquistas" },
  ];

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
        <ul className="mt-5 grid grid-cols-3 gap-2.5" aria-label="O teu progresso">
          {stats.map((s) => (
            <li key={s.one} className="rounded-2xl border border-line bg-white px-3 py-3">
              <div className="text-[22px] font-bold leading-tight text-leaf">{s.value}</div>
              <div className="mt-0.5 text-[13px] leading-tight text-muted">{s.value === 1 ? s.one : s.many}</div>
            </li>
          ))}
        </ul>
        {totals.attempts > 0 && (
          <p className="mt-2 text-[13px] text-muted">
            {totals.attempts} {totals.attempts === 1 ? "resposta dada" : "respostas dadas"} no total. Cada tentativa conta.
          </p>
        )}
        <div className="mt-5 space-y-3">
          <ButtonLink href="/mentor">
            <span aria-hidden>💬</span> Falar com o assistente
          </ButtonLink>
          <ButtonLink href="/minha-seed/personalizar" variant="secondary">
            <span aria-hidden>🎨</span> Personalizar a minha Seed
          </ButtonLink>
          {isAdmin(user) && (
            <ButtonLink href="/admin" variant="dark">
              <span aria-hidden>🛠️</span> Backoffice
            </ButtonLink>
          )}
        </div>
      </SeedHome>
      <SeedGarden seedName={seed.name} milestones={milestones} />
    </>
  );
}
