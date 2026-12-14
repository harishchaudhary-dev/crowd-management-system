import { http } from '@/lib/http';
import { ENDPOINTS } from '@/config/endpoints';
import { pick, unwrap } from '@/utils/normalize';

export interface LoginPayload {
  email: string;
  password: string;
}

export async function login(payload: LoginPayload): Promise<string> {
  const { data } = await http.post(ENDPOINTS.login, payload);
  const body = unwrap(data);
  const token = pick(body, ['token', 'accessToken', 'access_token', 'jwt']) ?? pick(data, ['token', 'accessToken', 'access_token']);
  if (!token) throw new Error('Login response did not include a token');
  return String(token);
}
