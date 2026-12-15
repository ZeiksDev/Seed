// Validação de caminhos de regresso ("?voltar=…") — sem dependências, usável em qualquer lado.

/** Aceita apenas caminhos relativos internos (evita redirecionamentos para fora). */
export function safeReturnPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v.startsWith("/") || v.length > 512) return null;
  // Os browsers removem TAB/LF/CR ao interpretar URLs e tratam "\\" como "/":
  // "/\t/evil.com" ou "/\\evil.com" acabariam por ser "//evil.com" (outro domínio).
  if (/[\u0000-\u001F\u007F\\]/.test(v)) return null;
  const base = "http://seed.local";
  let url: URL;
  try {
    url = new URL(v, base);
  } catch {
    return null;
  }
  if (url.origin !== base) return null;
  const path = url.pathname + url.search + url.hash;
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}
