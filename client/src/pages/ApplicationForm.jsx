import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { STATUSES, label } from '../constants.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function ApplicationForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const [form, setForm] = useState({ company: '', role: '', status: 'applied', applied_date: today(), notes: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    api(`/applications/${id}`)
      .then((a) => setForm({ company: a.company, role: a.role, status: a.status, applied_date: a.applied_date, notes: a.notes }))
      .catch((e) => setApiError(e.message))
      .finally(() => setLoading(false));
  }, [id, editing]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function validate() {
    const e = {};
    if (!form.company.trim()) e.company = 'Company is required';
    if (!form.role.trim()) e.role = 'Role is required';
    if (!form.applied_date) e.applied_date = 'Date is required';
    if (form.notes.length > 2000) e.notes = 'Max 2000 characters';
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setApiError('');
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await api(editing ? `/applications/${id}` : '/applications', { method: editing ? 'PUT' : 'POST', body: form });
      navigate('/');
    } catch (err) {
      setErrors(err.details || {});
      setApiError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="muted center">Loading…</p>;

  return (
    <form className="card auth" onSubmit={submit} noValidate>
      <h1>{editing ? 'Edit application' : 'Add application'}</h1>
      {apiError && <div className="alert" role="alert">{apiError}</div>}
      <label>Company
        <input name="company" value={form.company} onChange={set} />
        {errors.company && <span className="field-error">{errors.company}</span>}
      </label>
      <label>Role
        <input name="role" value={form.role} onChange={set} />
        {errors.role && <span className="field-error">{errors.role}</span>}
      </label>
      <label>Status
        <select name="status" value={form.status} onChange={set}>
          {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        {errors.status && <span className="field-error">{errors.status}</span>}
      </label>
      <label>Applied date
        <input name="applied_date" type="date" value={form.applied_date} onChange={set} />
        {errors.applied_date && <span className="field-error">{errors.applied_date}</span>}
      </label>
      <label>Notes
        <textarea name="notes" rows="4" value={form.notes} onChange={set} />
        {errors.notes && <span className="field-error">{errors.notes}</span>}
      </label>
      <div className="row">
        <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <Link to="/" className="btn ghost">Cancel</Link>
      </div>
    </form>
  );
}
