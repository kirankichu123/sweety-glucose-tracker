import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SweetyHeroMark, GlucometerIllustration } from '../components/Illustrations';
import { IconMail, IconLock, IconUser, IconEye, IconEyeOff } from '../components/Icons';

export default function AuthPage({ initialMode = 'login' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === 'login';

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    navigate(nextMode === 'login' ? '/login' : '/register', { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!isLogin && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    if (!isLogin && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        await login({ email: email.trim(), password });
      } else {
        await register({ name: name.trim(), email: email.trim(), password });
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-canvas">
      <div className="auth-shell">
        {/* Left hero branding column */}
        <section className="auth-hero">
          <SweetyHeroMark />
          <h1 className="auth-brand-title">Sweety</h1>
          <p className="auth-brand-sub">Blood Glucose Tracker</p>
          <p className="auth-tagline">Track. Monitor. Live Healthy.</p>
          <p className="auth-desc">
            Take control of your diabetes with easy tracking and insightful reports.
          </p>

          <div className="auth-illustration">
            <GlucometerIllustration value="98" unit="mg/dl" size={205} showDroplet />
          </div>
        </section>

        {/* Right auth card */}
        <section className="auth-card-wrap">
          <div className="auth-card">
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={isLogin}
                className={`auth-tab ${isLogin ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isLogin}
                className={`auth-tab ${!isLogin ? 'active' : ''}`}
                onClick={() => switchMode('register')}
              >
                Sign Up
              </button>
            </div>

            <div className="auth-card-heading">
              <h2>{isLogin ? 'Welcome Back!' : 'Create Account'}</h2>
              <p>
                {isLogin
                  ? 'Sign in to your Sweety account'
                  : 'Start tracking your daily glucose readings'}
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {error && (
                <div className="alert alert-error" role="alert">
                  {error}
                </div>
              )}

              {!isLogin && (
                <div className="input-icon-group">
                  <span className="input-icon-left">
                    <IconUser size={18} />
                  </span>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Full Name"
                    aria-label="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="input-icon-group">
                <span className="input-icon-left">
                  <IconMail size={18} />
                </span>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email Address"
                  aria-label="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="input-icon-group">
                <span className="input-icon-left">
                  <IconLock size={18} />
                </span>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  placeholder="Password"
                  aria-label="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-icon-right"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                </button>
              </div>

              <button type="submit" className="btn btn-primary btn-full auth-submit" disabled={submitting}>
                {submitting
                  ? isLogin
                    ? 'Signing in...'
                    : 'Creating account...'
                  : isLogin
                    ? 'Log In'
                    : 'Sign Up'}
              </button>
            </form>

            <p className="auth-switch">
              {isLogin ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button type="button" className="text-btn" onClick={() => switchMode('register')}>
                    Sign Up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button type="button" className="text-btn" onClick={() => switchMode('login')}>
                    Log In
                  </button>
                </>
              )}
            </p>

            {isLogin && (
              <div className="auth-demo-pill">
                <span>Demo:</span> <code>demo@sweety.app</code> / <code>demo1234</code>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
