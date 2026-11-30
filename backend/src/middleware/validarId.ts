import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError';

export const validarId = (req: Request, _res: Response, next: NextFunction) => {
  if (!mongoose.isValidObjectId(req.params.id)) return next(new AppError(400, 'ID no válido'));
  next();
};
