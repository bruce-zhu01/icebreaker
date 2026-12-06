import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Alert from '../components/Alert.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import { api } from '../api/client.js';

export default function StudentCoursePage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setNotFound(false);
    api(`/courses/${id}`, { signal: controller.signal })
      .then((data) => setCourse(data))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p className="muted">Loading course…</p>;
  }

  if (notFound) {
    return (
      <div className="card empty">
        <h1>Course not found</h1>
        <Link to="/student" className="button primary">
          Back to search
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Alert>{error}</Alert>
        <Link to="/student" className="button ghost">
          Back to search
        </Link>
      </div>
    );
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">{course.semester}</p>
          <h1>
            <span className="mono">{course.course_code}</span> — {course.name}
          </h1>
          <p className="muted">
            {course.instructor ? `Taught by ${course.instructor}` : 'Instructor not listed'}
          </p>
        </div>
        <Link to="/student" className="button ghost">
          Back to search
        </Link>
      </div>

      <article className="card">
        <h2>Description</h2>
        {course.description ? (
          <p>{course.description}</p>
        ) : (
          <p className="muted">No description provided.</p>
        )}
      </article>

      <div className="section-head">
        <h2>Weekly schedule</h2>
      </div>
      <div className="card">
        <ScheduleTable schedules={course.schedules} />
      </div>
    </section>
  );
}
