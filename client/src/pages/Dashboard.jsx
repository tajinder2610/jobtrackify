import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { STATUSES, label } from '../constants.js';

export default function Dashboard() {
  const [apps, setApps] = useState([]);
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [list, stats] = await Promise.all([api('/applications'), api('/applications/stats')]);
      setApps(list);
      setCounts(stats);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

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
        <div className="stat"><strong>{counts ? counts.total : '–'}</strong><span>All</span></div>
        {STATUSES.map((status) => (
          <div key={status} className="stat">
            <strong>{counts ? counts.counts[status] : '–'}</strong><span>{label(status)}</span>
          </div>
        ))}
      </div>
      {error && <div className="alert" role="alert">{error} <button className="link" onClick={load}>Retry</button></div>}
      {loading && <p className="muted center">Loading…</p>}
      {!loading && !error && apps.length === 0 && <p className="muted center">No applications found.</p>}
      <ul className="list">
        {apps.map((app) => (
          <li key={app.id} className="card item">
            <div className="grow">
              <h3>{app.company}</h3>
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
