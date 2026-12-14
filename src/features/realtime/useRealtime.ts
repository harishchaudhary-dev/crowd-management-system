import { useEffect, useState } from 'react';
import { getSocket } from '@/lib/socket';
import { SOCKET_EVENTS } from '@/config/endpoints';
import { env } from '@/config/env';
import { startDemoFeed } from '@/lib/demo';
import { num, pick } from '@/utils/normalize';
import type { AlertEvent } from './types';

const MAX_ALERTS = 20;

/** Subscribes to Socket.IO for live occupancy + alerts; no API polling. */
export function useRealtime() {
  const [liveOccupancy, setLiveOccupancy] = useState<number | null>(null);
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onOccupancy = (p: any) => {
      const value = typeof p === 'number' ? p : pick(p, ['count', 'occupancy', 'total', 'value']);
      if (value !== undefined) setLiveOccupancy(num(value));
    };
    const onAlert = (p: any) =>
      setAlerts((prev) =>
        [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            action: String(pick(p, ['action', 'type', 'event']) ?? 'entry'),
            zone: String(pick(p, ['zone', 'zoneName']) ?? '—'),
            site: String(pick(p, ['site', 'siteName']) ?? '—'),
            severity: String(pick(p, ['severity', 'level']) ?? 'info'),
            receivedAt: Date.now(),
          },
          ...prev,
        ].slice(0, MAX_ALERTS),
      );

    if (env.demo) {
      setConnected(true);
      return startDemoFeed((n) => onOccupancy(n), onAlert);
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on(SOCKET_EVENTS.liveOccupancy, onOccupancy);
    socket.on(SOCKET_EVENTS.alert, onAlert);
    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off(SOCKET_EVENTS.liveOccupancy, onOccupancy);
      socket.off(SOCKET_EVENTS.alert, onAlert);
    };
  }, []);

  return { liveOccupancy, alerts, connected };
}
