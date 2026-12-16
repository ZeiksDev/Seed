"use client";

import { ErrorScreen } from "@/components/shell/error-screen";

// Dentro das 5 secções: o erro aparece na coluna de conteúdo e a navegação (inferior no telemóvel,
// lateral em desktop) continua disponível.
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <title>Algo correu mal · Seed</title>
      <ErrorScreen error={error} retry={retry} />
    </>
  );
}
