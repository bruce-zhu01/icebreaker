import { Navigate, Route, Routes } from 'react-router-dom';

import AppHeader from './components/AppHeader.jsx';
import RequireRole from './auth/RequireRole.jsx';
import AdminCourseNewPage from './pages/AdminCourseNewPage.jsx';
import AdminCoursePage from './pages/AdminCoursePage.jsx';
import AdminCoursesPage from './pages/AdminCoursesPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import StudentCoursePage from './pages/StudentCoursePage.jsx';
import StudentSearchPage from './pages/StudentSearchPage.jsx';

export default function App() {
  return (
    <>
      <AppHeader />
      <main className="container page">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin/login" element={<LoginPage role="admin" />} />
          <Route path="/student/login" element={<LoginPage role="student" />} />

          <Route
            path="/admin"
            element={
              <RequireRole role="admin">
                <Navigate to="/admin/courses" replace />
              </RequireRole>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireRole role="admin">
                <AdminUsersPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <RequireRole role="admin">
                <AdminCoursesPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/courses/new"
            element={
              <RequireRole role="admin">
                <AdminCourseNewPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/courses/:id"
            element={
              <RequireRole role="admin">
                <AdminCoursePage />
              </RequireRole>
            }
          />

          <Route
            path="/student"
            element={
              <RequireRole role="student">
                <StudentSearchPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/courses/:id"
            element={
              <RequireRole role="student">
                <StudentCoursePage />
              </RequireRole>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
