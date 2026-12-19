import { useEffect, useState, useCallback } from 'react';
import { request } from './api';

const emptyForm = { title: '', description: '', category: 'Other', priority: 'Medium' };

export default function Dashboard({ token, user, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
      setTickets(await request(`/tickets?${params}`, { token }));
      setError('');
    } catch (err) {
      setError(err.message);
      if (err.message.startsWith('Not authorized')) onLogout();
    } finally {
      setLoading(false);
    }
  }, [filters, token, onLogout]);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e) => {
    e.preventDefault();
    try {
      await request('/tickets', { method: 'POST', body: form, token });
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const setStatus = async (id, status) => {
    try {
      await request(`/tickets/${id}`, { method: 'PUT', body: { status }, token });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this ticket?')) return;
    try {
      await request(`/tickets/${id}`, { method: 'DELETE', token });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const count = (s) => tickets.filter((t) => t.status === s).length;

  return (
    <div className="dash">
      <header>
        <h1>IT Helpdesk Tracker</h1>
        <div>
          <span>{user.name}</span> <button onClick={onLogout}>Log out</button>
        </div>
      </header>

      <div className="stats">
        <div className="card">Open: {count('Open')}</div>
        <div className="card">In Progress: {count('In Progress')}</div>
        <div className="card">Resolved: {count('Resolved')}</div>
      </div>

      <form className="card" onSubmit={create}>
        <h2>New ticket</h2>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea placeholder="Describe the problem" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="row">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {['Network', 'Hardware', 'Software', 'Account', 'Other'].map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            {['Low', 'Medium', 'High'].map((p) => <option key={p}>{p}</option>)}
          </select>
          <button>Add ticket</button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="row filters">
        <input placeholder="Search title" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          {['Open', 'In Progress', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All priorities</option>
          {['Low', 'Medium', 'High'].map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : tickets.length === 0 ? (
        <p>No tickets found.</p>
      ) : (
        tickets.map((t) => (
          <div className="card ticket" key={t._id}>
            <div>
              <strong>{t.title}</strong>
              <p>{t.description}</p>
              <small>{t.category} · {t.priority} priority · {new Date(t.createdAt).toLocaleDateString()}</small>
            </div>
            <div className="actions">
              <select value={t.status} onChange={(e) => setStatus(t._id, e.target.value)}>
                {['Open', 'In Progress', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="danger" onClick={() => remove(t._id)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}