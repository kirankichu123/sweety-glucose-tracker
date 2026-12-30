import { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatDateRange, formatShortDate, formatDisplayDate } from '../utils/dates';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #dfe5e8',
        borderRadius: 8,
        padding: '0.55rem 0.75rem',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
        fontSize: '0.82rem',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>
        {formatDisplayDate(point.reading_date)}
      </div>
      <div>Average: <strong>{Number(point.average).toFixed(1)} mg/dl</strong></div>
      <div>High / Low: {point.highest} / {point.lowest} mg/dl</div>
      <div style={{ color: '#5a6d77' }}>{point.count} reading{point.count === 1 ? '' : 's'}</div>
    </div>
  );
}

export default function GlucoseChart({ monthToDate, monthly }) {
  const [mode, setMode] = useState('mtd');
  const activeReport = mode === 'mtd' ? monthToDate : monthly;
  const points = activeReport?.dailyPoints || [];

  const chartData = points.map((pt) => ({
    ...pt,
    label: formatShortDate(pt.reading_date),
  }));

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Glucose Trend</h3>
          <p className="card-subtitle">
            {activeReport
              ? `Daily averages for ${formatDateRange(activeReport.startDate, activeReport.endDate)}`
              : 'Average glucose reading per day'}
          </p>
        </div>

        <div className="chart-toggle" role="tablist" aria-label="Trend period">
          <button
            type="button"
            className={mode === 'mtd' ? 'active' : ''}
            onClick={() => setMode('mtd')}
          >
            Month-to-date
          </button>
          <button
            type="button"
            className={mode === 'monthly' ? 'active' : ''}
            onClick={() => setMode('monthly')}
          >
            Previous month
          </button>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="empty-state">
          <strong>No trend data yet</strong>
          Log readings to visualize your daily average glucose over time.
        </div>
      ) : (
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#5a6d77' }}
                tickLine={false}
              />
              <YAxis
                domain={['auto', 'auto']}
                tick={{ fontSize: 12, fill: '#5a6d77' }}
                tickLine={false}
                unit=" "
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="average"
                stroke="#0f766e"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#0f766e' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
