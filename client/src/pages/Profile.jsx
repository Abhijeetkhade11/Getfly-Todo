import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', bio: user.bio || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({ profile: '', pw: '' });
  const [busy, setBusy] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault();
    setErrors((x) => ({ ...x, profile: '' })); setBusy('profile');
    try {
      const { user: u } = await api.updateProfile(form);
      setUser(u);
      toast('Profile saved');
    } catch (err) { setErrors((x) => ({ ...x, profile: err.message })); }
    setBusy('');
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return setErrors((x) => ({ ...x, pw: 'New passwords do not match' }));
    setErrors((x) => ({ ...x, pw: '' })); setBusy('pw');
    try {
      await api.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast('Password changed');
    } catch (err) { setErrors((x) => ({ ...x, pw: err.message })); }
    setBusy('');
  };

  return (
    <div className="page narrow">
      <h1 className="page-title">Your profile</h1>
      <p className="muted">Member since {new Date(user.createdAt).toLocaleDateString([], { month: 'long', year: 'numeric' })}</p>

      <form className="panel stack" onSubmit={saveProfile}>
        <h2>Basic details</h2>
        <label className="field">Full name
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={80} />
        </label>
        <label className="field">Email
          <input value={user.email} disabled />
          <small>Your email is your sign-in and can't be changed.</small>
        </label>
        <label className="field">Phone
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={20} inputMode="tel" />
        </label>
        <label className="field">About you
          <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={280} />
          <small>{form.bio.length}/280</small>
        </label>
        {errors.profile && <div className="form-error" role="alert">{errors.profile}</div>}
        <div><button className="btn primary" disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving…' : 'Save changes'}</button></div>
      </form>

      <form className="panel stack" onSubmit={savePassword}>
        <h2>Change password</h2>
        <label className="field">Current password
          <input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required autoComplete="current-password" />
        </label>
        <label className="field">New password
          <input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required minLength={8} autoComplete="new-password" />
          <small>At least 8 characters</small>
        </label>
        <label className="field">Confirm new password
          <input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required autoComplete="new-password" />
        </label>
        {errors.pw && <div className="form-error" role="alert">{errors.pw}</div>}
        <div><button className="btn primary" disabled={busy === 'pw'}>{busy === 'pw' ? 'Updating…' : 'Update password'}</button></div>
      </form>
    </div>
  );
}
