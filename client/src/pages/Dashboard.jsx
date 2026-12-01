import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { STATUSES, label } from '../constants.js';

export default function Dashboard() {
  const [apps, setApps] = useState([]);
  const [counts, setCounts] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      if (status) query.set('status', status);
      if (debounced) query.set('search', debounced);
      const [list, stats] = await Promise.all([
        api(`/applications?${query}`),
        api('/applications/stats'),
      ]);
      setApps(list);
      setCounts(stats);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [status, debounced]);

  useEffect(() => { load(); }, [load]);

  async function remove(app) {
    if (!window.confirm(`Delete ${app.role} at ${app.company}?`)) return;
    setBusyId(app.id);
    try {
      await api(`/applications/${app.id}`, { method: 'DELETE' });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="row between">
        <h1>My applications</h1>
        <Link to="/applications/new" className="btn">+ Add</Link>
      </div>
      <div className="stats">
        <button className={`stat ${status === '' ? 'active' : ''}`} onClick={() => setStatus('')}>
          <strong>{counts ? counts.total : '–'}</strong><span>All</span>
        </button>
        {STATUSES.map((itemStatus) => (
          <button key={itemStatus} className={`stat ${status === itemStatus ? 'active' : ''}`} onClick={() => setStatus(itemStatus)}>
            <strong>{counts ? counts.counts[itemStatus] : '–'}</strong><span>{label(itemStatus)}</span>
          </button>
        ))}
      </div>
      <div className="row filters">
        <input type="search" placeholder="Search by company…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search by company" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((value) => <option key={value} value={value}>{label(value)}</option>)}
        </select>
      </div>
      {error && <div className="alert" role="alert">{error} <button className="link" onClick={load}>Retry</button></div>}
      {loading && <p className="muted center">Loading…</p>}
      {!loading && !error && apps.length === 0 && (
        <p className="muted center">No applications found. {!status && !debounced && <Link to="/applications/new">Add your first one.</Link>}</p>
      )}
      <ul className="list">
        {apps.map((app) => (
          <li key={app.id} className="card item">
            <div className="grow">
              <div className="row between">
                <h3>{app.company}</h3>
                <span className={`badge ${app.status}`}>{label(app.status)}</span>
              </div>
              <p>{app.role}</p>
              <p className="muted small">Applied {app.applied_date}</p>
              {app.notes && <p className="small notes">{app.notes}</p>}
            </div>
            <div className="row actions">
              <Link to={`/applications/${app.id}/edit`} className="btn ghost">Edit</Link>
              <button className="btn danger" disabled={busyId === app.id} onClick={() => remove(app)}>
                {busyId === app.id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
