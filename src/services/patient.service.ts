import { IPatient } from '../models/patient.model';
import * as patientRepository from '../repositories/patient.repository';
import * as usersRepository from '../repositories/users.repository';
import { CreatePatientDto, UpdatePatientDto } from '../schemas/patient.schema';
import { AppError } from '../errors/AppError';
import { uploadToCloudinary, deleteFromCloudinary } from './upload.service';
import { sendPatientCreatedEmail } from './email.service';

// ============================================
// SERVICIO DE PACIENTES
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: Foto en Cloudinary + email de notificación al crear
// ============================================

export async function getAll(): Promise<IPatient[]> {
  return patientRepository.findAll();
}

export async function getById(id: string): Promise<IPatient> {
  const patient = await patientRepository.findById(id);
  if (!patient) {
    throw new AppError(404, 'Paciente no encontrado');
  }
  return patient;
}

export async function getByEmail(email: string): Promise<IPatient | null> {
  return patientRepository.findByEmail(email);
}

export async function create(
  dto: CreatePatientDto,
  userId: string
): Promise<IPatient> {
  // Verificar que no exista un paciente con el mismo email
  const existing = await patientRepository.findByEmail(dto.email);
  if (existing) {
    throw new AppError(409, 'Ya existe un paciente con este email');
  }

  const patient = await patientRepository.create(dto, userId);

  // Semana 10: notificar al usuario que registró el paciente.
  // Best-effort: un fallo en la notificación nunca debe romper la creación.
  try {
    const creator = await usersRepository.findById(userId);
    if (creator) {
      const fullName = `${patient.firstName} ${patient.lastName}`;
      sendPatientCreatedEmail(creator.email, creator.name, fullName).catch((err) =>
        console.error('Error enviando email de notificación:', err)
      );
    }
  } catch (err) {
    console.error('Error buscando al usuario para la notificación:', err);
  }

  return patient;
}

export async function update(
  id: string,
  dto: UpdatePatientDto
): Promise<IPatient> {
  const patient = await patientRepository.findById(id);
  if (!patient) {
    throw new AppError(404, 'Paciente no encontrado');
  }
  const updated = await patientRepository.updateById(id, dto);
  if (!updated) {
    throw new AppError(404, 'Paciente no encontrado');
  }
  return updated;
}

/**
 * Semana 10 — PUT /patients/:id/photo
 * Sube la foto del paciente (recurso principal del dominio) a Cloudinary.
 * Valida MIME/tamaño en el middleware Multer.
 * Elimina la foto anterior (public_id) antes de subir la nueva.
 */
export async function updatePhoto(
  id: string,
  file: Express.Multer.File
): Promise<IPatient> {
  const patient = await patientRepository.findByIdWithPhoto(id);
  if (!patient) {
    throw new AppError(404, 'Paciente no encontrado');
  }

  // Eliminar la foto anterior de Cloudinary si existe
  if (patient.photoPublicId) {
    await deleteFromCloudinary(patient.photoPublicId);
  }

  const { url, publicId } = await uploadToCloudinary(file.buffer, 'rehab/patients');

  const updated = await patientRepository.updatePhoto(id, url, publicId);
  if (!updated) {
    throw new AppError(500, 'Error al actualizar la foto del paciente');
  }
  return updated;
}

export async function remove(id: string): Promise<void> {
  const deleted = await patientRepository.deleteById(id);
  if (!deleted) {
    throw new AppError(404, 'Paciente no encontrado');
  }
}
