import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { IconLogout, IconReports, IconPlus } from '../components/Icons';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [totalReadings, setTotalReadings] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest('/readings?page=1&limit=1')
      .then((res) => {
        if (active) setTotalReadings(res.pagination?.total ?? 0);
      })
      .catch(() => {
        if (active) setTotalReadings(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const name = user?.name || 'User';
  const initial = name.trim().charAt(0).toUpperCase() || 'U';
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <AppShell title="Profile" subtitle="Manage your Sweety account details.">
      <div className="profile-grid">
        <section className="panel profile-card">
          <div className="profile-avatar-lg">{initial}</div>
          <h2>{name}</h2>
          <p className="profile-email">{user?.email}</p>

          <div className="profile-meta-grid">
            <div className="profile-meta-box">
              <span>Member since</span>
              <strong>{memberSince}</strong>
            </div>
            <div className="profile-meta-box">
              <span>Total readings</span>
              <strong>{totalReadings === null ? '—' : totalReadings}</strong>
            </div>
          </div>

          <div className="profile-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/add-reading')}
            >
              <IconPlus size={16} />
              <span>Add Reading</span>
            </button>
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => navigate('/reports')}
            >
              <IconReports size={16} />
              <span>View Reports</span>
            </button>
            <button
              type="button"
              className="btn btn-danger-soft"
              onClick={handleLogout}
            >
              <IconLogout size={16} />
              <span>Logout</span>
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
