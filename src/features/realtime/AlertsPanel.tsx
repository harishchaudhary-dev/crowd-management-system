import { formatTime } from '@/utils/format';
import { Icon } from '@/components/ui/Icon';
import type { AlertEvent } from './types';

export function AlertsPanel({ alerts, connected }: { alerts: AlertEvent[]; connected: boolean }) {
  return (
    <section className="card">
      <div className="card__head">
        <h3>Live alerts</h3>
        <span className={`chip ${connected ? 'chip--ok' : ''}`}>{connected ? 'Connected' : 'Disconnected'}</span>
      </div>
      {alerts.length === 0 ? (
        <div className="state"><Icon name="bell" size={22} /><span>Waiting for activity…</span></div>
      ) : (
        <ul className="alerts">
          {alerts.map((a) => (
            <li key={a.id} className="alerts__item">
              <span className={`alerts__icon sev-${a.severity.toLowerCase()}`}>
                <Icon name={a.action.toLowerCase() === 'exit' ? 'arrowDown' : 'arrowUp'} size={14} />
              </span>
              <div className="alerts__body">
                <strong>{a.action.toLowerCase() === 'exit' ? 'Exit' : 'Entry'} · {a.zone}</strong>
                <span className="muted">{a.site}</span>
              </div>
              <div className="alerts__meta">
                <span className={`chip sev-${a.severity.toLowerCase()}`}>{a.severity}</span>
                <span className="muted">{formatTime(a.receivedAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
