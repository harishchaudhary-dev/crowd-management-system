import { formatTime } from '@/utils/format';

interface Props {
  active?: boolean;
  label?: number | string;
  payload?: { name: string; value: number; color?: string; stroke?: string }[];
}

export function ChartTooltip({ active, label, payload }: Props) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tooltip">
      <div className="tooltip__title">{formatTime(Number(label))}</div>
      {payload.map((p) => (
        <div key={p.name} className="tooltip__row">
          <span className="swatch" style={{ background: p.color ?? p.stroke }} />
          {p.name}<b>{p.value.toLocaleString()}</b>
        </div>
      ))}
    </div>
  );
}
