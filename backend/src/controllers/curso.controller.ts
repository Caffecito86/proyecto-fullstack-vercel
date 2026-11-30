import { z } from 'zod';
import { Curso } from '../models/Curso';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const cursoSchema = z.object({
  nombre: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres'),
  descripcion: z.string().trim().max(500).optional().default(''),
  categoria: z.string().trim().min(2).optional().default('General'),
  docente: z.string().trim().optional().default(''),
  creditos: z.coerce.number().int('Los créditos deben ser enteros').min(1),
  precio: z.coerce.number().min(0, 'El precio no puede ser negativo'),
  cupos: z.coerce.number().int('Los cupos deben ser enteros').min(0),
  activo: z.boolean().optional().default(true)
});

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Público: solo cursos activos. Un admin puede pedir ?todos=true. Soporta ?q= y ?categoria= */
export const listar = asyncHandler(async (req, res) => {
  const { q, categoria, todos } = req.query as Record<string, string | undefined>;
  const filtro: Record<string, unknown> = {};
  if (!(todos === 'true' && req.user?.rol === 'admin')) filtro.activo = true;
  if (categoria) filtro.categoria = categoria;
  if (q) {
    const rx = new RegExp(escapar(q), 'i');
    filtro.$or = [{ nombre: rx }, { descripcion: rx }, { docente: rx }];
  }
  res.json(await Curso.find(filtro).sort({ createdAt: -1 }).limit(200));
});

export const categorias = asyncHandler(async (_req, res) => {
  res.json(await Curso.distinct('categoria', { activo: true }));
});

export const obtener = asyncHandler(async (req, res) => {
  const curso = await Curso.findById(req.params.id);
  if (!curso || (!curso.activo && req.user?.rol !== 'admin')) throw new AppError(404, 'Curso no encontrado');
  res.json(curso);
});

export const crear = asyncHandler(async (req, res) => {
  res.status(201).json(await Curso.create(req.body));
});

export const actualizar = asyncHandler(async (req, res) => {
  const curso = await Curso.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!curso) throw new AppError(404, 'Curso no encontrado');
  res.json(curso);
});

export const eliminar = asyncHandler(async (req, res) => {
  const curso = await Curso.findByIdAndDelete(req.params.id);
  if (!curso) throw new AppError(404, 'Curso no encontrado');
  res.json({ message: 'Curso eliminado' });
});
