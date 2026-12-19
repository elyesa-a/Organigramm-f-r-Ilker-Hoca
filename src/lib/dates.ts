/** Datums-Hilfsfunktionen. Interne Speicherung als ISO-Datum (YYYY-MM-DD), Anzeige auf Türkisch. */

const pad = (n: number) => String(n).padStart(2, '0');

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function diffDays(fromISO: string, toISO: string): number {
  const ms = parseISODate(toISO).getTime() - parseISODate(fromISO).getTime();
  return Math.round(ms / 86_400_000);
}

const fmtLong = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' });
const fmtDayMonth = new Intl.DateTimeFormat('tr-TR', { weekday: 'short', day: 'numeric', month: 'long' });
const fmtMonthYear = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' });
const fmtDateTime = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const formatLong = (iso: string) => fmtLong.format(parseISODate(iso));
export const formatShort = (iso: string) => fmtShort.format(parseISODate(iso));
export const formatDayMonth = (iso: string) => fmtDayMonth.format(parseISODate(iso));
export const formatMonthYear = (d: Date) => fmtMonthYear.format(d);
export const formatDateTime = (isoTs: string) => fmtDateTime.format(new Date(isoTs));

/** „Bugün“, „Yarın“, „3 gün sonra“ … */
export function relativeDay(iso: string, base = todayISO()): string {
  const d = diffDays(base, iso);
  if (d === 0) return 'Bugün';
  if (d === 1) return 'Yarın';
  if (d === -1) return 'Dün';
  if (d > 1 && d < 7) return `${d} gün sonra`;
  if (d < -1 && d > -7) return `${-d} gün önce`;
  return formatShort(iso);
}

export function relativeTime(isoTs: string): string {
  const diffMin = Math.round((Date.now() - new Date(isoTs).getTime()) / 60_000);
  if (diffMin < 1) return 'az önce';
  if (diffMin < 60) return `${diffMin} dk önce`;
  const h = Math.round(diffMin / 60);
  if (h < 24) return `${h} saat önce`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} gün önce`;
  return formatDateTime(isoTs);
}

export const WEEKDAYS_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 11) return 'Günaydın';
  if (h < 17) return 'İyi günler';
  return 'İyi akşamlar';
}
