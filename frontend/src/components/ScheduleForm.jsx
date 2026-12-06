import { useState } from 'react';

import { DAY_NAMES, toTimeInput } from '../utils/format.js';
import Alert from './Alert.jsx';

function initialValues(initial) {
  return {
    day_of_week: String(initial?.day_of_week ?? 1),
    start_time: toTimeInput(initial?.start_time) || '09:00',
    end_time: toTimeInput(initial?.end_time) || '10:00',
    room: initial?.room ?? '',
  };
}

export default function ScheduleForm({ initial, submitLabel = 'Add slot', onSubmit, onCancel }) {
  const [values, setValues] = useState(() => initialValues(initial));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (values.end_time <= values.start_time) {
      setError('End time must be after start time.');
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        day_of_week: Number(values.day_of_week),
        start_time: values.start_time,
        end_time: values.end_time,
        room: values.room.trim(),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <Alert>{error}</Alert>
      <div className="form-grid">
        <label className="field">
          <span>Day</span>
          <select value={values.day_of_week} onChange={update('day_of_week')}>
            {DAY_NAMES.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Room</span>
          <input
            value={values.room}
            onChange={update('room')}
            maxLength={50}
            placeholder="e.g. A-101"
            required
          />
        </label>
        <label className="field">
          <span>Start</span>
          <input type="time" value={values.start_time} onChange={update('start_time')} required />
        </label>
        <label className="field">
          <span>End</span>
          <input type="time" value={values.end_time} onChange={update('end_time')} required />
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
