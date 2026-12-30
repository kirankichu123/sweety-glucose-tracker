import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">S</span>
          <div>
            <p className="brand-title">Sweety</p>
            <span className="brand-subtitle">Blood Glucose Tracker</span>
          </div>
        </div>

        <div className="navbar-actions">
          {user && (
            <span className="user-greeting">
              Signed in as <strong>{user.name}</strong>
            </span>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
