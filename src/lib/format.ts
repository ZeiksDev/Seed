// Formatação pt-PT
const LOCALE = "pt-PT";

/**
 * Fuso horário do calendário da app. O servidor corre em UTC; sem isto, o que se faz em Lisboa
 * entre as 00:00 e a 01:00 (hora de verão) contava para o dia/mês anterior.
 */
export const TIME_ZONE = "Europe/Lisbon";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
  hourCycle: "h23",
});

/** Ano, mês (1-12), dia e hora de um instante no calendário de Lisboa. */
export function calendarParts(date: Date) {
  const parts = partsFormatter.formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    hour: value("hour") % 24,
    minute: value("minute"),
    second: value("second"),
  };
}

/** Diferença (ms) entre a hora de Lisboa e UTC nesse instante (0 no inverno, +1 h no verão). */
function zoneOffset(date: Date) {
  const p = calendarParts(date);
  const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUTC - (date.getTime() - date.getMilliseconds());
}

/**
 * Instante em que começa o mês `month` (1-12) de `year` no calendário de Lisboa (00:00 do dia 1).
 * `month` pode sair de 1-12 (ex.: 0 = dezembro do ano anterior, 13 = janeiro do seguinte).
 */
export function monthStart(year: number, month: number) {
  const naive = Date.UTC(year, month - 1, 1);
  const first = naive - zoneOffset(new Date(naive));
  // Repete com o desvio do próprio resultado (caso a mudança de hora caia entre os dois).
  return new Date(naive - zoneOffset(new Date(first)));
}

/**
 * Instante correspondente a `hour:minute` do dia `day` do mês `month` (1-12) de `year`, no calendário
 * de Lisboa. Valores fora do intervalo são normalizados (ex.: dia 32 = dia 1 do mês seguinte).
 */
export function zonedDate(year: number, month: number, day: number, hour = 0, minute = 0) {
  const naive = Date.UTC(year, month - 1, day, hour, minute);
  const first = naive - zoneOffset(new Date(naive));
  return new Date(naive - zoneOffset(new Date(first)));
}

/** Meia-noite (em Lisboa) do dia que contém `date`. */
export function startOfDay(date: Date) {
  const { year, month, day } = calendarParts(date);
  return zonedDate(year, month, day);
}

/** Dia de `date` no calendário de Lisboa, como "AAAA-MM-DD". */
export function dateKey(date: Date) {
  const { year, month, day } = calendarParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Soma dias de calendário (em Lisboa), mantendo a hora local mesmo com mudança de hora pelo meio. */
export function addDays(date: Date, days: number) {
  const p = calendarParts(date);
  return zonedDate(p.year, p.month, p.day + days, p.hour, p.minute);
}

/** Soma meses de calendário (em Lisboa). */
export function addMonths(date: Date, months: number) {
  const p = calendarParts(date);
  return zonedDate(p.year, p.month + months, p.day, p.hour, p.minute);
}

/** Início do mês (em Lisboa) que contém `date`. */
export function startOfMonth(date: Date) {
  const { year, month } = calendarParts(date);
  return monthStart(year, month);
}

export function formatLongDate(date: Date) {
  const s = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long", timeZone: TIME_ZONE }).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", timeZone: TIME_ZONE }).format(date);
}

export function formatMonthYear(date: Date) {
  const s = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric", timeZone: TIME_ZONE }).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1).replace(" de ", " ");
}

export function formatMonthShort(date: Date) {
  return new Intl.DateTimeFormat(LOCALE, { month: "short", timeZone: TIME_ZONE }).format(date).replace(".", "").toUpperCase();
}

export function timeAgo(date: Date, now = new Date()) {
  const diff = Math.max(0, now.getTime() - date.getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `há ${d} ${d === 1 ? "dia" : "dias"}`;
  if (d < 30) {
    const w = Math.floor(d / 7);
    return `há ${w} ${w === 1 ? "semana" : "semanas"}`;
  }
  return formatDate(date);
}

export function monthsBetween(from: Date, to = new Date()) {
  const a = calendarParts(from);
  const b = calendarParts(to);
  return Math.max(0, (b.year - a.year) * 12 + (b.month - a.month));
}

export function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".", ",").replace(",0", "")} mil`;
  return String(n);
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}
