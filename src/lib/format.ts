// Formatação pt-PT
const LOCALE = "pt-PT";

export function formatLongDate(date: Date) {
  const s = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" }).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long" }).format(date);
}

export function formatMonthYear(date: Date) {
  const s = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric" }).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1).replace(" de ", " ");
}

export function formatMonthShort(date: Date) {
  return new Intl.DateTimeFormat(LOCALE, { month: "short" }).format(date).replace(".", "").toUpperCase();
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
  return Math.max(0, (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth()));
}

export function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".", ",").replace(",0", "")} mil`;
  return String(n);
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}
