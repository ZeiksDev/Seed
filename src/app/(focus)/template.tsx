import type { ReactNode } from "react";

// Remonta a cada navegação: entrada curta (fade + 6 px), instantânea com "reduzir movimento".
// Mantém a coluna flexível do layout (flex-1 flex-col), de que dependem as barras de ações
// "sticky" no fundo e o alargamento do leitor de lições em desktop.
export default function FocusTemplate({ children }: { children: ReactNode }) {
  return <div className="motion-page flex flex-1 flex-col">{children}</div>;
}
