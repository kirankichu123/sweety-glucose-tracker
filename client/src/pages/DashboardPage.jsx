import { useState, useEffect, useCallback } from 'react';
import AppShell from '../components/AppShell';
import StatCards from '../components/StatCards';
import ReadingForm from '../components/ReadingForm';
import ReadingsList from '../components/ReadingsList';
import { GlucometerIllustration } from '../components/Illustrations';
import { IconDroplet } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { getTodayString, formatDisplayDate } from '../utils/dates';

function getStatusInfo(readings) {
  if (!readings || readings.length === 0) {
    return {
      title: 'Ready to Track!',
      subtitle: 'Add your first reading for today.',
      value: '—',
      dropletColor: '#5b3df5',
      checkColor: '#5b3df5',
      showCheck: false,
    };
  }

  const latest = readings[readings.length - 1];
  if (latest.value < 70) {
    return {
      title: 'Low Reading',
      subtitle: 'Check again soon and stay safe.',
      value: latest.value,
      dropletColor: '#f59e0b',
      checkColor: '#f59e0b',
      showCheck: false,
    };
  }
  const highThreshold = latest.slot === 'morning_fasting' ? 126 : 180;
  if (latest.value >= highThreshold) {
    return {
      title: 'Slightly Elevated',
      subtitle: 'Keep an eye on your next slot.',
      value: latest.value,
      dropletColor: '#ef4444',
      checkColor: '#ef4444',
      showCheck: false,
    };
  }
  return {
    title: 'Healthy Today!',
    subtitle: 'Keep up the good work.',
    value: latest.value,
    dropletColor: '#ef4444',
    checkColor: '#22a447',
    showCheck: true,
  };
}

export default function DashboardPage() {
  const { user } = useAuth();
  const today = getTodayString();
  const firstName = (user?.name || 'there').trim().split(' ')[0];

  const [selectedDate, setSelectedDate] = useState(today);
  const [readings, setReadings] = useState([]);
  const [monthToDate, setMonthToDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingReading, setEditingReading] = useState(null);

  const loadData = useCallback(async (dateStr) => {
    setLoading(true);
    setListError('');
    try {
      const [readingsRes, mtdRes] = await Promise.all([
        apiRequest(`/readings?date=${dateStr}`),
        apiRequest(`/reports/month-to-date?date=${dateStr}`),
      ]);
      setReadings(readingsRes.readings || []);
      setMonthToDate(mtdRes);
    } catch (err) {
      setListError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(selectedDate);
  }, [selectedDate, loadData]);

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
        await loadData(selectedDate);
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
      await loadData(selectedDate);
    } catch (err) {
      setListError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const status = getStatusInfo(readings);

  return (
    <AppShell
      title={`Hello, ${firstName}!`}
      subtitle="Keep tracking your glucose levels."
    >
      <StatCards summary={monthToDate} readingsSubtext="this month" />

      <div className="dashboard-middle-grid">
        <ReadingForm
          selectedDate={selectedDate}
          editingReading={editingReading}
          onSave={handleSaveReading}
          onCancelEdit={() => setEditingReading(null)}
          saving={saving}
          onDateChange={(nextDate) => setSelectedDate(nextDate)}
        />

        <section className="status-hero-card">
          <div className="status-droplet-top">
            <IconDroplet size={34} color={status.dropletColor} />
          </div>
          <h3>{status.title}</h3>
          <p>{status.subtitle}</p>
          <div className="status-meter-wrap">
            <GlucometerIllustration
              value={status.value}
              unit="mg/dl"
              size={158}
              showCheck={status.showCheck}
              checkColor={status.checkColor}
              showDroplet={false}
            />
          </div>
        </section>
      </div>

      <ReadingsList
        title={
          selectedDate === today
            ? "Today's Readings"
            : `Readings on ${formatDisplayDate(selectedDate)}`
        }
        selectedDate={selectedDate}
        readings={readings}
        loading={loading}
        error={listError}
        onEdit={(reading) => setEditingReading(reading)}
        onDelete={handleDeleteReading}
        deletingId={deletingId}
      />
    </AppShell>
  );
}
