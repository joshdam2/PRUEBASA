import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME_POR_ROL, cap } from '../constants.js';

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="topbar">
        <Link to={HOME_POR_ROL[user.rol]} className="brand">Ziven Incident</Link>
        <span>{user.nombre} · {cap(user.rol)}</span>
        <button className="link" onClick={logout}>Cerrar sesión</button>
      </header>
      <main className="container"><Outlet /></main>
    </>
  );
}
