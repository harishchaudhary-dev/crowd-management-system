/** Defensive helpers: the Swagger contract is authoritative; adjust mappers if it differs. */
export const pick = (obj: any, keys: string[]): any => {
  for (const k of keys) if (obj?.[k] !== undefined && obj[k] !== null) return obj[k];
  return undefined;
};
export const num = (v: unknown, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
export const unwrap = (data: any): any => (data && typeof data === 'object' && 'data' in data ? data.data : data);
export const toList = (data: any, keys: string[] = ['items', 'records', 'content', 'results', 'entries', 'series', 'buckets']): any[] => {
  const d = unwrap(data);
  if (Array.isArray(d)) return d;
  const found = pick(d, keys);
  return Array.isArray(found) ? found : [];
};
export const toMs = (v: unknown): number | null => {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return v < 1e12 ? v * 1000 : v;
  const t = Date.parse(String(v));
  return Number.isNaN(t) ? null : t;
};
