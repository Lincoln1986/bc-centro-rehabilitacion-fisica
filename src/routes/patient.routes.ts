import { Router } from 'express';
import * as patientController from '../controllers/patient.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/requireRole';
import { uploadPhoto } from '../middlewares/upload.middleware';

// ============================================
// RUTAS DE PACIENTES
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 08: RBAC — Roles diferenciados por ruta
// Semana 10: PUT /:id/photo — upload de foto a Cloudinary
//
// RBAC aplicado:
//   GET    — autenticados (cualquier rol)
//   POST   — autenticados (cualquier rol)
//   PATCH  — autenticados (cualquier rol)
//   PUT /photo — autenticados (cualquier rol)
//   DELETE — solo admin
// ============================================

const router = Router();

// Todas las rutas de este router requieren autenticación
router.use(authMiddleware);

// GET /api/v1/patients — listar todos los pacientes
router.get('/', patientController.getAll);

// GET /api/v1/patients/:id — obtener un paciente por ID
router.get('/:id', patientController.getById);

// POST /api/v1/patients — crear un nuevo paciente
router.post('/', patientController.create);

// PATCH /api/v1/patients/:id — actualizar un paciente
router.patch('/:id', patientController.update);

// PUT /api/v1/patients/:id/photo — subir foto del paciente (campo "photo")
// Semana 10: Multer memoryStorage + validación MIME (JPEG/PNG/WebP) y 5 MB
router.put(
  '/:id/photo',
  uploadPhoto.single('photo'),
  patientController.updatePhoto
);

// DELETE /api/v1/patients/:id — eliminar un paciente (solo admin)
router.delete('/:id', requireRole('admin'), patientController.remove);

export default router;
