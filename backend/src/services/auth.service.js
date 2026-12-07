import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

// Hash de relleno: se compara aunque el usuario no exista para igualar tiempos de respuesta
const DUMMY_HASH = bcrypt.hashSync('relleno-anti-timing', env.bcryptRounds);

export async function login({ email, password }) {
  const { rows } = await query(
    'SELECT id, nombre, email, password_hash, rol FROM usuarios WHERE email = $1',
    [email],
  );
  const user = rows[0];

  const coincide = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !coincide) {
    throw new AppError(401, 'Credenciales inválidas', { code: 'CREDENCIALES_INVALIDAS' });
  }

  const token = jwt.sign({ rol: user.rol }, env.jwtSecret, {
    algorithm: 'HS256',
    subject: String(user.id),
    expiresIn: env.jwtExpiresIn,
  });

  return {
    token,
    tipo: 'Bearer',
    expira_en: env.jwtExpiresIn,
    usuario: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol },
  };
}

export async function findUserById(id) {
  if (!Number.isInteger(id)) return null;
  const { rows } = await query('SELECT id, nombre, email, rol FROM usuarios WHERE id = $1', [id]);
  return rows[0] ?? null;
}
