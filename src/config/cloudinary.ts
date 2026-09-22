import { v2 as cloudinary } from 'cloudinary';

// ============================================
// CONFIGURACIÓN DE CLOUDINARY
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: Uploads de imágenes (avatars y fotos de pacientes)
// ============================================

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;

/** true si las tres credenciales están presentes en el entorno */
export const isCloudinaryConfigured = Boolean(CLOUD_NAME && API_KEY && API_SECRET);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: CLOUD_NAME,
    api_key: API_KEY,
    api_secret: API_SECRET,
  });
}

export { cloudinary };
