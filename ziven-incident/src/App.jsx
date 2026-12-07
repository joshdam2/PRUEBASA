import { useState } from 'react';
import Header from './components/layout/Header';
import LoginPage from './pages/LoginPage';
import ReporterPage from './pages/ReporterPage';
import AdminPage from './pages/AdminPage';
import { INITIAL_INCIDENTS } from './data/mock';

/**
 * Estado global mínimo (demo con datos locales).
 * Roles: 'reportante' | 'admin'. Los técnicos son solo datos, no usuarios.
 * Sustituye el login y las mutaciones por llamadas a tu API cuando conectes el backend.
 */
export default function App() {
  const [user, setUser] = useState(null);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);

  const login = (email) => {
    const role = email.startsWith('admin') ? 'admin' : 'reportante';
    const raw = email.split('@')[0];
    setUser({ email, role, name: raw.charAt(0).toUpperCase() + raw.slice(1) });
  };

  const logout = () => setUser(null);

  const createIncident = (data) =>
    setIncidents((prev) => [
      {
        ...data,
        id: `INC-${String(prev.length + 1).padStart(3, '0')}`,
        estado: 'Reportada', // el reportante nunca elige el estado
        tecnicoId: null,
        reportante: user.email,
        fecha: new Date().toISOString(),
      },
      ...prev,
    ]);

  const patch = (id, changes) =>
    setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, ...changes } : i)));

  const assignTechnician = (id, tecnicoId) => {
    const current = incidents.find((i) => i.id === id);
    let estado = current.estado;
    if (tecnicoId && estado === 'Reportada') estado = 'Asignada';
    if (!tecnicoId) estado = 'Reportada';
    patch(id, { tecnicoId, estado });
  };

  const changeStatus = (id, estado) => patch(id, { estado });

  return (
    <>
      <Header user={user} onLogout={logout} />
      {!user && <LoginPage onLogin={login} />}
      {user?.role === 'reportante' && (
        <ReporterPage user={user} incidents={incidents} onCreate={createIncident} />
      )}
      {user?.role === 'admin' && (
        <AdminPage incidents={incidents} onAssign={assignTechnician} onStatusChange={changeStatus} />
      )}
    </>
  );
}
