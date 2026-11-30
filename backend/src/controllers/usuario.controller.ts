import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User';
import { Matricula } from '../models/Matricula';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { passwordSchema } from './auth.controller';

export const usuarioCrearSchema = z.object({
  nombre: z.string().trim().min(2),
  correo: z.string().trim().toLowerCase().email('Correo no válido'),
  password: passwordSchema,
  rol: z.enum(['admin', 'cliente']).default('cliente')
});

export const usuarioActualizarSchema = z.object({
  nombre: z.string().trim().min(2).optional(),
  rol: z.enum(['admin', 'cliente']).optional(),
  activo: z.boolean().optional()
});

export const listar = asyncHandler(async (_req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});

export const crear = asyncHandler(async (req, res) => {
  const { nombre, correo, password, rol } = req.body;
  const usuario = await User.create({ nombre, correo, rol, password: await bcrypt.hash(password, 10) });
  res.status(201).json(usuario);
});

export const actualizar = asyncHandler(async (req, res) => {
  if (req.params.id === req.user!.id && (req.body.rol === 'cliente' || req.body.activo === false)) {
    throw new AppError(400, 'No puedes quitarte el rol de admin ni desactivarte a ti mismo');
  }
  const usuario = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!usuario) throw new AppError(404, 'Usuario no encontrado');
  res.json(usuario);
});

export const eliminar = asyncHandler(async (req, res) => {
  if (req.params.id === req.user!.id) throw new AppError(400, 'No puedes eliminar tu propia cuenta');
  if (await Matricula.exists({ usuario: req.params.id })) {
    throw new AppError(409, 'El usuario tiene matrículas registradas; desactívalo en lugar de eliminarlo');
  }
  const usuario = await User.findByIdAndDelete(req.params.id);
  if (!usuario) throw new AppError(404, 'Usuario no encontrado');
  res.json({ message: 'Usuario eliminado' });
});
