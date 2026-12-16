// Secções principais da app: as mesmas na navegação inferior (telemóvel) e na barra lateral (desktop).

export type MainNavItem = {
  href: string;
  label: string;
  emoji: string;
};

export const MAIN_NAV: readonly MainNavItem[] = [
  { href: "/inicio", label: "Início", emoji: "🏠" },
  { href: "/explorar", label: "Explorar", emoji: "🧭" },
  { href: "/crescer", label: "Crescer", emoji: "📈" },
  { href: "/comunidade", label: "Comunidade", emoji: "💬" },
  { href: "/minha-seed", label: "A Minha Seed", emoji: "🪴" },
];

/** A secção está ativa na própria página ou em qualquer subpágina. */
export function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
