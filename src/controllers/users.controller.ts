import { Request, Response, NextFunction } from 'express';
import * as usersService from '../services/users.service';
import { AppError } from '../errors/AppError';

// ============================================
// CONTROLADOR DE USUARIOS
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: Upload de avatar
// ============================================

export async function updateAvatar(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) throw new AppError(401, 'No autenticado');
    if (!req.file) throw new AppError(400, 'No se proporcionó ninguna imagen');

    const user = await usersService.updateAvatar(req.user.sub, req.file);
    res.status(200).json({ data: { user } });
  } catch (err) {
    next(err);
  }
}
