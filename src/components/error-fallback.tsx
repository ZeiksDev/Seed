"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui";
import { FallbackScreen } from "@/components/fallback-screen";

/** Conteúdo comum dos ficheiros error.tsx (pt-PT, sem culpa, com forma de voltar à app). */
export function ErrorFallback({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <FallbackScreen
      title="Algo correu mal do nosso lado"
      actions={
        <>
          <Button type="button" onClick={() => retry()}>
            Tentar outra vez
          </Button>
          <ButtonLink href="/inicio" variant="secondary">
            Voltar ao início
          </ButtonLink>
        </>
      }
    >
      Não foi nada que tenhas feito. Tenta outra vez — se continuar, volta daqui a pouco: o teu progresso está guardado.
    </FallbackScreen>
  );
}
