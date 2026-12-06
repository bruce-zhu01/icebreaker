import { Link } from 'react-router-dom';

import { useAuth } from '../auth/AuthContext.jsx';

const HOME_BY_ROLE = {
  admin: '/admin/courses',
  student: '/student',
};

export default function LandingPage() {
  const { user } = useAuth();
  const home = user ? (HOME_BY_ROLE[user.role] ?? null) : null;

  return (
    <div className="landing">
      <section className="hero">
        <p className="eyebrow">Icebreaker</p>
        <h1>Course management, without the chill.</h1>
        <p className="lede">
          Admins manage accounts and publish courses with weekly schedules. Students find
          what to take next.
        </p>
        {home ? (
          <Link to={home} className="button primary">
            Continue to dashboard
          </Link>
        ) : null}
      </section>

      <div className="portal-grid">
        <Link to="/admin/login" className="card portal-card portal-admin">
          <span className="portal-icon" aria-hidden="true">
            A
          </span>
          <h2>Admin portal</h2>
          <p>Manage admin and student accounts, add courses, and keep timetables current.</p>
          <span className="portal-cta">Sign in →</span>
        </Link>
        <Link to="/student/login" className="card portal-card portal-student">
          <span className="portal-icon" aria-hidden="true">
            S
          </span>
          <h2>Student portal</h2>
          <p>Search the catalog by code, name, or semester and check class times.</p>
          <span className="portal-cta">Sign in →</span>
        </Link>
      </div>
    </div>
  );
}
