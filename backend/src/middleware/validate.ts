import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

export const validar =
  (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction) => {
    const r = schema.safeParse(req.body);
    if (!r.success) return next(r.error);
    req.body = r.data;
    next();
  };
