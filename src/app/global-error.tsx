"use client";

import "./globals.css";
import { ErrorFallback } from "@/components/error-fallback";

// Substitui o layout raiz quando é ele que falha: tem de definir <html> e <body>.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-PT" className="h-full antialiased">
      <body className="min-h-full bg-cream font-sans">
        <title>Algo correu mal · Seed</title>
        <ErrorFallback error={error} retry={retry} />
      </body>
    </html>
  );
}
