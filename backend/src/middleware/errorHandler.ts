import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

export const notFound = (_req: Request, res: Response) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
};

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) return res.status(err.status).json({ message: err.message });
  if (err instanceof ZodError) {
    const message = err.issues.map((i) => `${i.path.join('.') || 'dato'}: ${i.message}`).join('. ');
    return res.status(400).json({ message });
  }
  if (err?.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e: any) => e.message).join('. ');
    return res.status(400).json({ message });
  }
  if (err?.code === 11000) return res.status(409).json({ message: 'Ya existe un registro con ese valor único (correo)' });
  if (err?.name === 'CastError') return res.status(400).json({ message: 'ID o dato no válido' });
  console.error(err);
  res.status(500).json({ message: 'Error interno del servidor' });
};
