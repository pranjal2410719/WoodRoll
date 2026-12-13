/** Date helpers — everything works on local yyyy-mm-dd ISO strings. */

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): string {
  return toISO(new Date());
}

export function addDaysISO(iso: string, days: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

export function isToday(iso: string): boolean {
  return iso === todayISO();
}

export function isFuture(iso: string): boolean {
  return iso > todayISO();
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAYS_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "Fri, 12 Sep" */
export function fmtDay(iso: string): string {
  const d = fromISO(iso);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** "Friday, 12 September 2025" */
export function fmtFull(iso: string): string {
  const d = fromISO(iso);
  return `${DAYS_FULL[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function dayName(iso: string): string {
  return DAYS[fromISO(iso).getDay()];
}

export function monthShort(iso: string): string {
  return MONTHS[fromISO(iso).getMonth()];
}

export function dayNum(iso: string): number {
  return fromISO(iso).getDate();
}

export function relativeLabel(iso: string): string {
  const t = todayISO();
  if (iso === t) return "Today";
  if (iso === addDaysISO(t, -1)) return "Yesterday";
  if (iso === addDaysISO(t, 1)) return "Tomorrow";
  return fmtDay(iso);
}

/**
 * Build GitHub-style week columns (Mon–Sun rows) covering the last
 * `weeks` weeks, ending with the current week.
 */
export function buildWeeks(weeks: number): string[][] {
  const today = new Date();
  // Monday of the current week
  const dow = (today.getDay() + 6) % 7; // Mon = 0
  const thisMonday = new Date(today);
  thisMonday.setDate(today.getDate() - dow);
  const start = new Date(thisMonday);
  start.setDate(thisMonday.getDate() - (weeks - 1) * 7);

  const cols: string[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: string[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      col.push(toISO(date));
    }
    cols.push(col);
  }
  return cols;
}
