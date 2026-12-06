import { useCallback, useEffect, useState } from 'react';

import Alert from '../components/Alert.jsx';
import UserForm from '../components/UserForm.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';

const ROLE_LABELS = {
  admin: 'Admin',
  student: 'Student',
};

export default function AdminUsersPage() {
  const { user: currentUser, refreshUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadUsers = useCallback(async (signal) => {
    const data = await api('/admin/users', { signal });
    setUsers(data);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    loadUsers(controller.signal)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [loadUsers]);

  function openCreate() {
    setEditingUser(null);
    setError('');
    setFormOpen(true);
  }

  function openEdit(user) {
    setEditingUser(user);
    setError('');
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingUser(null);
  }

  async function handleSubmit(values) {
    if (editingUser) {
      await api(`/admin/users/${editingUser.id}`, { method: 'PUT', body: values });
      if (editingUser.id === currentUser?.id) {
        await refreshUser();
      }
    } else {
      await api('/admin/users', { method: 'POST', body: values });
    }
    closeForm();
    await loadUsers();
  }

  async function handleDelete(target) {
    const confirmed = window.confirm(
      `Delete the account "${target.username}" (${target.display_name})? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeletingId(target.id);
    setError('');
    try {
      await api(`/admin/users/${target.id}`, { method: 'DELETE' });
      setUsers((current) => current.filter((item) => item.id !== target.id));
      if (editingUser?.id === target.id) closeForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const needle = query.trim().toLowerCase();
  const visibleUsers = needle
    ? users.filter(
        (item) =>
          item.username.toLowerCase().includes(needle) ||
          item.display_name.toLowerCase().includes(needle),
      )
    : users;

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>User management</h1>
          <p className="muted">Manage admin and student accounts that can sign in.</p>
        </div>
        {formOpen ? null : (
          <button type="button" className="button primary" onClick={openCreate}>
            Add user
          </button>
        )}
      </div>

      <Alert>{error}</Alert>

      {formOpen ? (
        <>
          <div className="section-head">
            <h2>{editingUser ? `Edit ${editingUser.username}` : 'Add user'}</h2>
          </div>
          <UserForm
            key={editingUser?.id ?? 'new'}
            initial={editingUser}
            isSelf={editingUser?.id === currentUser?.id}
            submitLabel={editingUser ? 'Save changes' : 'Create user'}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
          <div className="section-head">
            <h2>All users</h2>
          </div>
        </>
      ) : null}

      <label className="field user-search">
        <span>Search</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="User ID or display name"
          maxLength={100}
        />
      </label>

      {loading ? (
        <p className="muted">Loading users…</p>
      ) : visibleUsers.length === 0 ? (
        <div className="card empty">
          <p>{needle ? 'No users match your search.' : 'No users yet.'}</p>
        </div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>User ID</th>
                <th>Display name</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((item) => {
                const isSelf = item.id === currentUser?.id;
                return (
                  <tr key={item.id}>
                    <td className="mono">
                      {item.username}
                      {isSelf ? <span className="muted"> (you)</span> : null}
                    </td>
                    <td>{item.display_name}</td>
                    <td>
                      <span className={`badge badge-${item.role}`}>
                        {ROLE_LABELS[item.role] ?? item.role}
                      </span>
                    </td>
                    <td className="row-actions">
                      <button
                        type="button"
                        className="button small ghost"
                        onClick={() => openEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="button small danger"
                        onClick={() => handleDelete(item)}
                        disabled={isSelf || deletingId === item.id}
                        title={isSelf ? 'You cannot delete your own account' : undefined}
                      >
                        {deletingId === item.id ? 'Deleting…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
