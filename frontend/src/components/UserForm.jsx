import { useState } from 'react';

import Alert from './Alert.jsx';

export default function UserForm({
  initial,
  isSelf = false,
  submitLabel = 'Save user',
  onSubmit,
  onCancel,
}) {
  const isEdit = Boolean(initial);
  const [values, setValues] = useState(() => ({
    username: initial?.username ?? '',
    display_name: initial?.display_name ?? '',
    role: initial?.role ?? 'student',
    password: '',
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
        username: values.username.trim(),
        display_name: values.display_name.trim(),
        role: values.role,
        password: values.password ? values.password : null,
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
          <span>User ID</span>
          <input
            value={values.username}
            onChange={update('username')}
            maxLength={50}
            required
          />
        </label>
        <label className="field">
          <span>Role</span>
          <select value={values.role} onChange={update('role')} disabled={isSelf}>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
          {isSelf ? <span className="muted field-hint">You cannot change your own role.</span> : null}
        </label>
        <label className="field field-wide">
          <span>Display name</span>
          <input
            value={values.display_name}
            onChange={update('display_name')}
            maxLength={100}
            required
          />
        </label>
        <label className="field field-wide">
          <span>{isEdit ? 'New password (optional)' : 'Password'}</span>
          <input
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={update('password')}
            minLength={8}
            maxLength={128}
            required={!isEdit}
            placeholder={isEdit ? 'Leave blank to keep the current password' : 'At least 8 characters'}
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
