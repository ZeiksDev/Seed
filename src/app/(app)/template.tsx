import type { ReactNode } from "react";

// Remonta a cada navegação entre secções: entrada curta (fade + 6 px), instantânea com
// "reduzir movimento". Não atrasa nada: o conteúdo é interativo desde o primeiro frame.
export default function AppTemplate({ children }: { children: ReactNode }) {
  return <div className="motion-page">{children}</div>;
}
