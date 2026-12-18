import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Check, List, Logout, User } from '../icons.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark"><Check width={16} height={16} strokeWidth={3} /></span>GetFly To-Do</div>
        <nav className="topnav" aria-label="Main">
          <NavLink to="/" end><List /> Tasks</NavLink>
          <NavLink to="/profile"><User /> Profile</NavLink>
        </nav>
        <div className="topbar-right">
          <ThemeToggle />
          <span className="avatar" title={user.email}>{initials}</span>
          <button className="btn ghost" onClick={() => { logout(); navigate('/login'); }}><Logout /> Log out</button>
        </div>
      </header>
      <main className="main"><Outlet /></main>
    </div>
  );
}
