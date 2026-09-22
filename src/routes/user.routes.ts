import { Router } from 'express';
import * as usersController from '../controllers/users.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { uploadAvatar } from '../middlewares/upload.middleware';

// ============================================
// RUTAS DE USUARIOS
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: File Uploads
//
// PUT /api/v1/users/me/avatar — subir avatar (campo "avatar")
//   - Requiere autenticación (cookie HttpOnly)
//   - MIME: JPEG, PNG, WebP — máximo 5 MB
// ============================================

const router = Router();

router.put(
  '/me/avatar',
  authMiddleware,
  uploadAvatar.single('avatar'),
  usersController.updateAvatar
);

export default router;
