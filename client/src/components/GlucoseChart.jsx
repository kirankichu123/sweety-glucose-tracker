import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatShortDate, formatDisplayDate } from '../utils/dates';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <strong>{pt.tooltipTitle}</strong>
      <div>
        {pt.count !== undefined ? 'Average: ' : 'Value: '}
        <span>{Number(pt.value).toFixed(pt.count !== undefined ? 1 : 0)} mg/dl</span>
      </div>
      {pt.highest !== undefined && (
        <div className="chart-tooltip-meta">
          High {pt.highest} · Low {pt.lowest} · {pt.count} reading{pt.count === 1 ? '' : 's'}
        </div>
      )}
    </div>
  );
}

export default function GlucoseChart({
  title = 'Glucose Trend',
  subtitle,
  points = [],
  mode = 'daily-average',
  height = 235,
}) {
  // mode: 'single-day' (readings within a day) | 'daily-average' (daily averages over a range)
  const chartData = points.map((pt) => {
    if (mode === 'single-day') {
      return {
        label: pt.shortLabel,
        value: pt.value,
        tooltipTitle: pt.slotLabel,
      };
    }
    return {
      label: formatShortDate(pt.reading_date),
      value: pt.average,
      highest: pt.highest,
      lowest: pt.lowest,
      count: pt.count,
      tooltipTitle: formatDisplayDate(pt.reading_date),
    };
  });

  return (
    <section className="panel chart-panel">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">{title}</h3>
          {subtitle && <p className="panel-subtitle">{subtitle}</p>}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="soft-empty">
          <strong>No trend data yet.</strong>
          <span>Record glucose readings to see your chart here.</span>
        </div>
      ) : (
        <div className="chart-container" style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 12, right: 16, left: -12, bottom: 4 }}>
              <defs>
                <linearGradient id="sweetyAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6a4cf6" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#6a4cf6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#eceaf6" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6c6a85' }}
                dy={6}
              />
              <YAxis
                domain={['dataMin - 15', 'dataMax + 15']}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6c6a85' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#5b3df5"
                strokeWidth={2.6}
                fill="url(#sweetyAreaFill)"
                dot={{ r: 4.5, fill: '#ffffff', stroke: '#5b3df5', strokeWidth: 2.4 }}
                activeDot={{ r: 6, fill: '#5b3df5', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
