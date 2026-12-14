export interface AlertEvent {
  id: string;
  action: 'entry' | 'exit' | string;
  zone: string;
  site: string;
  severity: string;
  receivedAt: number;
}
export interface LiveOccupancyEvent {
  zone?: string;
  floor?: string;
  count: number;
}
