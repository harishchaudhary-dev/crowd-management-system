import { StatCard } from '@/components/ui/StatCard';
import { ChartSkeleton, Empty, ErrorMessage } from '@/components/ui/States';
import { formatDwell, formatNumber } from '@/utils/format';
import { percentChange } from '@/utils/dates';
import { useSite } from '@/features/sites/SiteContext';
import { useDashboardData } from '../hooks/useDashboardData';
import { OccupancyChart } from '../components/OccupancyChart';
import { DemographicsChart } from '../components/DemographicsChart';
import { DemographicsPie } from '../components/DemographicsPie';
import { useRealtime } from '@/features/realtime/useRealtime';
import { AlertsPanel } from '@/features/realtime/AlertsPanel';

export default function DashboardPage() {
  const { siteId } = useSite();
  const { footfall, footfallPrev, dwell, dwellPrev, occupancy, demographics } = useDashboardData(siteId);
  const { liveOccupancy, alerts, connected } = useRealtime();

  // Fall back to latest timeseries value until a socket update arrives.
  const lastPoint = occupancy.data?.at(-1)?.count;
  const live = liveOccupancy ?? lastPoint;

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Overview</h1>
          <p className="muted">Live occupancy, footfall and visitor behaviour for today.</p>
        </div>
        <span className={`chip chip--lg ${connected ? 'chip--ok' : ''}`}>
          <span className={connected ? 'pulse' : 'dot dot--off'} />{connected ? 'Live' : 'Offline'}
        </span>
      </header>

      <section className="grid grid--3">
        <StatCard label="Live Occupancy" icon="users" tone="indigo" value={live != null ? formatNumber(live) : '—'} live={connected} loading={live == null && occupancy.isLoading} />
        <StatCard
          label="Today's Footfall"
          icon="footprints"
          tone="emerald"
          value={formatNumber(footfall.data ?? 0)}
          loading={footfall.isLoading}
          change={percentChange(footfall.data ?? 0, footfallPrev.data ?? 0)}
        />
        <StatCard
          label="Avg Dwell Time"
          icon="clock"
          tone="amber"
          value={formatDwell(dwell.data)}
          loading={dwell.isLoading}
          change={percentChange(dwell.data ?? 0, dwellPrev.data ?? 0)}
        />
      </section>

      <section className="grid grid--wide">
        <div className="card">
          <div className="card__head"><h3>Occupancy over time</h3></div>
          {occupancy.isLoading ? <ChartSkeleton /> : occupancy.isError ? <ErrorMessage onRetry={() => occupancy.refetch()} /> : occupancy.data?.length ? <OccupancyChart data={occupancy.data} /> : <Empty />}
        </div>
        <div className="card">
          <div className="card__head"><h3>Gender split</h3></div>
          {demographics.isLoading ? <ChartSkeleton /> : demographics.isError ? <ErrorMessage onRetry={() => demographics.refetch()} /> : demographics.data ? <DemographicsPie data={demographics.data.summary} /> : <Empty />}
        </div>
      </section>

      <section className="grid grid--wide">
        <div className="card">
          <div className="card__head"><h3>Demographics over time</h3></div>
          {demographics.isLoading ? <ChartSkeleton /> : demographics.isError ? <ErrorMessage onRetry={() => demographics.refetch()} /> : demographics.data?.series.length ? <DemographicsChart data={demographics.data.series} /> : <Empty />}
        </div>
        <AlertsPanel alerts={alerts} connected={connected} />
      </section>
    </>
  );
}
