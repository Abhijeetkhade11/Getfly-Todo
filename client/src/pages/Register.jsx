import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import AuthShell from '../components/AuthShell.jsx';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setError(''); setBusy(true);
    try { await register({ name: form.name, email: form.email, password: form.password }); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute." footer={<>Already registered? <Link to="/login">Sign in</Link></>}>
      <form onSubmit={submit} className="stack">
        <label className="field">Full name
          <input value={form.name} onChange={set('name')} required maxLength={80} autoComplete="name" autoFocus />
        </label>
        <label className="field">Email
          <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
        </label>
        <label className="field">Password
          <input type="password" value={form.password} onChange={set('password')} required minLength={8} autoComplete="new-password" />
          <small>At least 8 characters</small>
        </label>
        <label className="field">Confirm password
          <input type="password" value={form.confirm} onChange={set('confirm')} required autoComplete="new-password" />
        </label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="btn primary block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
