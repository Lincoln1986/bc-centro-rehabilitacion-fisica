import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';
import { AppError } from '../errors/AppError';

// ============================================
// SERVICIO DE UPLOADS (Cloudinary)
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: File Uploads
// ============================================

export interface UploadResult {
  url: string;
  publicId: string;
}

/**
 * Sube un buffer a Cloudinary usando upload_stream.
 * @param buffer - Contenido de la imagen (req.file.buffer)
 * @param folder - Carpeta en Cloudinary (ej: rehab/patients)
 * @param publicId - Identificador opcional (sobrescribe si ya existe)
 */
export function uploadToCloudinary(
  buffer: Buffer,
  folder: string,
  publicId?: string,
): Promise<UploadResult> {
  if (!isCloudinaryConfigured) {
    return Promise.reject(
      new AppError(500, 'Cloudinary no está configurado — revisa las variables de entorno'),
    );
  }

  return new Promise((resolve, reject) => {
    const options: Record<string, unknown> = {
      folder,
      resource_type: 'image',
    };
    if (publicId) options['public_id'] = publicId;

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        return reject(new AppError(500, 'Error al subir la imagen a Cloudinary'));
      }
      resolve({ url: result.secure_url, publicId: result.public_id });
    });

    stream.end(buffer);
  });
}

/**
 * Elimina una imagen de Cloudinary por su public_id.
 * Se llama antes de subir una nueva (avatar/foto anterior).
 */
export async function deleteFromCloudinary(publicId: string): Promise<void> {
  if (!isCloudinaryConfigured) {
    throw new AppError(500, 'Cloudinary no está configurado — revisa las variables de entorno');
  }
  await cloudinary.uploader.destroy(publicId);
}
