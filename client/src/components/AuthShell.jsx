import ThemeToggle from './ThemeToggle.jsx';
import { Check } from '../icons.jsx';

// Split layout used by Login and Register
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-art" aria-hidden="true">
        <div className="brand light"><span className="brand-mark"><Check width={16} height={16} strokeWidth={3} /></span>GetFly To-Do</div>
        <h2>Your tasks.<br />Only yours.</h2>
        <p>Every account is private. Nobody else can see, edit or finish what's on your list.</p>
        <div className="chips">
          <span className="chip c1"><i className="dot high" /> Send the project update</span>
          <span className="chip c2 done"><i className="tick"><Check width={11} height={11} strokeWidth={3.5} /></i> Book dentist</span>
          <span className="chip c3"><i className="dot medium" /> Review pull requests</span>
          <span className="chip c4"><i className="dot low" /> Plan weekend trip</span>
        </div>
      </aside>
      <section className="auth-form">
        <div className="auth-theme"><ThemeToggle /></div>
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="auth-foot">{footer}</p>
        </div>
      </section>
    </div>
  );
}
