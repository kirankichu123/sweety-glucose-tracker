import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import StatCards from '../components/StatCards';
import ReadingsList from '../components/ReadingsList';
import GlucoseChart from '../components/GlucoseChart';
import { EmptyLeavesLeft, EmptyLeavesRight } from '../components/Illustrations';
import {
  IconCalendar,
  IconArrowUp,
  IconArrowDown,
  IconBarChart,
} from '../components/Icons';
import { apiRequest } from '../api/client';
import {
  getTodayString,
  formatDisplayDate,
  formatDateRange,
} from '../utils/dates';
import { getSlotLabel } from '../utils/slots';

const SHORT_SLOT_LABELS = {
  morning_fasting: 'Morning',
  after_breakfast: 'Breakfast',
  after_lunch: 'Lunch',
  after_dinner: 'Dinner',
};

function formatAvg(val) {
  if (val === null || val === undefined) return '—';
  return Number(val).toFixed(1);
}

export default function ReportsPage() {
  const navigate = useNavigate();
  const today = getTodayString();

  const [tab, setTab] = useState('daily'); // 'daily' | 'mtd' | 'monthly'
  const [selectedDate, setSelectedDate] = useState(today);
  const [daily, setDaily] = useState(null);
  const [mtd, setMtd] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async (dateStr) => {
    setLoading(true);
    setError('');
    try {
      const [dailyRes, mtdRes, monthlyRes] = await Promise.all([
        apiRequest(`/reports/daily?date=${dateStr}`),
        apiRequest(`/reports/month-to-date?date=${dateStr}`),
        apiRequest(`/reports/monthly?date=${dateStr}`),
      ]);
      setDaily(dailyRes);
      setMtd(mtdRes);
      setMonthly(monthlyRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(selectedDate);
  }, [selectedDate, loadReports]);

  const activeReport = tab === 'daily' ? daily : tab === 'mtd' ? mtd : monthly;

  const pageTitle =
    tab === 'daily'
      ? 'Reports'
      : tab === 'mtd'
        ? 'Month-to-Date Report'
        : 'Monthly Report';

  const pageSubtitle =
    tab === 'daily'
      ? 'View your glucose reports and insights'
      : tab === 'mtd'
        ? 'Summary from the 1st of the month to your selected date'
        : 'Summary for last month';

  const dailyChartPoints = (daily?.readings || []).map((r) => ({
    shortLabel: SHORT_SLOT_LABELS[r.slot] || r.slot,
    slotLabel: getSlotLabel(r.slot),
    value: r.value,
  }));

  return (
    <AppShell title={pageTitle} subtitle={pageSubtitle}>
      {/* Controls bar: date picker / range pill + segmented report toggle */}
      <div className="reports-toolbar">
        <div className="reports-date-group">
          <label className="date-pill-input" aria-label="Reference date">
            <IconCalendar size={17} color="#5b3df5" />
            <input
              type="date"
              max={today}
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
            />
          </label>
          {tab !== 'daily' && activeReport && (
            <span className="range-pill">
              {formatDateRange(activeReport.startDate, activeReport.endDate)}
            </span>
          )}
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Report type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'daily'}
            className={tab === 'daily' ? 'active' : ''}
            onClick={() => setTab('daily')}
          >
            Daily
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'mtd'}
            className={tab === 'mtd' ? 'active' : ''}
            onClick={() => setTab('mtd')}
          >
            Month-to-Date
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'monthly'}
            className={tab === 'monthly' ? 'active' : ''}
            onClick={() => setTab('monthly')}
          >
            Monthly
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p className="loading-text">Loading report data...</p>
      ) : tab === 'daily' ? (
        <>
          {/* Inline Daily summary strip matching the mockup */}
          <section className="daily-summary-strip">
            <div className="strip-date">
              <div className="strip-cal-box">
                <IconCalendar size={22} color="#5b3df5" />
              </div>
              <div>
                <strong>{formatDisplayDate(selectedDate)}</strong>
                <span>Selected Date</span>
              </div>
            </div>

            <div className="strip-divider" aria-hidden="true" />

            <div className="strip-metrics">
              <div className="strip-metric">
                <span className="strip-metric-label">
                  <IconArrowUp size={14} color="#dc2626" /> Highest
                </span>
                <strong>
                  {daily?.count ? daily.highest : '—'}
                  {daily?.count ? <small>mg/dl</small> : null}
                </strong>
              </div>

              <div className="strip-metric">
                <span className="strip-metric-label">
                  <IconArrowDown size={14} color="#16a34a" /> Lowest
                </span>
                <strong>
                  {daily?.count ? daily.lowest : '—'}
                  {daily?.count ? <small>mg/dl</small> : null}
                </strong>
              </div>

              <div className="strip-metric">
                <span className="strip-metric-label">
                  <IconBarChart size={14} color="#2563eb" /> Average
                </span>
                <strong>
                  {daily?.count ? formatAvg(daily.average) : '—'}
                  {daily?.count ? <small>mg/dl</small> : null}
                </strong>
              </div>

              <div className="strip-metric">
                <span className="strip-metric-label">
                  <IconCalendar size={14} color="#5b3df5" /> Readings
                </span>
                <strong>{daily ? daily.count : 0}</strong>
              </div>
            </div>
          </section>

          {daily && daily.count === 0 ? (
            <section className="empty-report-card">
              <EmptyLeavesLeft />
              <EmptyLeavesRight />
              <div className="empty-report-icon">
                <IconCalendar size={34} color="#5b3df5" />
              </div>
              <h3>No readings found for this period.</h3>
              <p>Start tracking your glucose levels to see your daily report.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/add-reading')}
              >
                Add Reading
              </button>
            </section>
          ) : (
            <div className="daily-report-grid">
              <ReadingsList
                selectedDate={selectedDate}
                readings={daily?.readings || []}
                loading={false}
                compact
              />
              <GlucoseChart
                title="Glucose Trend"
                subtitle={`Readings on ${formatDisplayDate(selectedDate)}`}
                points={dailyChartPoints}
                mode="single-day"
                height={235}
              />
            </div>
          )}
        </>
      ) : (
        <>
          <StatCards summary={activeReport} />

          {activeReport && activeReport.count === 0 ? (
            <section className="empty-report-card">
              <EmptyLeavesLeft />
              <EmptyLeavesRight />
              <div className="empty-report-icon">
                <IconCalendar size={34} color="#5b3df5" />
              </div>
              <h3>No readings found for this period.</h3>
              <p>
                {tab === 'monthly'
                  ? 'Start tracking your glucose levels to see your monthly report.'
                  : 'Start tracking your glucose levels to see your month-to-date report.'}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/add-reading')}
              >
                Add Reading
              </button>
            </section>
          ) : (
            <GlucoseChart
              title="Glucose Trend"
              subtitle={
                activeReport
                  ? `Daily averages for ${formatDateRange(activeReport.startDate, activeReport.endDate)}`
                  : ''
              }
              points={activeReport?.dailyPoints || []}
              mode="daily-average"
              height={280}
            />
          )}
        </>
      )}
    </AppShell>
  );
}
