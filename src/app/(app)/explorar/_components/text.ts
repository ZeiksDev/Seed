/** Remove acentos e passa a minúsculas (pesquisa tolerante). */
export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLocaleLowerCase("pt-PT");
}

/** Primeira linha não vazia de um texto, encurtada. */
export function firstLine(text: string, max = 110) {
  const line = text.split("\n").find((l) => l.trim())?.trim() ?? "";
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}
