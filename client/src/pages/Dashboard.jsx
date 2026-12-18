import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { STATUSES } from '../constants';
import ApplicationForm from '../components/ApplicationForm';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: '', q: '', sort: '-appliedDate' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | application object

  const load = useCallback(async () => {
    setError('');
    try {
      const [list, s] = await Promise.all([api.listApplications(filters), api.stats()]);
      setItems(list.items);
      setStats(s);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounce so typing in search doesn't fire a request per keystroke
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const save = async (form) => {
    if (editing === 'new') await api.createApplication(form);
    else await api.updateApplication(editing._id, form);
    setEditing(null);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try { await api.deleteApplication(id); load(); } catch (err) { setError(err.message); }
  };

  const changeStatus = async (item, status) => {
    try { await api.updateApplication(item._id, { status }); load(); } catch (err) { setError(err.message); }
  };

  return (
    <div className="container">
      <header className="row between">
        <h1>Job Tracker</h1>
        <div className="row">
          <span className="muted">{user.name}</span>
          <button className="btn" onClick={logout}>Log out</button>
        </div>
      </header>

      {stats && (
        <section className="stats">
          <div className="stat"><strong>{stats.total}</strong><span>Total</span></div>
          {STATUSES.map((s) => (
            <div className="stat" key={s}><strong>{stats.byStatus[s]}</strong><span>{s}</span></div>
          ))}
        </section>
      )}

      <section className="row filters">
        <input placeholder="Search company or role…" value={filters.q}
          onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
          <option value="-appliedDate">Newest first</option>
          <option value="appliedDate">Oldest first</option>
          <option value="company">Company A–Z</option>
        </select>
        <button className="btn primary" onClick={() => setEditing('new')}>+ Add</button>
      </section>

      {error && <div className="alert">{error}</div>}
      {loading ? <p className="center">Loading…</p> : items.length === 0 ? (
        <p className="center muted">No applications found. Add your first one!</p>
      ) : (
        <ul className="list">
          {items.map((a) => (
            <li className="card item" key={a._id}>
              <div>
                <h3>{a.role} <span className="muted">@ {a.company}</span></h3>
                <p className="muted small">
                  {a.location && `${a.location} · `}Applied {new Date(a.appliedDate).toLocaleDateString()}
                  {a.jobUrl && <> · <a href={a.jobUrl} target="_blank" rel="noreferrer">Posting</a></>}
                </p>
                {a.notes && <p className="small">{a.notes}</p>}
              </div>
              <div className="actions">
                <select className={`badge ${a.status}`} value={a.status} onChange={(e) => changeStatus(a, e.target.value)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="btn" onClick={() => setEditing(a)}>Edit</button>
                <button className="btn danger" onClick={() => remove(a._id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ApplicationForm initial={editing === 'new' ? null : editing} onSubmit={save} onCancel={() => setEditing(null)} />
      )}
    </div>
  );
}
