import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { Rol } from '../models/User';

interface Payload {
  sub: string;
  rol: Rol;
}

const leerToken = (req: Request): string | null => {
  const h = req.headers.authorization;
  return h && h.startsWith('Bearer ') ? h.slice(7) : null;
};

/** Exige un JWT válido. */
export const autenticar = (req: Request, _res: Response, next: NextFunction) => {
  const token = leerToken(req);
  if (!token) return next(new AppError(401, 'Token no proporcionado'));
  try {
    const p = jwt.verify(token, env.jwtSecret) as unknown as Payload;
    req.user = { id: p.sub, rol: p.rol };
    next();
  } catch {
    next(new AppError(401, 'Token inválido o expirado'));
  }
};

/** Si hay token válido carga req.user, pero no falla si no hay. */
export const autenticarOpcional = (req: Request, _res: Response, next: NextFunction) => {
  const token = leerToken(req);
  if (token) {
    try {
      const p = jwt.verify(token, env.jwtSecret) as unknown as Payload;
      req.user = { id: p.sub, rol: p.rol };
    } catch {
      /* se trata como visitante */
    }
  }
  next();
};

/** Restringe el acceso por rol. */
export const autorizar =
  (...roles: Rol[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError(401, 'No autenticado'));
    if (!roles.includes(req.user.rol)) return next(new AppError(403, 'No tienes permisos para esta acción'));
    next();
  };
