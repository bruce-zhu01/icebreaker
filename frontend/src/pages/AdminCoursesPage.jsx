import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Alert from '../components/Alert.jsx';
import { api } from '../api/client.js';
import { dayName, formatRange } from '../utils/format.js';

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadCourses = useCallback(async (signal) => {
    const data = await api('/admin/courses', { signal });
    setCourses(data);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    loadCourses(controller.signal)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [loadCourses]);

  async function handleDelete(course) {
    const confirmed = window.confirm(
      `Delete ${course.course_code} — ${course.name}?\nIts schedule slots will be removed too.`,
    );
    if (!confirmed) return;

    setDeletingId(course.id);
    setError('');
    try {
      await api(`/admin/courses/${course.id}`, { method: 'DELETE' });
      setCourses((current) => current.filter((item) => item.id !== course.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Course management</h1>
          <p className="muted">Manage the course catalog and each course&apos;s weekly slots.</p>
        </div>
        <Link to="/admin/courses/new" className="button primary">
          Add course
        </Link>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <p className="muted">Loading courses…</p>
      ) : courses.length === 0 ? (
        <div className="card empty">
          <p>No courses in the catalog yet.</p>
          <Link to="/admin/courses/new" className="button primary">
            Create the first course
          </Link>
        </div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Instructor</th>
                <th>Schedule</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <td className="mono">{course.course_code}</td>
                  <td>{course.name}</td>
                  <td>{course.semester}</td>
                  <td>{course.instructor ?? <span className="muted">Not listed</span>}</td>
                  <td>
                    {course.schedules.length === 0 ? (
                      <span className="muted">No slots</span>
                    ) : (
                      <ul className="slot-list">
                        {course.schedules.map((slot) => (
                          <li key={slot.id}>
                            {dayName(slot.day_of_week)} {formatRange(slot.start_time, slot.end_time)}{' '}
                            <span className="muted">· {slot.room}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td className="row-actions">
                    <Link
                      to={`/admin/courses/${course.id}`}
                      className="button small ghost"
                    >
                      Open
                    </Link>
                    <button
                      type="button"
                      className="button small danger"
                      onClick={() => handleDelete(course)}
                      disabled={deletingId === course.id}
                    >
                      {deletingId === course.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
