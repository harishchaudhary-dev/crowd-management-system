import { Icon, type IconName } from './Icon';
import { Skeleton } from './States';

interface Props {
  label: string;
  value: string;
  icon: IconName;
  tone?: 'indigo' | 'emerald' | 'amber';
  change?: number | null;
  compareLabel?: string;
  loading?: boolean;
  live?: boolean;
}

export function StatCard({ label, value, icon, tone = 'indigo', change, compareLabel = 'vs yesterday', loading, live }: Props) {
  return (
    <article className="card stat">
      <div className="stat__top">
        <span className="stat__label">
          {label}
          {live && <span className="pulse" title="Live" />}
        </span>
        <span className={`stat__icon tone-${tone}`}><Icon name={icon} /></span>
      </div>
      {loading ? <Skeleton height={36} width="55%" /> : <strong className="stat__value">{value}</strong>}
      <div className="stat__foot">
        {loading ? (
          <Skeleton height={14} width="70%" />
        ) : change != null ? (
          <>
            <span className={`trend ${change >= 0 ? 'up' : 'down'}`}>
              <Icon name={change >= 0 ? 'arrowUp' : 'arrowDown'} size={12} />
              {Math.abs(change).toFixed(0)}%
            </span>
            <span className="muted">{compareLabel}</span>
          </>
        ) : (
          <span className="muted">{live ? 'Updating in real time' : 'No comparison data'}</span>
        )}
      </div>
    </article>
  );
}
