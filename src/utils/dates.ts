export interface DateRange {
  fromUtc: number;
  toUtc: number;
}

export function todayRange(now = new Date()): DateRange {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return { fromUtc: start.getTime(), toUtc: now.getTime() };
}

export function yesterdayRange(now = new Date()): DateRange {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const prevStart = new Date(start.getTime() - 86_400_000);
  // same elapsed time window yesterday, for fair "vs yesterday" comparison
  return { fromUtc: prevStart.getTime(), toUtc: prevStart.getTime() + (now.getTime() - start.getTime()) };
}

export function percentChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return ((current - previous) / previous) * 100;
}
