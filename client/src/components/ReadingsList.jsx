import { formatDisplayDate } from '../utils/dates';
import { getSlotLabel } from '../utils/slots';

function getStatusBadge(value, slot) {
  if (value < 70) {
    return { label: 'Low', className: 'badge-low' };
  }
  const highThreshold = slot === 'morning_fasting' ? 126 : 180;
  if (value >= highThreshold) {
    return { label: 'Elevated', className: 'badge-high' };
  }
  return { label: 'In range', className: 'badge-normal' };
}

export default function ReadingsList({
  selectedDate,
  readings,
  loading,
  error,
  onEdit,
  onDelete,
  deletingId,
}) {
  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Readings for {formatDisplayDate(selectedDate)}</h3>
          <p className="card-subtitle">Each day holds up to 4 time-slot readings.</p>
        </div>
        <span className="slot-counter">{readings.length} / 4</span>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="loading-text">Loading readings...</p>
      ) : readings.length === 0 ? (
        <div className="empty-state">
          <strong>No readings for this date yet.</strong>
          Add your first reading using the form on the left.
        </div>
      ) : (
        <div className="readings-list">
          {readings.map((reading) => {
            const badge = getStatusBadge(reading.value, reading.slot);
            return (
              <div key={reading.id} className="reading-row">
                <div className="reading-main">
                  <span className="slot-pill">
                    {reading.slot_label || getSlotLabel(reading.slot)}
                  </span>
                  <div>
                    <span className="reading-value">{reading.value}</span>
                    <span className="reading-unit">mg/dl</span>
                  </div>
                  <span className={`reading-badge ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>

                <div className="reading-actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => onEdit(reading)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-ghost"
                    disabled={deletingId === reading.id}
                    onClick={() => onDelete(reading)}
                  >
                    {deletingId === reading.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
