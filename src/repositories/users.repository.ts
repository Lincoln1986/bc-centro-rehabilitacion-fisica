import { UserModel, IUser } from '../models/user.model';
import { RegisterDto } from '../schemas/auth.schema';

// ============================================
// REPOSITORIO DE USUARIOS
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 07: Autenticación JWT
// Semana 10: Avatar + tokens de reset de contraseña
// ============================================

export async function findByEmail(email: string): Promise<IUser | null> {
  return UserModel.findOne({ email });
}

export async function findByEmailWithPassword(email: string): Promise<IUser | null> {
  // select: false en password requiere solicitarla explícitamente
  return UserModel.findOne({ email }).select('+password');
}

export async function findByIdWithTokens(id: string): Promise<IUser | null> {
  return UserModel.findById(id).select('+password +refreshToken');
}

export async function findById(id: string): Promise<IUser | null> {
  return UserModel.findById(id);
}

export async function create(dto: RegisterDto): Promise<IUser> {
  return UserModel.create(dto);
}

export async function updateRefreshToken(
  id: string,
  hashedToken: string | undefined
): Promise<void> {
  await UserModel.findByIdAndUpdate(id, { refreshToken: hashedToken ?? null });
}

// ─── Semana 10: Avatar (Cloudinary) ─────────────────────────────────────────

export async function updateAvatar(
  id: string,
  avatarUrl: string,
  avatarPublicId: string
): Promise<IUser | null> {
  return UserModel.findByIdAndUpdate(id, { avatarUrl, avatarPublicId }, { new: true });
}

// ─── Semana 10: Reset de contraseña (token temporal 1 hora) ─────────────────

export async function saveResetToken(
  id: string,
  token: string,
  expiresAt: Date
): Promise<void> {
  await UserModel.findByIdAndUpdate(id, {
    resetPasswordToken: token,
    resetPasswordTokenExpiresAt: expiresAt,
  });
}

export async function findByResetToken(token: string): Promise<IUser | null> {
  return UserModel.findOne({
    resetPasswordToken: token,
    resetPasswordTokenExpiresAt: { $gt: new Date() },
  });
}

export async function updatePassword(id: string, hashedPassword: string): Promise<void> {
  await UserModel.findByIdAndUpdate(id, {
    password: hashedPassword,
    // limpiar el token usado — un solo uso
    $unset: { resetPasswordToken: '', resetPasswordTokenExpiresAt: '' },
  });
}
