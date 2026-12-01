import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Dashboard() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setApps(await api('/applications'));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <>
      <h1>My applications</h1>
      {error && <div className="alert" role="alert">{error} <button className="link" onClick={load}>Retry</button></div>}
      {loading && <p className="muted center">Loading…</p>}
      {!loading && !error && apps.length === 0 && <p className="muted center">No applications found.</p>}
      <ul className="list">
        {apps.map((app) => (
          <li key={app.id} className="card item">
            <div>
              <h3>{app.company}</h3>
              <p>{app.role}</p>
              <p className="muted small">Applied {app.applied_date}</p>
              {app.notes && <p className="small notes">{app.notes}</p>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
