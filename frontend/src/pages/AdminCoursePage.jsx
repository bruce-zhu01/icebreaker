import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Alert from '../components/Alert.jsx';
import CourseForm from '../components/CourseForm.jsx';
import ScheduleForm from '../components/ScheduleForm.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import { api } from '../api/client.js';

export default function AdminCoursePage() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [scheduleError, setScheduleError] = useState('');
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [busyScheduleId, setBusyScheduleId] = useState(null);

  const loadCourse = useCallback(
    async (signal) => {
      const data = await api(`/admin/courses/${id}`, { signal });
      setCourse(data);
      return data;
    },
    [id],
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    setNotFound(false);
    loadCourse(controller.signal)
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 404) setNotFound(true);
        else setLoadError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [loadCourse]);

  async function handleCourseSave(values) {
    const updated = await api(`/admin/courses/${id}`, { method: 'PUT', body: values });
    setCourse(updated);
  }

  async function handleScheduleSubmit(values) {
    if (editingSchedule) {
      await api(`/admin/courses/${id}/schedules/${editingSchedule.id}`, {
        method: 'PUT',
        body: values,
      });
    } else {
      await api(`/admin/courses/${id}/schedules`, { method: 'POST', body: values });
    }
    setEditingSchedule(null);
    await loadCourse();
  }

  async function handleDeleteSchedule(schedule) {
    const confirmed = window.confirm(
      `Delete the ${schedule.room} slot? This cannot be undone.`,
    );
    if (!confirmed) return;

    setBusyScheduleId(schedule.id);
    setScheduleError('');
    try {
      await api(`/admin/courses/${id}/schedules/${schedule.id}`, { method: 'DELETE' });
      if (editingSchedule?.id === schedule.id) setEditingSchedule(null);
      await loadCourse();
    } catch (err) {
      setScheduleError(err.message);
    } finally {
      setBusyScheduleId(null);
    }
  }

  if (loading) {
    return <p className="muted">Loading course…</p>;
  }

  if (notFound) {
    return (
      <div className="card empty">
        <h1>Course not found</h1>
        <Link to="/admin/courses" className="button primary">
          Back to courses
        </Link>
      </div>
    );
  }

  if (loadError) {
    return (
      <div>
        <Alert>{loadError}</Alert>
        <Link to="/admin/courses" className="button ghost">
          Back to courses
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
        <Link to="/admin/courses" className="button ghost">
          Back to courses
        </Link>
      </div>

      <div className="section-head">
        <h2>Course details</h2>
      </div>
      <CourseForm
        initial={course}
        submitLabel="Save changes"
        onSubmit={handleCourseSave}
      />

      <div className="grid-two schedule-grid">
        <div>
          <div className="section-head">
            <h2>{editingSchedule ? 'Edit schedule slot' : 'Add schedule slot'}</h2>
          </div>
          <div className="card">
            <ScheduleForm
              key={editingSchedule?.id ?? 'new'}
              initial={editingSchedule}
              submitLabel={editingSchedule ? 'Update slot' : 'Add slot'}
              onSubmit={handleScheduleSubmit}
              onCancel={editingSchedule ? () => setEditingSchedule(null) : null}
            />
          </div>
        </div>

        <div>
          <div className="section-head">
            <h2>Weekly schedule</h2>
          </div>
          <div className="card">
            <Alert>{scheduleError}</Alert>
            <ScheduleTable
              schedules={course.schedules}
              onEdit={(schedule) => {
                setScheduleError('');
                setEditingSchedule(schedule);
              }}
              onDelete={handleDeleteSchedule}
              busyId={busyScheduleId}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
