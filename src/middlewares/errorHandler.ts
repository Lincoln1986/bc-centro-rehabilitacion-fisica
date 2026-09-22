import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { AppError } from '../errors/AppError';
import { ZodError } from 'zod';

// ============================================
// MIDDLEWARE GLOBAL DE ERRORES
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 08: Agregado manejo de ZodError (422)
// Semana 10: Agregado manejo de MulterError (400) para uploads
// ============================================

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // MulterError — errores del middleware de upload (tamaño, cantidad, etc.)
  if (err instanceof multer.MulterError) {
    const messages: Record<string, string> = {
      LIMIT_FILE_SIZE: 'El archivo supera el tamaño máximo permitido (5 MB)',
      LIMIT_FILE_COUNT: 'Se excedió el número máximo de archivos',
      LIMIT_UNEXPECTED_FILE: 'Campo de archivo inesperado',
    };
    res
      .status(400)
      .json({ error: messages[err.code] ?? `Error de carga: ${err.message}` });
    return;
  }

  // AppError — errores operacionales controlados
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // ZodError — errores de validación de schemas
  if (err instanceof ZodError) {
    const messages = err.issues.map((issue) => issue.message);
    res.status(422).json({ error: 'Error de validación', details: messages });
    return;
  }

  // Error interno — no exponer stack trace en producción
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
