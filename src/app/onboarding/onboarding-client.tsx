"use client";

import dynamic from "next/dynamic";
import { Mascot } from "@/components/mascot";
import type { InterestOption } from "./draft";

// O fluxo lê o rascunho de localStorage logo no primeiro render, por isso só corre no browser.
const OnboardingFlow = dynamic(() => import("./onboarding-flow").then((m) => m.OnboardingFlow), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 text-muted" role="status">
      <Mascot size={96} animated />
      <span>A preparar tudo…</span>
    </div>
  ),
});

export function OnboardingClient(props: { userId: string; interests: InterestOption[] }) {
  return <OnboardingFlow {...props} />;
}
