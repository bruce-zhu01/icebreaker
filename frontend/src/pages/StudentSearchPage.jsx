import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Alert from '../components/Alert.jsx';
import { api } from '../api/client.js';
import { dayName, formatRange } from '../utils/format.js';

const PAGE_SIZE = 10;

export default function StudentSearchPage() {
  const [q, setQ] = useState('');
  const [semester, setSemester] = useState('');
  const [filters, setFilters] = useState({ q: '', semester: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page: 1, page_size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(PAGE_SIZE),
    });
    if (filters.q) params.set('q', filters.q);
    if (filters.semester) params.set('semester', filters.semester);

    setLoading(true);
    setError('');
    api(`/courses?${params.toString()}`, { signal: controller.signal })
      .then((result) => setData(result))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [filters, page]);

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    setFilters({ q: q.trim(), semester: semester.trim() });
  }

  function handleClear() {
    setQ('');
    setSemester('');
    setPage(1);
    setFilters({ q: '', semester: '' });
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.page_size));
  const hasFilters = Boolean(filters.q || filters.semester);

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Student</p>
          <h1>Browse courses</h1>
          <p className="muted">Search the catalog and check weekly class times.</p>
        </div>
      </div>

      <form className="card search-form" onSubmit={handleSearch}>
        <label className="field">
          <span>Search</span>
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Course code or name"
            maxLength={100}
          />
        </label>
        <label className="field">
          <span>Semester</span>
          <input
            value={semester}
            onChange={(event) => setSemester(event.target.value)}
            placeholder="e.g. 2026-Fall"
            maxLength={30}
          />
        </label>
        <div className="actions">
          <button type="submit" className="button primary">
            Search
          </button>
          <button type="button" className="button ghost" onClick={handleClear}>
            Clear
          </button>
        </div>
      </form>

      <Alert>{error}</Alert>

      {loading ? (
        <p className="muted">Loading courses…</p>
      ) : data.items.length === 0 ? (
        <div className="card empty">
          <p>{hasFilters ? 'No courses match your search.' : 'No courses published yet.'}</p>
          {hasFilters ? (
            <button type="button" className="button ghost" onClick={handleClear}>
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <p className="muted result-count">
            {data.total} course{data.total === 1 ? '' : 's'} found
          </p>
          <div className="table-wrap card">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Course</th>
                  <th>Semester</th>
                  <th>Instructor</th>
                  <th>Schedule</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.items.map((course) => (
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
                              {dayName(slot.day_of_week)}{' '}
                              {formatRange(slot.start_time, slot.end_time)}{' '}
                              <span className="muted">· {slot.room}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td>
                      <Link
                        to={`/student/courses/${course.id}`}
                        className="button small ghost"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="pagination">
              <button
                type="button"
                className="button ghost small"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
              >
                Previous
              </button>
              <span className="muted">
                Page {data.page} of {totalPages}
              </span>
              <button
                type="button"
                className="button ghost small"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages}
              >
                Next
              </button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
