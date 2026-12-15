import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { INTERESTS } from "@/lib/content";
import { OnboardingClient } from "./onboarding-client";

export const metadata: Metadata = { title: "Começar" };

export default async function OnboardingPage() {
  const user = await requireUser();
  if (user.onboardedAt) redirect("/inicio");
  const interests = INTERESTS.map(({ slug, name, emoji }) => ({ slug, name, emoji }));
  return <OnboardingClient userId={user.id} interests={interests} />;
}
