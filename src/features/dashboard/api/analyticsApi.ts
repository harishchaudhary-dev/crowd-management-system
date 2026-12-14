import { http } from '@/lib/http';
import { ENDPOINTS } from '@/config/endpoints';
import { env } from '@/config/env';
import type { DateRange } from '@/utils/dates';
import { num, pick, toList, toMs, unwrap } from '@/utils/normalize';
import type { DemographicsResult, OccupancyPoint } from '../types';

/** One place to adapt request bodies to the Swagger contract. */
export const buildPayload = (range: DateRange) => ({
  fromUtc: range.fromUtc,
  toUtc: range.toUtc,
  ...(env.siteId ? { siteId: env.siteId } : {}),
});

const scalar = (data: any, keys: string[]) => {
  const d = unwrap(data);
  return typeof d === 'number' ? d : num(pick(d, keys));
};

export async function fetchFootfall(range: DateRange): Promise<number> {
  const { data } = await http.post(ENDPOINTS.footfall, buildPayload(range));
  return scalar(data, ['footfall', 'count', 'total', 'value']);
}

/** Returns average dwell time in minutes. */
export async function fetchDwell(range: DateRange): Promise<number> {
  const { data } = await http.post(ENDPOINTS.dwell, buildPayload(range));
  return scalar(data, ['avgDwellMinutes', 'averageDwellTime', 'avgDwell', 'dwell', 'value']);
}

export async function fetchOccupancy(range: DateRange): Promise<OccupancyPoint[]> {
  const { data } = await http.post(ENDPOINTS.occupancy, buildPayload(range));
  return toList(data)
    .map((r) => ({
      time: toMs(pick(r, ['time', 'timestamp', 'ts', 'bucket', 'hour'])) ?? 0,
      count: num(pick(r, ['count', 'occupancy', 'avg', 'value', 'total'])),
    }))
    .filter((p) => p.time)
    .sort((a, b) => a.time - b.time);
}

export async function fetchDemographics(range: DateRange): Promise<DemographicsResult> {
  const { data } = await http.post(ENDPOINTS.demographics, buildPayload(range));
  const series = toList(data)
    .map((r) => ({
      time: toMs(pick(r, ['time', 'timestamp', 'ts', 'bucket', 'hour'])) ?? 0,
      male: num(pick(r, ['male', 'Male', 'males'])),
      female: num(pick(r, ['female', 'Female', 'females'])),
    }))
    .filter((p) => p.time)
    .sort((a, b) => a.time - b.time);

  const d = unwrap(data);
  const summary = {
    male: num(pick(d, ['male', 'totalMale']), series.reduce((s, p) => s + p.male, 0)),
    female: num(pick(d, ['female', 'totalFemale']), series.reduce((s, p) => s + p.female, 0)),
  };
  return { series, summary };
}
