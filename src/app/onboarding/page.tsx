import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { listPublishedHobbies } from "@/lib/learning/catalog";
import { OnboardingClient } from "./onboarding-client";

export const metadata: Metadata = { title: "Começar" };

export default async function OnboardingPage() {
  const user = await requireUser();
  if (user.onboardedAt) redirect("/inicio");
  // Só passatempos publicados no backoffice (com lições e exercícios reais).
  const interests = (await listPublishedHobbies()).map(({ slug, name, emoji, tint, tagline }) => ({ slug, name, emoji, tint, tagline }));
  return <OnboardingClient userId={user.id} interests={interests} />;
}
