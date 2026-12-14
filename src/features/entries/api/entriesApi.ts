import { http } from '@/lib/http';
import { ENDPOINTS } from '@/config/endpoints';
import { env } from '@/config/env';
import { todayRange } from '@/utils/dates';
import { num, pick, toList, toMs, unwrap } from '@/utils/normalize';
import type { EntriesPage } from '../types';

export async function fetchEntries(page: number, pageSize: number): Promise<EntriesPage> {
  const range = todayRange();
  const { data } = await http.post(ENDPOINTS.entryExit, {
    fromUtc: range.fromUtc,
    toUtc: range.toUtc,
    page, // adjust to 0-based if Swagger requires
    pageSize,
    ...(env.siteId ? { siteId: env.siteId } : {}),
  });
  const body = unwrap(data);
  const records = toList(data).map((r, i) => {
    const entry = toMs(pick(r, ['entryTime', 'entryUtc', 'entry', 'inTime']));
    const exit = toMs(pick(r, ['exitTime', 'exitUtc', 'exit', 'outTime']));
    const dwellRaw = pick(r, ['dwellMinutes', 'dwellTime', 'dwell']);
    return {
      id: String(pick(r, ['id', '_id', 'visitId']) ?? `${page}-${i}`),
      name: String(pick(r, ['name', 'visitorName', 'personName']) ?? 'Unknown'),
      gender: String(pick(r, ['gender', 'sex']) ?? '—'),
      entryTime: entry,
      exitTime: exit,
      dwellMinutes: dwellRaw != null ? num(dwellRaw) : entry && exit ? (exit - entry) / 60000 : null,
    };
  });
  const total = num(pick(body, ['total', 'totalCount', 'totalElements']), records.length);
  const totalPages = num(pick(body, ['totalPages']), Math.max(1, Math.ceil(total / pageSize)));
  return { records, total, page, pageSize, totalPages };
}
