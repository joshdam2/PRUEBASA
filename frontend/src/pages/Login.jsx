import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HOME_POR_ROL } from '../constants.js';
import { ErrorBox } from '../components/Feedback.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to={HOME_POR_ROL[user.rol]} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try { const u = await login(email, password); navigate(HOME_POR_ROL[u.rol], { replace: true }); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="login">
      <form onSubmit={submit} className="form card">
        <h1>Ziven Incident</h1>
        <p className="muted">Ingresa con tu cuenta universitaria.</p>
        <label>Correo<input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Contraseña<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <ErrorBox message={error} />
        <button className="btn" disabled={busy}>{busy ? 'Ingresando…' : 'Iniciar sesión'}</button>
      </form>
    </div>
  );
}
