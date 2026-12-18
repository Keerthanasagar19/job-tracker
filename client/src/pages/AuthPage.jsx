import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(''); setFieldErrors({}); setBusy(true);
    try {
      if (isLogin) await login({ email: form.email, password: form.password });
      else await register(form);
    } catch (err) {
      setError(err.message);
      setFieldErrors(Object.fromEntries((err.errors || []).map((x) => [x.field, x.message])));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={onSubmit} noValidate>
        <h1>Job Tracker</h1>
        <p className="muted">{isLogin ? 'Sign in to your account' : 'Create your account'}</p>
        {error && <div className="alert">{error}</div>}
        {!isLogin && (
          <label>Name
            <input name="name" value={form.name} onChange={onChange} />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </label>
        )}
        <label>Email
          <input name="email" type="email" value={form.email} onChange={onChange} />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </label>
        <label>Password
          <input name="password" type="password" value={form.password} onChange={onChange} />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </label>
        <button className="btn primary" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Sign up'}</button>
        <p className="muted small">
          {isLogin ? <>No account? <Link to="/register">Register</Link></> : <>Have an account? <Link to="/login">Sign in</Link></>}
        </p>
      </form>
    </div>
  );
}
