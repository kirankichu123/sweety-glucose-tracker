import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import ReadingForm from '../components/ReadingForm';
import ReadingsList from '../components/ReadingsList';
import { apiRequest } from '../api/client';
import { getTodayString, shiftDateString, formatDisplayDate } from '../utils/dates';

export default function DashboardPage() {
  const today = getTodayString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingReading, setEditingReading] = useState(null);

  const loadReadings = useCallback(async (dateStr) => {
    setLoading(true);
    setListError('');
    try {
      const data = await apiRequest(`/readings?date=${dateStr}`);
      setReadings(data.readings || []);
    } catch (err) {
      setListError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReadings(selectedDate);
  }, [selectedDate, loadReadings]);

  async function handleSaveReading({ id, date, slot, value }) {
    setSaving(true);
    try {
      const payload = { date, slot, value };
      if (id) {
        await apiRequest(`/readings/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setEditingReading(null);
      } else {
        await apiRequest('/readings', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      if (date !== selectedDate && date <= today) {
        setSelectedDate(date);
      } else {
        await loadReadings(selectedDate);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteReading(reading) {
    const confirmed = window.confirm(
      `Delete ${reading.slot_label} reading (${reading.value} mg/dl) for ${formatDisplayDate(reading.reading_date)}?`
    );
    if (!confirmed) return;

    setDeletingId(reading.id);
    setListError('');
    try {
      await apiRequest(`/readings/${reading.id}`, { method: 'DELETE' });
      if (editingReading?.id === reading.id) {
        setEditingReading(null);
      }
      await loadReadings(selectedDate);
    } catch (err) {
      setListError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <Navbar />
      <main className="container">
        <div className="date-toolbar">
          <div>
            <h2>Glucose Dashboard</h2>
            <p>Viewing readings for {formatDisplayDate(selectedDate)}</p>
          </div>

          <div className="date-controls">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedDate(shiftDateString(selectedDate, -1))}
            >
              Prev day
            </button>
            <input
              type="date"
              aria-label="Selected date"
              max={today}
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={selectedDate >= today}
              onClick={() => setSelectedDate(shiftDateString(selectedDate, 1))}
            >
              Next day
            </button>
            {selectedDate !== today && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedDate(today)}
              >
                Today
              </button>
            )}
          </div>
        </div>

        <div className="dashboard-grid">
          <ReadingForm
            selectedDate={selectedDate}
            editingReading={editingReading}
            onSave={handleSaveReading}
            onCancelEdit={() => setEditingReading(null)}
            saving={saving}
          />
          <ReadingsList
            selectedDate={selectedDate}
            readings={readings}
            loading={loading}
            error={listError}
            onEdit={(reading) => setEditingReading(reading)}
            onDelete={handleDeleteReading}
            deletingId={deletingId}
          />
        </div>
      </main>
    </div>
  );
}
