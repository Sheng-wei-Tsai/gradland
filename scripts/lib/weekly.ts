/**
 * Pure selection rules for the content jobs that run once a week. Each run has
 * to cover the whole week, not only what was published that day.
 */

export const WEEK_DAYS = 7;
const DAY = 86_400_000;

/** True when `published` falls in the `days` before `now`. Undated items are out: they would come back every week. */
export function isWithinDays(published: string | null | undefined, days = WEEK_DAYS, now = new Date()): boolean {
  if (!published) return false;
  const age = now.getTime() - Date.parse(published);
  return age >= 0 && age <= days * DAY;       // NaN fails both comparisons
}

/**
 * Up to `max` items, taking the newest from each group in turn, so one busy
 * company at the end of the week can't push out everyone else's news.
 */
export function pickAcrossGroups<T>(items: T[], max: number, group: (t: T) => string, date: (t: T) => string): T[] {
  const queues = new Map<string, T[]>();
  for (const item of [...items].sort((a, b) => Date.parse(date(b)) - Date.parse(date(a)))) {
    const queue = queues.get(group(item));
    if (queue) queue.push(item); else queues.set(group(item), [item]);
  }
  const picked: T[] = [];
  while (picked.length < max && [...queues.values()].some(q => q.length > 0)) {
    for (const queue of queues.values()) {
      const next = queue.shift();
      if (next && picked.length < max) picked.push(next);
    }
  }
  return picked;
}

/** ISO week label such as "2026-W52", the format Hugging Face's daily papers API takes. */
export function isoWeek(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));       // the Thursday decides the year
  const week = Math.ceil(((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / DAY + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** Links already used as headings in recent digests: "## 1. [Title](https://…)". */
export function digestLinks(markdown: string): string[] {
  return [...markdown.matchAll(/^## \d+\. \[.*\]\((\S+)\)\s*$/gm)].map(m => m[1]);
}
