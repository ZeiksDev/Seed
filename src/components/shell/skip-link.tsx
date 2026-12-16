/** Ligação "Saltar para o conteúdo" (visível só com o teclado). O alvo é o <main id="conteudo">. */
export function SkipLink({ target = "conteudo" }: { target?: string }) {
  return (
    <a
      href={`#${target}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-[max(env(safe-area-inset-top),0.75rem)] focus:left-3 focus:z-[60] focus:rounded-xl focus:bg-ink focus:px-4 focus:py-2.5 focus:text-small focus:font-semibold focus:text-white"
    >
      Saltar para o conteúdo
    </a>
  );
}
