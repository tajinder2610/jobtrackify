import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(ev) {
    ev.preventDefault();
    const nextErrors = {};
    if (!EMAIL_RE.test(form.email)) nextErrors.email = 'Enter a valid email';
    if (!form.password) nextErrors.password = 'Password is required';
    setErrors(nextErrors);
    setApiError('');
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setErrors(err.details || {});
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card auth" onSubmit={submit} noValidate>
      <h1>Welcome back</h1>
      {apiError && <div className="alert" role="alert">{apiError}</div>}
      <label>Email
        <input name="email" type="email" value={form.email} onChange={set} autoComplete="email" />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </label>
      <label>Password
        <input name="password" type="password" value={form.password} onChange={set} autoComplete="current-password" />
        {errors.password && <span className="field-error">{errors.password}</span>}
      </label>
      <button className="btn" disabled={loading}>{loading ? 'Please wait…' : 'Log in'}</button>
    </form>
  );
}
