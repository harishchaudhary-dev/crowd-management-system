import { Icon } from './Icon';

export const Skeleton = ({ height = 16, width = '100%' }: { height?: number | string; width?: number | string }) => (
  <span className="skeleton" style={{ height, width }} aria-hidden="true" />
);

export const ChartSkeleton = () => (
  <div className="chart-skeleton" role="status" aria-label="Loading chart">
    {[40, 65, 50, 80, 60, 90, 55, 70, 45, 75].map((h, i) => (
      <span key={i} className="skeleton" style={{ height: `${h}%` }} />
    ))}
  </div>
);

export const Loading = ({ text = 'Loading…' }: { text?: string }) => (
  <div className="state" role="status"><span className="spinner" />{text}</div>
);

export const ErrorMessage = ({ text = 'Failed to load data.', onRetry }: { text?: string; onRetry?: () => void }) => (
  <div className="state state--error" role="alert">
    <Icon name="alert" size={22} />
    <span>{text}</span>
    {onRetry && <button className="btn btn--ghost btn--sm" onClick={onRetry}>Try again</button>}
  </div>
);

export const Empty = ({ text = 'No data available.' }: { text?: string }) => (
  <div className="state"><Icon name="inbox" size={22} /><span>{text}</span></div>
);
