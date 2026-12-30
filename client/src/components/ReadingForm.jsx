import { useState, useEffect } from 'react';
import { SLOTS } from '../utils/slots';
import { getTodayString } from '../utils/dates';

export default function ReadingForm({
  selectedDate,
  editingReading,
  onSave,
  onCancelEdit,
  saving,
  onDateChange,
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
        setSuccess('Reading updated successfully.');
      } else {
        setValue('');
        setSuccess('Reading added successfully.');
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel reading-form-panel">
      <div className="panel-header">
        <h3 className="panel-title">
          {editingReading ? 'Edit Reading' : 'Add New Reading'}
        </h3>
        {editingReading && (
          <button
            type="button"
            className="text-btn"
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

      {/* noValidate lets the API enforce rules and show the exact error messages */}
      <form className="reading-form" onSubmit={handleSubmit} noValidate>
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

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="reading-date">Date</label>
            <input
              id="reading-date"
              type="date"
              max={today}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (onDateChange && e.target.value && e.target.value <= today && !editingReading) {
                  onDateChange(e.target.value);
                }
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="reading-slot">Time Slot</label>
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
        </div>

        <div className="field value-field">
          <label htmlFor="reading-value">Value (mg/dl)</label>
          <input
            id="reading-value"
            type="number"
            inputMode="numeric"
            step="1"
            placeholder="98"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <span className="field-hint">Whole number between 40 and 600 mg/dl</span>
        </div>

        <div className="form-submit-row">
          <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingReading
                ? 'Update Reading'
                : 'Add Reading'}
          </button>
        </div>
      </form>
    </section>
  );
}
