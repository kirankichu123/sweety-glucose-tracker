import {
  IconDroplet,
  IconArrowDownCircle,
  IconBarChart,
  IconCalendar,
} from './Icons';

function formatAvg(val) {
  if (val === null || val === undefined) return '—';
  return Number(val).toFixed(1);
}

export default function StatCards({ summary, readingsSubtext = '' }) {
  const hasData = summary && summary.count > 0;

  return (
    <div className="stat-cards-grid">
      <div className="pastel-stat stat-highest">
        <div className="pastel-stat-icon">
          <IconDroplet size={24} color="#dc2626" />
        </div>
        <div className="pastel-stat-body">
          <span className="pastel-stat-label">Highest</span>
          <div className="pastel-stat-value">
            <strong>{hasData ? summary.highest : '—'}</strong>
            {hasData && <small>mg/dl</small>}
          </div>
        </div>
      </div>

      <div className="pastel-stat stat-lowest">
        <div className="pastel-stat-icon">
          <IconArrowDownCircle size={24} color="#16a34a" />
        </div>
        <div className="pastel-stat-body">
          <span className="pastel-stat-label">Lowest</span>
          <div className="pastel-stat-value">
            <strong>{hasData ? summary.lowest : '—'}</strong>
            {hasData && <small>mg/dl</small>}
          </div>
        </div>
      </div>

      <div className="pastel-stat stat-average">
        <div className="pastel-stat-icon">
          <IconBarChart size={23} color="#2563eb" />
        </div>
        <div className="pastel-stat-body">
          <span className="pastel-stat-label">Average</span>
          <div className="pastel-stat-value">
            <strong>{hasData ? formatAvg(summary.average) : '—'}</strong>
            {hasData && <small>mg/dl</small>}
          </div>
        </div>
      </div>

      <div className="pastel-stat stat-readings">
        <div className="pastel-stat-icon">
          <IconCalendar size={22} color="#5b3df5" />
        </div>
        <div className="pastel-stat-body">
          <span className="pastel-stat-label">Readings</span>
          <div className="pastel-stat-value">
            <strong>{summary ? summary.count : 0}</strong>
            {readingsSubtext && <small>{readingsSubtext}</small>}
          </div>
        </div>
      </div>
    </div>
  );
}
