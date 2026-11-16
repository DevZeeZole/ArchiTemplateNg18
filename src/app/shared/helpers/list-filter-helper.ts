// Quick date ranges used by the ERP list page toolbars (shared/styles/_list-page.scss).
export type QuickDateRangeKey = 'today' | 'last7' | 'month' | 'all';

export const QUICK_DATE_RANGES: { key: QuickDateRangeKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'last7', label: 'Last 7 days' },
  { key: 'month', label: 'This month' },
  { key: 'all', label: 'All dates' },
];

// [from, to] for a quick range; 'all' → [null, null] (the list APIs read a missing date as "NONE")
export function getQuickDateRange(key: QuickDateRangeKey): [Date | null, Date | null] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  switch (key) {
    case 'today':
      return [today, today];
    case 'last7': {
      const from = new Date(today);
      from.setDate(from.getDate() - 6);
      return [from, today];
    }
    case 'month':
      return [new Date(today.getFullYear(), today.getMonth(), 1), today];
    default:
      return [null, null];
  }
}

// which quick range (if any) the current from/to matches → highlights its chip
export function matchQuickDateRange(from: Date | null, to: Date | null): QuickDateRangeKey | null {
  const sameDay = (a: Date | null, b: Date | null) =>
    (!a && !b) || (!!a && !!b && new Date(a).toDateString() === new Date(b).toDateString());
  return QUICK_DATE_RANGES
    .map(x => x.key)
    .find(key => {
      const [rangeFrom, rangeTo] = getQuickDateRange(key);
      return sameDay(from, rangeFrom) && sameDay(to, rangeTo);
    }) ?? null;
}

export function initials(name: string): string {
  return (name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('') || '?';
}
