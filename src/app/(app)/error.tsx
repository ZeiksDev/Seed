"use client";

import { ErrorFallback } from "@/components/error-fallback";

// Dentro das 5 secções: o erro aparece no conteúdo e a navegação inferior continua disponível.
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <title>Algo correu mal · Seed</title>
      <ErrorFallback error={error} retry={retry} />
    </>
  );
}
