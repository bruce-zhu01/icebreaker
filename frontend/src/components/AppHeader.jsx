import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../auth/AuthContext.jsx';

const HOME_BY_ROLE = {
  admin: '/admin/courses',
  student: '/student',
};

export default function AppHeader() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const home = HOME_BY_ROLE[user.role] ?? '/';

  function handleLogout() {
    signOut();
    navigate(`/${user.role}/login`, { replace: true });
  }

  return (
    <header className="app-header">
      <div className="container header-inner">
        <Link to={home} className="brand">
          Icebreaker
        </Link>
        {user.role === 'admin' ? (
          <nav className="header-menu" aria-label="Admin">
            <NavLink to="/admin/users" className="header-menu-link">
              User management
            </NavLink>
            <NavLink to="/admin/courses" className="header-menu-link">
              Course management
            </NavLink>
          </nav>
        ) : null}
        <nav className="header-nav">
          <span className={`badge badge-${user.role}`}>{user.role}</span>
          <span className="muted">{user.display_name}</span>
          <button type="button" className="button ghost small" onClick={handleLogout}>
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}
