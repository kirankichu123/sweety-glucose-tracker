import { useState, useEffect } from 'react';
import { SLOTS } from '../utils/slots';
import { getTodayString } from '../utils/dates';

export default function ReadingForm({
  selectedDate,
  editingReading,
  onSave,
  onCancelEdit,
  saving,
}) {
  const today = getTodayString();
  const [date, setDate] = useState(selectedDate);
  const [slot, setSlot] = useState(SLOTS[0].key);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (editingReading) {
      setDate(editingReading.reading_date);
      setSlot(editingReading.slot);
      setValue(String(editingReading.value));
      setError('');
      setSuccess('');
    } else {
      setDate(selectedDate);
      setValue('');
      setError('');
    }
  }, [editingReading, selectedDate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await onSave({
        id: editingReading ? editingReading.id : null,
        date,
        slot,
        value: value === '' ? '' : Number(value),
      });

      if (editingReading) {
        setSuccess('Reading updated.');
      } else {
        setValue('');
        setSuccess('Reading saved.');
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            {editingReading ? 'Edit reading' : 'Add reading'}
          </h3>
          <p className="card-subtitle">
            {editingReading
              ? 'Update the date, slot, or glucose value below.'
              : 'Log up to 4 readings per day (40–600 mg/dl).'}
          </p>
        </div>
      </div>

      {/* noValidate lets the API enforce rules and display the exact error messages */}
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {success && !error && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <div className="field">
          <label htmlFor="reading-date">Date</label>
          <input
            id="reading-date"
            type="date"
            max={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="reading-slot">Time slot</label>
          <select
            id="reading-slot"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
          >
            {SLOTS.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="reading-value">Glucose value (mg/dl)</label>
          <input
            id="reading-value"
            type="number"
            inputMode="numeric"
            step="1"
            placeholder="e.g. 112"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <span className="field-hint">Whole number between 40 and 600 mg/dl.</span>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingReading
                ? 'Update reading'
                : 'Add reading'}
          </button>

          {editingReading && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setError('');
                setSuccess('');
                onCancelEdit();
              }}
              disabled={saving}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
