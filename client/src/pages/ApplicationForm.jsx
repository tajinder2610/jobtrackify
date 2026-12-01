import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { STATUSES, label } from '../constants.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function ApplicationForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ company: '', role: '', status: 'applied', applied_date: today(), notes: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function validate() {
    const nextErrors = {};
    if (!form.company.trim()) nextErrors.company = 'Company is required';
    if (!form.role.trim()) nextErrors.role = 'Role is required';
    if (!form.applied_date) nextErrors.applied_date = 'Date is required';
    if (form.notes.length > 2000) nextErrors.notes = 'Max 2000 characters';
    return nextErrors;
  }

  async function submit(ev) {
    ev.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setApiError('');
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      await api('/applications', { method: 'POST', body: form });
      navigate('/');
    } catch (err) {
      setErrors(err.details || {});
      setApiError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card auth" onSubmit={submit} noValidate>
      <h1>Add application</h1>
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
          {STATUSES.map((status) => <option key={status} value={status}>{label(status)}</option>)}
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
