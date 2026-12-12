import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Paneli' },
  { to: '/inventari', label: 'Inventari' },
  { to: '/klientet', label: 'Klientet' },
  { to: '/shitjet', label: 'Shitjet' },
  { to: '/servisi', label: 'Servisi' },
];

function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">
          Auto<span>Salloni</span>
        </div>
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="avatar">{user.fullName.charAt(0)}</div>
          <div>
            <strong>{user.fullName}</strong>
            <small>{user.role}</small>
          </div>
        </div>
        <button className="btn btn-ghost logout" onClick={logout}>
          Dil
        </button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
