import { useState } from 'react';

import Alert from './Alert.jsx';

export default function CourseForm({ initial, submitLabel = 'Save course', onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    course_code: initial?.course_code ?? '',
    name: initial?.name ?? '',
    semester: initial?.semester ?? '',
    instructor: initial?.instructor ?? '',
    description: initial?.description ?? '',
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSubmit({
        course_code: values.course_code.trim(),
        name: values.name.trim(),
        semester: values.semester.trim(),
        instructor: values.instructor.trim() || null,
        description: values.description.trim() || null,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <Alert>{error}</Alert>
      <div className="form-grid">
        <label className="field">
          <span>Course code</span>
          <input
            value={values.course_code}
            onChange={update('course_code')}
            maxLength={20}
            placeholder="e.g. CS102"
            required
          />
        </label>
        <label className="field">
          <span>Semester</span>
          <input
            value={values.semester}
            onChange={update('semester')}
            maxLength={30}
            placeholder="e.g. 2026-Fall"
            required
          />
        </label>
        <label className="field field-wide">
          <span>Course name</span>
          <input
            value={values.name}
            onChange={update('name')}
            maxLength={150}
            required
          />
        </label>
        <label className="field field-wide">
          <span>Instructor (optional)</span>
          <input
            value={values.instructor}
            onChange={update('instructor')}
            maxLength={100}
            placeholder="e.g. Dr. Alice Nguyen"
          />
        </label>
        <label className="field field-wide">
          <span>Description</span>
          <textarea
            value={values.description}
            onChange={update('description')}
            rows={4}
            maxLength={5000}
            placeholder="What will students learn?"
          />
        </label>
      </div>
      <div className="actions">
        <button type="submit" className="button primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
        {onCancel ? (
          <button type="button" className="button ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
