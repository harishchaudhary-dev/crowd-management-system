/** Single source of truth for backend paths (relative to VITE_API_BASE_URL). */
export const ENDPOINTS = {
  login: '/auth/login',
  sites: '/sites',
  dwell: '/analytics/dwell',
  footfall: '/analytics/footfall',
  occupancy: '/analytics/occupancy',
  demographics: '/analytics/demographics',
  entryExit: '/analytics/entry-exit',
} as const;

/** Socket.IO event names. */
export const SOCKET_EVENTS = {
  alert: 'alert',
  liveOccupancy: 'live_occupancy',
} as const;
