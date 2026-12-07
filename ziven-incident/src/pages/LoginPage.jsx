import { useState } from 'react';
import Field from '../components/ui/Field';
import Button from '../components/ui/Button';

/** Una sola pantalla de acceso para los dos roles (reportante y admin). */
export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }
    setError('');
    onLogin(email.trim().toLowerCase());
  };

  return (
    <main className="container layout" id="login">
      <section className="layout__aside">
        <p className="eyebrow">Gestión de incidencias universitarias</p>
        <h1 className="login__title">
          Cada problema, <em>bien atendido</em>.
        </h1>
        <p className="login__lead">
          Reporta lo que ves, sigue su avance y mantén el campus funcionando. Ingresa con tu cuenta institucional.
        </p>
      </section>

      <section className="layout__main">
        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <h2 style={{ fontSize: '1.6rem' }}>Iniciar sesión</h2>
          <Field
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            placeholder="nombre@universidad.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error}
          />
          <Button type="submit" block>
            Acceder
          </Button>
          <p className="login__hint">
            Demo: usa <code>admin@ziven.edu</code> para el rol administrador o <code>estudiante@ziven.edu</code> para
            reportante, con cualquier contraseña.
          </p>
        </form>
      </section>
    </main>
  );
}
