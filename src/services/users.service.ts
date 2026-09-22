import { IUser } from '../models/user.model';
import * as usersRepository from '../repositories/users.repository';
import { uploadToCloudinary, deleteFromCloudinary } from './upload.service';
import { AppError } from '../errors/AppError';

// ============================================
// SERVICIO DE USUARIOS
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: Upload de avatar con Cloudinary
// ============================================

/**
 * PUT /api/v1/users/me/avatar
 * Sube el avatar del usuario autenticado a Cloudinary.
 * Elimina el avatar anterior (por public_id) antes de subir el nuevo.
 */
export async function updateAvatar(
  userId: string,
  file: Express.Multer.File
): Promise<IUser> {
  const user = await usersRepository.findById(userId);
  if (!user) throw new AppError(404, 'Usuario no encontrado');

  // Eliminar el avatar anterior si existe
  if (user.avatarPublicId) {
    await deleteFromCloudinary(user.avatarPublicId);
  }

  // publicId determinístico: user-<id> (sobrescribe si vuelve a subir)
  const { url, publicId } = await uploadToCloudinary(
    file.buffer,
    'rehab/avatars',
    `user-${userId}`
  );

  const updated = await usersRepository.updateAvatar(userId, url, publicId);
  if (!updated) throw new AppError(500, 'Error al actualizar el avatar');

  return updated;
}
