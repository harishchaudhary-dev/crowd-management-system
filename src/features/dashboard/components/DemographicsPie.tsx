import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import type { DemographicsSummary } from '../types';

export function DemographicsPie({ data }: { data: DemographicsSummary }) {
  const total = data.male + data.female;
  const rows = [
    { name: 'Male', value: data.male, color: 'var(--c-male)' },
    { name: 'Female', value: data.female, color: 'var(--c-female)' },
  ];
  return (
    <div className="donut">
      <div className="donut__chart">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={rows} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={3} cornerRadius={6} stroke="none">
              {rows.map((r) => <Cell key={r.name} fill={r.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="donut__center"><strong>{total.toLocaleString()}</strong><span>Total</span></div>
      </div>
      <ul className="legend">
        {rows.map((r) => (
          <li key={r.name}>
            <span className="swatch" style={{ background: r.color }} />
            {r.name}
            <b>{total ? Math.round((r.value / total) * 100) : 0}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
