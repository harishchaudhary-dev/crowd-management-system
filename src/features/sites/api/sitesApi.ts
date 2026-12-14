import { http } from '@/lib/http';
import { ENDPOINTS } from '@/config/endpoints';
import { pick, unwrap } from '@/utils/normalize';

export interface Site {
  siteId: string;
  name: string;
  city?: string;
  country?: string;
  timezone?: string;
}

export async function fetchSites(): Promise<Site[]> {
  const { data } = await http.get(ENDPOINTS.sites);
  const list = unwrap(data);
  return (Array.isArray(list) ? list : []).map((s: any) => ({
    siteId: String(pick(s, ['siteId', 'id'])),
    name: String(pick(s, ['name']) ?? 'Site'),
    city: pick(s, ['city']),
    country: pick(s, ['country']),
    timezone: pick(s, ['timezone']),
  }));
}
