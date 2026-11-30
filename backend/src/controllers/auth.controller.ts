import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { User } from '../models/User';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .regex(/[A-Za-z]/, 'La contraseña debe incluir una letra')
  .regex(/\d/, 'La contraseña debe incluir un número');

export const registroSchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre es muy corto'),
  correo: z.string().trim().toLowerCase().email('Correo no válido'),
  password: passwordSchema
});

export const loginSchema = z.object({
  correo: z.string().trim().toLowerCase().email('Correo no válido'),
  password: z.string().min(1, 'La contraseña es obligatoria')
});

const firmar = (id: string, rol: string) =>
  jwt.sign({ sub: id, rol }, env.jwtSecret, { expiresIn: env.jwtExpires as SignOptions['expiresIn'] });

/** Registro público: siempre crea usuarios con rol "cliente". */
export const registrar = asyncHandler(async (req, res) => {
  const { nombre, correo, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const usuario = await User.create({ nombre, correo, password: hash, rol: 'cliente' });
  res.status(201).json({ token: firmar(usuario.id, usuario.rol), usuario });
});

export const login = asyncHandler(async (req, res) => {
  const { correo, password } = req.body;
  const usuario = await User.findOne({ correo }).select('+password');
  const ok = usuario ? await bcrypt.compare(password, usuario.password) : false;
  if (!usuario || !ok) throw new AppError(401, 'Credenciales incorrectas');
  if (!usuario.activo) throw new AppError(403, 'Tu cuenta está desactivada');
  res.json({ token: firmar(usuario.id, usuario.rol), usuario });
});

export const perfil = asyncHandler(async (req, res) => {
  const usuario = await User.findById(req.user!.id);
  if (!usuario || !usuario.activo) throw new AppError(401, 'Usuario no disponible');
  res.json(usuario);
});
