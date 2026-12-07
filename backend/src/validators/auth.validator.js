import { exigirCuerpo, validationError } from './common.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarLogin(req, res, next) {
  try {
    const body = exigirCuerpo(req);
    const errores = [];

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email) errores.push({ campo: 'email', mensaje: 'Es obligatorio' });
    else if (email.length > 150 || !EMAIL_RE.test(email)) {
      errores.push({ campo: 'email', mensaje: 'Formato de correo inválido' });
    }

    const password = body.password;
    if (typeof password !== 'string' || password.length === 0) {
      errores.push({ campo: 'password', mensaje: 'Es obligatoria' });
    } else if (password.length > 128) {
      errores.push({ campo: 'password', mensaje: 'Demasiado larga' });
    }

    if (errores.length) throw validationError(errores);
    req.body = { email, password };
    next();
  } catch (err) {
    next(err);
  }
}
