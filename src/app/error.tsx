"use client";

import { ErrorScreen } from "@/components/shell/error-screen";

// Erros fora das 5 secções (ecrãs de foco, entrada, onboarding…): ecrã inteiro, dentro do layout raiz.
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <title>Algo correu mal · Seed</title>
      <ErrorScreen error={error} retry={retry} fullScreen />
    </>
  );
}
