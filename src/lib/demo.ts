import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';

/**
 * Demo mode (VITE_DEMO=true): serves generated data entirely in the browser so the UI can be
 * shown without backend access. Never enabled by default.
 */
const HOUR = 3_600_000;
const wave = (t: number, base: number, amp: number) => Math.round(base + amp * Math.sin(t / HOUR / 3));

const NAMES = ['Aarav', 'Diya', 'Rohan', 'Meera', 'Kabir', 'Anaya', 'Vivaan', 'Isha', 'Arjun', 'Sara'];
const ENTRIES = Array.from({ length: 87 }, (_, i) => {
  const exit = Date.now() - i * 7 * 60_000;
  const dwell = 5 + ((i * 7) % 40);
  return {
    id: String(i + 1),
    personName: `${NAMES[i % NAMES.length]} ${i + 1}`,
    zoneName: ['Lobby', 'Food Court', 'Gate A'][i % 3],
    gender: i % 2 ? 'Female' : 'Male',
    entryUtc: new Date(exit - dwell * 60_000).toISOString(),
    exitUtc: i === 0 || i === 3 ? null : new Date(exit).toISOString(),
    dwellMinutes: dwell,
  };
});

function hourly(body: any, fn: (t: number) => object) {
  const to = Math.min(Number(body?.toUtc) || Date.now(), Date.now());
  const from = Number(body?.fromUtc) || to - 24 * HOUR;
  const out: object[] = [];
  for (let t = Math.floor(from / HOUR) * HOUR; t <= to; t += HOUR) out.push({ time: t, ...fn(t) });
  return out;
}

function route(path: string, body: any): { status: number; data: unknown } {
  if (path.includes('/auth/login')) {
    return body?.email && body?.password
      ? { status: 200, data: { token: `demo-${Date.now()}` } }
      : { status: 400, data: { message: 'Email and password are required' } };
  }
  if (path.endsWith('/sites')) return { status: 200, data: [{ siteId: 'demo-site-1', name: 'Dubai Mall', city: 'Dubai', country: 'UAE', timezone: 'Asia/Dubai' }, { siteId: 'demo-site-2', name: 'San Francisco Airport', city: 'San Francisco', country: 'USA', timezone: 'America/Los_Angeles' }] };
  if (path.includes('/analytics/footfall')) return { status: 200, data: { footfall: 1840 } };
  if (path.includes('/analytics/dwell')) return { status: 200, data: { avgDwellMinutes: 17.5 } };
  if (path.includes('/analytics/occupancy')) return { status: 200, data: { data: hourly(body, (t) => ({ count: wave(t, 120, 80) })) } };
  if (path.includes('/analytics/demographics')) {
    return { status: 200, data: { data: hourly(body, (t) => ({ male: wave(t, 60, 30), female: wave(t, 50, 25) })) } };
  }
  if (path.includes('/analytics/entry-exit')) {
    const page = Number(body?.pageNumber ?? 1);
    const size = Number(body?.pageSize ?? 10);
    const start = Math.max(0, (page - 1) * size);
    return { status: 200, data: { records: ENTRIES.slice(start, start + size), totalRecords: ENTRIES.length, totalPages: Math.ceil(ENTRIES.length / size) } };
  }
  return { status: 404, data: { message: 'Not found' } };
}

export const demoAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  await new Promise((r) => setTimeout(r, 250));
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data;
  const { status, data } = route(config.url ?? '', body);
  const response = { data, status, statusText: String(status), headers: {}, config };
  if (status >= 400) {
    const err: any = new Error(`Request failed with status code ${status}`);
    err.isAxiosError = true;
    err.config = config;
    err.response = response;
    throw err;
  }
  return response;
};

/** Emits fake live_occupancy / alert events, mirroring the Socket.IO feed. Returns a cleanup function. */
export function startDemoFeed(onOccupancy: (count: number) => void, onAlert: (payload: object) => void) {
  let live = 120;
  const a = setInterval(() => {
    live = Math.max(0, live + Math.round((Math.random() - 0.5) * 10));
    onOccupancy(live);
  }, 2000);
  const b = setInterval(() => {
    const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
    onAlert({ action: pick(['entry', 'exit']), zone: pick(['Lobby', 'Food Court', 'Gate A']), site: 'Main Mall', severity: pick(['info', 'warning', 'critical']) });
  }, 5000);
  return () => { clearInterval(a); clearInterval(b); };
}
