"use client";

import "./globals.css";
import { ErrorScreen } from "@/components/shell/error-screen";

// Substitui o layout raiz quando é ele que falha: tem de definir <html> e <body>.
// (A fonte Inter vem do layout raiz; aqui usa-se a pilha de recurso de --font-sans.)
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-PT" className="h-full antialiased">
      <body className="min-h-full">
        <title>Algo correu mal · Seed</title>
        <ErrorScreen error={error} retry={retry} fullScreen />
      </body>
    </html>
  );
}
