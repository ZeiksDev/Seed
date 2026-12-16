// Normalização de respostas escritas: tolera espaços e o tipo de aspas, nunca o conteúdo.

const PUNCTUATION = /\s*([()[\]{},.;:=+\-*/<>~%^#&|!?])\s*/g;

export function normalizeAnswer(value: string, caseSensitive: boolean) {
  let out = value
    .normalize("NFC")
    .replace(/[‘’‚‛]/g, "'")
    .replace(/[“”„‟]/g, '"')
    .replace(/'/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .replace(PUNCTUATION, "$1")
    .replace(/;+$/, "");
  if (!caseSensitive) out = out.toLocaleLowerCase("pt-PT");
  return out;
}

export function matchesAny(value: string, accepted: string[], caseSensitive: boolean) {
  const given = normalizeAnswer(value, caseSensitive);
  if (!given) return false;
  return accepted.some((a) => normalizeAnswer(a, caseSensitive) === given);
}
