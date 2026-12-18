import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import AuthShell from '../components/AuthShell.jsx';

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try { await login(form); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to see your tasks." footer={<>New here? <Link to="/register">Create an account</Link></>}>
      <form onSubmit={submit} className="stack">
        <label className="field">Email
          <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" autoFocus />
        </label>
        <label className="field">Password
          <input type="password" value={form.password} onChange={set('password')} required autoComplete="current-password" />
        </label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="btn primary block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </AuthShell>
  );
}
