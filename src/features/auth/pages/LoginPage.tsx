import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '@/lib/http';
import { Icon } from '@/components/ui/Icon';

const FEATURES = [
  'Live occupancy across zones and floors',
  'Footfall and dwell-time trends vs yesterday',
  'Demographic insights and visit-level audit trail',
];

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login">
      <section className="login__brand">
        <div className="brand brand--light">
          <span className="brand__logo"><Icon name="users" size={20} /></span>
          <span>Crowd<b>IQ</b></span>
        </div>
        <div>
          <h1>Welcome to the Crowd Management System</h1>
          <p>One place to see how busy your venue is right now, and how it got there.</p>
          <ul className="login__features">
            {FEATURES.map((f) => <li key={f}><span className="dot" />{f}</li>)}
          </ul>
        </div>
        <small>© {new Date().getFullYear()} Crowd Management System</small>
      </section>

      <section className="login__panel">
        <form className="login__card" onSubmit={onSubmit} noValidate>
          <h2>Sign in</h2>
          <p className="muted">Enter your credentials to access the dashboard.</p>

          <label className="field">
            <span>Email / Login ID</span>
            <input type="text" autoComplete="username" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          </label>

          <label className="field">
            <span>Password</span>
            <div className="input-wrap">
              <input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" className="input-wrap__btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                <Icon name={show ? 'eyeOff' : 'eye'} />
              </button>
            </div>
          </label>

          {error && <p role="alert" className="form-error"><Icon name="alert" size={16} />{error}</p>}

          <button className="btn btn--block" type="submit" disabled={loading || !email || !password}>
            {loading ? <><span className="spinner spinner--light" />Signing in…</> : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
