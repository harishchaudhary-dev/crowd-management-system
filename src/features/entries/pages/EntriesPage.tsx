import { useState } from 'react';
import { useSite } from '@/features/sites/SiteContext';
import { useEntries } from '../hooks/useEntries';
import { Pagination } from '@/components/ui/Pagination';
import { Empty, ErrorMessage, Skeleton } from '@/components/ui/States';
import { formatDateTime, formatDwell } from '@/utils/format';

const PAGE_SIZE = 10;
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join('') || '?';

export default function EntriesPage() {
  const [page, setPage] = useState(1);
  const { siteId, isError: sitesError, refetch: refetchSites } = useSite();
  const { data, isLoading, isError, isFetching, refetch } = useEntries(siteId, page, PAGE_SIZE);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Crowd Entries</h1>
          <p className="muted">Visit-level entry and exit records with dwell time.</p>
        </div>
        {isFetching && !isLoading && <span className="chip"><span className="spinner" />Updating</span>}
      </header>

      <section className="card card--flush">
        {sitesError ? (
          <ErrorMessage text="Could not load sites." onRetry={refetchSites} />
        ) : isError ? (
          <ErrorMessage onRetry={() => refetch()} />
        ) : !isLoading && !data?.records.length ? (
          <Empty text="No entries found." />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Visitor</th><th>Zone</th><th>Gender</th><th>Entry time</th><th>Exit time</th><th>Dwell time</th></tr>
                </thead>
                <tbody>
                  {isLoading
                    ? Array.from({ length: PAGE_SIZE }, (_, i) => (
                        <tr key={i}>{Array.from({ length: 6 }, (_, j) => <td key={j}><Skeleton height={14} width={j === 0 ? '70%' : '55%'} /></td>)}</tr>
                      ))
                    : data!.records.map((r) => (
                        <tr key={r.id}>
                          <td>
                            <div className="person">
                              <span className="avatar">{initials(r.name)}</span>
                              <span>{r.name}</span>
                            </div>
                          </td>
                          <td>{r.zone}</td>
                          <td><span className={`chip chip--${r.gender.toLowerCase() === 'female' ? 'female' : r.gender.toLowerCase() === 'male' ? 'male' : 'neutral'}`}>{r.gender}</span></td>
                          <td>{formatDateTime(r.entryTime)}</td>
                          <td>{r.exitTime ? formatDateTime(r.exitTime) : <span className="chip chip--ok"><span className="pulse" />Inside</span>}</td>
                          <td className="num">{formatDwell(r.dwellMinutes)}</td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
            {data && <Pagination page={page} totalPages={data.totalPages} total={data.total} pageSize={data.pageSize} onChange={setPage} />}
          </>
        )}
      </section>
    </>
  );
}
