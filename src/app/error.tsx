"use client";

import { ErrorFallback } from "@/components/error-fallback";

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="min-h-dvh bg-cream">
      <title>Algo correu mal · Seed</title>
      <ErrorFallback error={error} retry={retry} />
    </div>
  );
}
