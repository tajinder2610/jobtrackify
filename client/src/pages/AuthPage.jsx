import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function validate() {
    const e = {};
    if (isSignup && form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!EMAIL_RE.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < (isSignup ? 8 : 1)) e.password = isSignup ? 'Password must be at least 8 characters' : 'Password is required';
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setApiError('');
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      if (isSignup) await signup(form.name.trim(), form.email, form.password);
      else await login(form.email, form.password);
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
      <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
      {apiError && <div className="alert" role="alert">{apiError}</div>}
      {isSignup && (
        <label>Name
          <input name="name" value={form.name} onChange={set} autoComplete="name" />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>
      )}
      <label>Email
        <input name="email" type="email" value={form.email} onChange={set} autoComplete="email" />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </label>
      <label>Password
        <input name="password" type="password" value={form.password} onChange={set} autoComplete={isSignup ? 'new-password' : 'current-password'} />
        {errors.password && <span className="field-error">{errors.password}</span>}
      </label>
      <button className="btn" disabled={loading}>{loading ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}</button>
      {!isSignup && (
        <button type="button" className="btn ghost" onClick={() => setForm({ ...form, email: 'demo@example.com', password: 'Demo1234!' })}>
          Fill demo login
        </button>
      )}
      <p className="muted center">
        {isSignup ? <>Have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/signup">Sign up</Link></>}
      </p>
    </form>
  );
}
