"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui";
import { StatusScreen } from "./status-screen";

/** Identificador do erro no servidor (não revela detalhes; ajuda a encontrar o registo). */
function errorDigest(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    return typeof digest === "string" && digest ? digest : null;
  }
  return null;
}

/** Conteúdo comum dos ficheiros error.tsx (pt-PT, sem culpa, com forma de voltar à app). */
export function ErrorScreen({ error, retry, fullScreen = false }: { error: unknown; retry: () => void; fullScreen?: boolean }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = errorDigest(error);
  return (
    <StatusScreen
      eyebrow="Erro inesperado"
      title="Algo correu mal do nosso lado"
      fullScreen={fullScreen}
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
      footnote={digest ? <>Código do erro: <span className="font-mono">{digest}</span></> : undefined}
    >
      Não foi nada que tenhas feito. Tenta outra vez — se continuar, volta daqui a pouco: o teu progresso está guardado.
    </StatusScreen>
  );
}
