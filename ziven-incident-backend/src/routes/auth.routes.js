import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as ctrl from '../controllers/auth.controller.js';
import { validarLogin } from '../validators/auth.validator.js';

const router = Router();

const limitarLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'DEMASIADOS_INTENTOS',
      message: 'Demasiados intentos de inicio de sesión. Intenta de nuevo en 15 minutos',
    },
  },
});

router.post('/login', limitarLogin, validarLogin, ctrl.login);

export default router;
