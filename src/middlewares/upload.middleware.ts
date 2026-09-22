import multer from 'multer';
import { AppError } from '../errors/AppError';

// ============================================
// MIDDLEWARE DE UPLOADS (Multer)
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: File Uploads
//
// - memoryStorage: el archivo queda en memoria como Buffer,
//   ideal para subirlo directo a Cloudinary (upload_stream).
// - fileFilter: valida el tipo MIME (JPEG, PNG, WebP).
// - limits: máximo 5 MB por archivo.
// ============================================

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const imageFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(400, 'Solo se permiten imágenes JPEG, PNG y WebP'));
  }
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// Avatar del usuario: campo "avatar"
export const uploadAvatar = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: imageFilter,
});

// Foto del paciente (recurso principal del dominio): campo "photo"
export const uploadPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: imageFilter,
});
