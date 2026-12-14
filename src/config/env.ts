const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://hiring-dev.internal.kloudspot.com/api';

export const env = {
  apiBaseUrl: API_BASE_URL,
  socketUrl: import.meta.env.VITE_SOCKET_URL ?? new URL(API_BASE_URL).origin,
  demo: import.meta.env.VITE_DEMO === 'true',
  siteId: (import.meta.env.VITE_SITE_ID as string | undefined) || undefined,
} as const;
