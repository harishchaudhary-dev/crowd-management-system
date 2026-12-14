import { Icon } from './Icon';

interface Props {
  page: number;
  totalPages: number;
  total?: number;
  pageSize?: number;
  onChange: (page: number) => void;
}

function windowed(page: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, page - 1, page, page + 1]);
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}

export function Pagination({ page, totalPages, total, pageSize, onChange }: Props) {
  const from = total && pageSize ? (page - 1) * pageSize + 1 : null;
  const to = total && pageSize ? Math.min(page * pageSize, total) : null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <span className="muted">
        {from != null && to != null ? <>Showing <b>{from}–{to}</b> of <b>{total}</b></> : <>Page {page} of {totalPages}</>}
      </span>
      <div className="pagination__pages">
        <button className="icon-btn" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
          <Icon name="left" />
        </button>
        {windowed(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="muted">…</span>
          ) : (
            <button key={p} className={`page-btn ${p === page ? 'is-active' : ''}`} aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)}>
              {p}
            </button>
          ),
        )}
        <button className="icon-btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Next page">
          <Icon name="right" />
        </button>
      </div>
    </nav>
  );
}
