import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { AppError } from '../errors/AppError';
import * as usersRepository from '../repositories/users.repository';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { RegisterDto, LoginDto } from '../schemas/auth.schema';
import { IUser } from '../models/user.model';
import { sendWelcomeEmail, sendResetPasswordEmail } from './email.service';

// ============================================
// SERVICIO DE AUTENTICACIÓN
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 07: Autenticación JWT
// Semana 10: Email de bienvenida + reset de contraseña con token temporal
// ============================================

const SALT_ROUNDS = 10;
const COOKIE_ACCESS_MAX_AGE = 15 * 60 * 1000; // 15 minutos
const COOKIE_REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 días
const RESET_TOKEN_MAX_AGE_MS = 60 * 60 * 1000; // 1 hora

export interface TokenCookieOptions {
  accessToken: string;
  refreshToken: string;
  accessMaxAge: number;
  refreshMaxAge: number;
}

export async function register(dto: RegisterDto): Promise<IUser> {
  const existing = await usersRepository.findByEmail(dto.email);
  if (existing) throw new AppError(409, 'El email ya está registrado');

  const hashedPassword = await bcrypt.hash(dto.password, SALT_ROUNDS);
  const user = await usersRepository.create({ ...dto, password: hashedPassword });

  // Semana 10: email de bienvenida (fire-and-forget — no bloquea la respuesta)
  sendWelcomeEmail(user.email, user.name).catch((err) =>
    console.error('Error enviando email de bienvenida:', err)
  );

  return user;
}

export async function login(dto: LoginDto): Promise<TokenCookieOptions> {
  const user = await usersRepository.findByEmailWithPassword(dto.email);

  // Mismo mensaje para email no encontrado Y contraseña incorrecta
  // — previene user enumeration attacks
  if (!user) throw new AppError(401, 'Credenciales inválidas');

  const isMatch = await bcrypt.compare(dto.password, user.password);
  if (!isMatch) throw new AppError(401, 'Credenciales inválidas');

  const payload = { sub: user._id.toString(), email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken({ sub: user._id.toString() });

  // Almacenar HASH del refresh token — nunca el token en claro
  const hashedRefresh = await bcrypt.hash(refreshToken, SALT_ROUNDS);
  await usersRepository.updateRefreshToken(user._id.toString(), hashedRefresh);

  return {
    accessToken,
    refreshToken,
    accessMaxAge: COOKIE_ACCESS_MAX_AGE,
    refreshMaxAge: COOKIE_REFRESH_MAX_AGE,
  };
}

export async function refresh(incomingToken: string): Promise<TokenCookieOptions> {
  // 1. Verificar firma y expiración del refresh token
  let payload: { sub: string };
  try {
    payload = verifyRefreshToken(incomingToken) as { sub: string };
  } catch {
    throw new AppError(401, 'Refresh token inválido o expirado');
  }

  // 2. Cargar usuario con su hash de refresh token
  const user = await usersRepository.findByIdWithTokens(payload.sub);
  if (!user || !user.refreshToken) {
    throw new AppError(401, 'Sesión no válida');
  }

  // 3. Comparar token recibido con hash almacenado
  const isValid = await bcrypt.compare(incomingToken, user.refreshToken);
  if (!isValid) throw new AppError(401, 'Refresh token no coincide');

  // 4. Rotar: generar nuevos tokens
  const newPayload = { sub: user._id.toString(), email: user.email, role: user.role };
  const newAccessToken = signAccessToken(newPayload);
  const newRefreshToken = signRefreshToken({ sub: user._id.toString() });

  // 5. Guardar nuevo hash, invalidar el anterior
  const newHashedRefresh = await bcrypt.hash(newRefreshToken, SALT_ROUNDS);
  await usersRepository.updateRefreshToken(user._id.toString(), newHashedRefresh);

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    accessMaxAge: COOKIE_ACCESS_MAX_AGE,
    refreshMaxAge: COOKIE_REFRESH_MAX_AGE,
  };
}

export async function logout(userId: string): Promise<void> {
  // Invalidar refresh token en la base de datos
  await usersRepository.updateRefreshToken(userId, undefined);
}

export async function getMe(userId: string): Promise<IUser> {
  const user = await usersRepository.findById(userId);
  if (!user) throw new AppError(404, 'Usuario no encontrado');
  return user;
}

// ─── Semana 10: Reset de contraseña ─────────────────────────────────────────

/**
 * Paso 1 — Solicitar reset.
 * Genera un token aleatorio (32 bytes) con expiración de 1 hora,
 * lo persiste en el usuario y envía el email con el enlace.
 * Si el email no existe NO se revela (evita user enumeration).
 */
export async function forgotPassword(email: string): Promise<void> {
  const user = await usersRepository.findByEmail(email);
  if (!user) return; // respuesta idéntica en el controlador

  const rawToken = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + RESET_TOKEN_MAX_AGE_MS);

  await usersRepository.saveResetToken(String(user._id), rawToken, expiresAt);

  const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';
  const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}`;

  await sendResetPasswordEmail(user.email, user.name, resetUrl);
}

/**
 * Paso 2 — Usar el token.
 * Valida que el token exista y no haya expirado, actualiza la
 * contraseña y limpia el token (de un solo uso).
 */
export async function resetPassword(rawToken: string, newPassword: string): Promise<void> {
  const user = await usersRepository.findByResetToken(rawToken);
  if (!user) throw new AppError(400, 'Token inválido o expirado');

  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await usersRepository.updatePassword(String(user._id), hashedPassword);
}
