import Logo from './Logo';
import Button from '../ui/Button';

/**
 * Cabecera: logo a la izquierda y un único apartado a la derecha.
 * - Sin sesión: "Login" (único apartado).
 * - Con sesión: nombre + "Salir".
 */
export default function Header({ user, onLogout }) {
  return (
    <header className="header">
      <div className="container header__inner">
        <a href="/" className="brand-link" aria-label="Ziven Incident, inicio" style={{ textDecoration: 'none' }}>
          <Logo />
        </a>

        {user ? (
          <div className="header__user">
            <span className="muted">
              {user.name} · {user.role === 'admin' ? 'Administrador' : 'Reportante'}
            </span>
            <Button variant="outline" onClick={onLogout}>
              Salir
            </Button>
          </div>
        ) : (
          <Button as="a" href="#login" variant="outline">
            Login
          </Button>
        )}
      </div>
    </header>
  );
}
