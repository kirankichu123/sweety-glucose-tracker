import { formatDateRange } from '../utils/dates';

function formatAverage(avg) {
  if (avg === null || avg === undefined) return '—';
  return Number(avg).toFixed(1);
}

function ReportCard({ title, report, emptyMessage, showReadings = false }) {
  const dateLabel = report ? formatDateRange(report.startDate, report.endDate) : '';
  const hasData = report && report.count > 0;

  return (
    <article className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          <p className="card-subtitle">{dateLabel}</p>
        </div>
      </div>

      {!hasData ? (
        <div className="empty-state">
          <strong>No readings yet</strong>
          {emptyMessage}
        </div>
      ) : (
        <>
          <div className="report-stats">
            <div className="stat-tile">
              <div className="stat-label">Average</div>
              <div className="stat-value">
                {formatAverage(report.average)}
                <small>mg/dl</small>
              </div>
            </div>

            <div className="stat-tile">
              <div className="stat-label">Readings</div>
              <div className="stat-value">{report.count}</div>
            </div>

            <div className="stat-tile">
              <div className="stat-label">Highest</div>
              <div className="stat-value">
                {report.highest}
                <small>mg/dl</small>
              </div>
            </div>

            <div className="stat-tile">
              <div className="stat-label">Lowest</div>
              <div className="stat-value">
                {report.lowest}
                <small>mg/dl</small>
              </div>
            </div>
          </div>

          {showReadings && Array.isArray(report.readings) && report.readings.length > 0 && (
            <ul className="daily-report-list">
              {report.readings.map((item) => (
                <li key={item.id}>
                  <span>{item.slot_label}</span>
                  <strong>{item.value} mg/dl</strong>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </article>
  );
}

export default function ReportCards({ daily, monthToDate, monthly, loading, error }) {
  return (
    <section>
      <h2 className="section-heading">Reports</h2>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p className="loading-text">Loading reports...</p>
      ) : (
        <div className="reports-grid">
          <ReportCard
            title="Daily"
            report={daily}
            emptyMessage="No readings in this period yet."
            showReadings
          />
          <ReportCard
            title="Month-to-date"
            report={monthToDate}
            emptyMessage="No readings in this period yet."
          />
          <ReportCard
            title="Monthly (Previous)"
            report={monthly}
            emptyMessage="No readings recorded last month."
          />
        </div>
      )}
    </section>
  );
}
