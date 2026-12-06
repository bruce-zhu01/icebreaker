import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Alert from '../components/Alert.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const HOME_BY_ROLE = {
  admin: '/admin/courses',
  student: '/student',
};

const LABEL_BY_ROLE = {
  admin: 'Admin',
  student: 'Student',
};

export default function LoginPage({ role }) {
  const { user, token, initializing, signIn } = useAuth();
  const navigate = useNavigate();
  const home = HOME_BY_ROLE[role] ?? '/';
  const label = LABEL_BY_ROLE[role] ?? role;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!initializing && token && user && user.role === role) {
      navigate(home, { replace: true });
    }
  }, [initializing, token, user, role, home, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(role, username.trim(), password);
      navigate(home, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`login-shell theme-${role}`}>
      <form className="card login-card" onSubmit={handleSubmit}>
        <p className="eyebrow">{label} portal</p>
        <h1>Welcome back, {label.toLowerCase()}</h1>
        <p className="muted">Sign in with your {label.toLowerCase()} user ID and password.</p>

        <Alert>{error}</Alert>

        <label className="field">
          <span>User ID</span>
          <input
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            maxLength={50}
            required
            autoFocus
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        <button type="submit" className="button primary block" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        <div className="login-links">
          <Link to={role === 'admin' ? '/student/login' : '/admin/login'}>
            {role === 'admin' ? "I'm a student" : "I'm an admin"}
          </Link>
          <Link to="/">Back home</Link>
        </div>
      </form>
    </div>
  );
}
