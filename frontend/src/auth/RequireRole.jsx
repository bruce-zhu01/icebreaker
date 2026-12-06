import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from './AuthContext.jsx';

export default function RequireRole({ role, children }) {
  const { user, token, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <p className="muted">Checking session…</p>;
  }
  if (!token || !user) {
    return <Navigate to={`/${role}/login`} replace state={{ from: location.pathname }} />;
  }
  if (user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin/courses' : '/student'} replace />;
  }
  return children;
}
