import { formatDisplayDate } from '../utils/dates';
import { getSlotLabel, getSlotColor } from '../utils/slots';
import { IconEdit, IconTrash } from './Icons';

export default function ReadingsList({
  title,
  selectedDate,
  readings,
  loading,
  error,
  onEdit,
  onDelete,
  deletingId,
  compact = false,
}) {
  const heading = title || `Readings on ${formatDisplayDate(selectedDate)}`;

  return (
    <section className={`panel ${compact ? 'panel-compact' : ''}`}>
      <div className="panel-header">
        <h3 className="panel-title">{heading}</h3>
        <span className="slot-pill-count">{readings.length} / 4</span>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '0.75rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p className="loading-text">Loading readings...</p>
      ) : readings.length === 0 ? (
        <div className="soft-empty">
          <strong>No readings logged for this date yet.</strong>
          <span>Add a reading using the form to start tracking this day.</span>
        </div>
      ) : (
        <ul className="slot-readings-list">
          {readings.map((reading) => (
            <li key={reading.id} className="slot-reading-item">
              <div className="slot-reading-left">
                <span
                  className="slot-dot"
                  style={{ backgroundColor: getSlotColor(reading.slot) }}
                  aria-hidden="true"
                />
                <span className="slot-reading-label">
                  {getSlotLabel(reading.slot)}
                </span>
              </div>

              <div className="slot-reading-value">
                <strong>{reading.value}</strong>
                <span>mg/dl</span>
              </div>

              {(onEdit || onDelete) && (
                <div className="slot-reading-actions">
                  {onEdit && (
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Edit reading"
                      aria-label={`Edit ${getSlotLabel(reading.slot)}`}
                      onClick={() => onEdit(reading)}
                    >
                      <IconEdit size={15} />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      className="icon-action-btn danger"
                      title="Delete reading"
                      aria-label={`Delete ${getSlotLabel(reading.slot)}`}
                      disabled={deletingId === reading.id}
                      onClick={() => onDelete(reading)}
                    >
                      <IconTrash size={15} />
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
