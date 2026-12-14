import { http } from '@/lib/http';
import { ENDPOINTS } from '@/config/endpoints';
import { todayRange } from '@/utils/dates';
import { num, pick, toList, toMs, unwrap } from '@/utils/normalize';
import type { EntriesPage } from '../types';

export async function fetchEntries(siteId: string, page: number, pageSize: number): Promise<EntriesPage> {
  const range = todayRange();
  const { data } = await http.post(ENDPOINTS.entryExit, {
    siteId,
    fromUtc: range.fromUtc,
    toUtc: range.toUtc,
    pageNumber: page, // 1-based per Swagger
    pageSize,
  });
  const body = unwrap(data);
  const records = toList(data).map((r, i) => {
    const entry = toMs(pick(r, ['entryTime', 'entryUtc', 'entry', 'inTime']));
    const exit = toMs(pick(r, ['exitTime', 'exitUtc', 'exit', 'outTime']));
    const dwellRaw = pick(r, ['dwellMinutes', 'dwellTime', 'dwell']);
    return {
      id: `${pick(r, ['personId', 'id', '_id', 'visitId']) ?? ''}-${entry ?? ''}-${page}-${i}`,
      name: String(pick(r, ['name', 'visitorName', 'personName']) ?? 'Unknown'),
      zone: String(pick(r, ['zoneName', 'zone']) ?? '—'),
      gender: String(pick(r, ['gender', 'sex']) ?? '—'),
      entryTime: entry,
      exitTime: exit,
      dwellMinutes: dwellRaw != null ? num(dwellRaw) : entry && exit ? (exit - entry) / 60000 : null,
    };
  });
  const total = num(pick(body, ['totalRecords', 'total', 'totalCount', 'totalElements']), records.length);
  const totalPages = num(pick(body, ['totalPages']), Math.max(1, Math.ceil(total / pageSize)));
  return { records, total, page, pageSize, totalPages };
}
