import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleLabel = {
  admin: 'Administrator',
  manager: 'Manager',
  employee: 'Employee',
};

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark">F</span>
        <span className="brand-name">Flowdesk</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
          Board
        </NavLink>
        {(user?.role === 'admin' || user?.role === 'manager') && (
          <NavLink to="/team" className={({ isActive }) => (isActive ? 'active' : '')}>
            Team
          </NavLink>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{roleLabel[user?.role]}</div>
          </div>
        </div>
        <button className="btn-ghost" onClick={logout}>
          Sign out
        </button>
      </div>
    </aside>
  );
}
