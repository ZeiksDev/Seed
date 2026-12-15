import "server-only";
import { INTERESTS, getInterest, getQuickActivities } from "@/lib/content";

/** Atividade rápida pronta a mostrar (texto já preenchido com o nome do interesse). */
export type ActivityOption = {
  key: string;
  interestSlug: string;
  interestName: string;
  interestEmoji: string;
  title: string;
  shortTitle: string;
  description: string;
  emojis: string[];
  minutes: number;
};

type UserInterestRef = { interestSlug: string; customName: string | null };

const UNIVERSAL_PREFIX = "universal.";

function toOption(slug: string, customName: string | null): ActivityOption[] {
  const interest = getInterest(slug, customName);
  return getQuickActivities(slug, customName).map((a) => ({
    key: a.key,
    interestSlug: slug,
    interestName: interest.name,
    interestEmoji: interest.emoji,
    title: a.title,
    shortTitle: a.shortTitle,
    description: a.description,
    emojis: a.emojis.split(/\s+/).filter(Boolean).slice(0, 4),
    minutes: Math.max(1, Math.min(30, Math.round(a.minutes))),
  }));
}

/** Intercala listas (uma de cada interesse à vez) para dar variedade ao rodar. */
function interleave<T>(lists: T[][]): T[] {
  const out: T[] = [];
  const max = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < max; i++) {
    for (const l of lists) if (l[i]) out.push(l[i]!);
  }
  return out;
}

/**
 * Atividades dos interesses da pessoa (intercaladas) e atividades de outras áreas do catálogo.
 * As atividades universais só aparecem associadas a um interesse da pessoa.
 */
export function buildActivityPools(interests: UserInterestRef[]) {
  const mineSlugs = new Set(interests.map((i) => i.interestSlug));
  const own = interleave(interests.map((i) => toOption(i.interestSlug, i.customName)));
  const others = interleave(
    INTERESTS.filter((i) => !mineSlugs.has(i.slug)).map((i) => toOption(i.slug, null).filter((a) => !a.key.startsWith(UNIVERSAL_PREFIX))),
  );
  // Sem interesses (caso raro): usa o catálogo como lista principal.
  if (own.length === 0) {
    const fallback = interleave(INTERESTS.map((i) => toOption(i.slug, null).filter((a) => !a.key.startsWith(UNIVERSAL_PREFIX))));
    return { own: fallback, others: [] as ActivityOption[] };
  }
  return { own, others };
}

/** Procura uma atividade por chave (e área, para as universais). */
export function findActivity(pools: { own: ActivityOption[]; others: ActivityOption[] }, key: string, area?: string | null) {
  const match = (a: ActivityOption) => a.key === key && (!area || a.interestSlug === area);
  return pools.own.find(match) ?? pools.others.find(match) ?? null;
}

/** URL de uma atividade concreta. */
export function activityHref(a: ActivityOption) {
  const params = new URLSearchParams({ atividade: a.key });
  if (a.key.startsWith(UNIVERSAL_PREFIX)) params.set("area", a.interestSlug);
  return `/comecar?${params.toString()}`;
}

/** Duas sugestões de outras áreas (primeiro os outros interesses da pessoa, depois o catálogo). */
export function otherAreaSuggestions(
  pools: { own: ActivityOption[]; others: ActivityOption[] },
  current: ActivityOption,
  rotate: number,
  count = 2,
) {
  const picked: ActivityOption[] = [];
  const usedAreas = new Set([current.interestSlug]);
  const firstPerArea = (list: ActivityOption[]) => {
    const byArea = new Map<string, ActivityOption[]>();
    for (const a of list) {
      if (usedAreas.has(a.interestSlug)) continue;
      byArea.set(a.interestSlug, [...(byArea.get(a.interestSlug) ?? []), a]);
    }
    return [...byArea.values()].map((l) => l[Math.abs(rotate) % l.length]!);
  };
  for (const list of [pools.own, pools.others]) {
    const candidates = firstPerArea(list);
    const offset = candidates.length > 0 ? Math.abs(rotate) % candidates.length : 0;
    const rotated = [...candidates.slice(offset), ...candidates.slice(0, offset)];
    for (const a of rotated) {
      if (picked.length >= count) break;
      if (usedAreas.has(a.interestSlug)) continue;
      picked.push(a);
      usedAreas.add(a.interestSlug);
    }
  }
  return picked;
}
