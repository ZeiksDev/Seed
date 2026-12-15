import type { Metadata } from "next";
import { PageTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { getSeedProfile } from "@/lib/services/seed";
import type { SeedEditorValue } from "@/components/seed-editor";
import { DEFAULT_CUSTOM_COLOR, SEED_NAME_LIMIT } from "@/lib/mascot";
import { SEED_CHARACTERS, SEED_COLORS, SEED_PERSONALITIES, isOneOf } from "@/lib/types";
import { SeedForm } from "./seed-form";

export const metadata: Metadata = { title: "Personalizar a minha Seed" };

export default async function PersonalizarPage() {
  const user = await requireOnboardedUser();
  const { seed, accessories } = await getSeedProfile(user.id);

  const defaultValue: SeedEditorValue = {
    name: seed.name.slice(0, SEED_NAME_LIMIT),
    character: isOneOf(SEED_CHARACTERS, seed.character) ? seed.character : "seed",
    color: isOneOf(SEED_COLORS, seed.color) ? seed.color : "green",
    customColor: seed.customColor && /^#[0-9a-fA-F]{6}$/.test(seed.customColor) ? seed.customColor.toLowerCase() : DEFAULT_CUSTOM_COLOR,
    personality: isOneOf(SEED_PERSONALITIES, seed.personality) ? seed.personality : "curious",
  };

  return (
    <>
      <TopBar back="/minha-seed" title="A Minha Seed" />
      <PageTitle subtitle="A tua companheira de jornada. Escolhe como ela é e como fala contigo.">
        Personalizar a tua Seed
      </PageTitle>
      <SeedForm defaultValue={defaultValue} accessories={accessories} environment={seed.environment} />
    </>
  );
}
