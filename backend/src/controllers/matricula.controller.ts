import { z } from 'zod';
import { Curso } from '../models/Curso';
import { ESTADOS, EstadoMatricula, Matricula } from '../models/Matricula';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const crearSchema = z.object({
  cursos: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID de curso no válido')).min(1, 'Selecciona al menos un curso')
});

export const estadoSchema = z.object({ estado: z.enum(ESTADOS) });

// Transiciones permitidas de estado
const TRANSICIONES: Record<EstadoMatricula, EstadoMatricula[]> = {
  pendiente: ['confirmada', 'cancelada'],
  confirmada: ['completada', 'cancelada'],
  completada: [],
  cancelada: []
};

/** Cliente: registra una matrícula (pedido) con los cursos seleccionados. */
export const crear = asyncHandler(async (req, res) => {
  const ids: string[] = [...new Set<string>(req.body.cursos)];
  const cursos = await Curso.find({ _id: { $in: ids }, activo: true });
  if (cursos.length !== ids.length) throw new AppError(400, 'Uno o más cursos no existen o no están disponibles');

  const previas = await Matricula.find({
    usuario: req.user!.id,
    estado: { $ne: 'cancelada' },
    'items.curso': { $in: ids }
  });
  if (previas.length) throw new AppError(409, 'Ya tienes una matrícula activa en alguno de los cursos seleccionados');

  // Reserva de cupos (atómica por curso, con reversión si falla alguno)
  const reservados: unknown[] = [];
  try {
    for (const c of cursos) {
      const r = await Curso.updateOne({ _id: c._id, cupos: { $gt: 0 } }, { $inc: { cupos: -1 } });
      if (r.modifiedCount !== 1) throw new AppError(409, `Sin cupos disponibles en: ${c.nombre}`);
      reservados.push(c._id);
    }
  } catch (e) {
    await Curso.updateMany({ _id: { $in: reservados } }, { $inc: { cupos: 1 } });
    throw e;
  }

  const items = cursos.map((c) => ({ curso: c._id, nombre: c.nombre, precio: c.precio }));
  const total = items.reduce((s, i) => s + i.precio, 0);
  const matricula = await Matricula.create({ usuario: req.user!.id, items, total });
  res.status(201).json(matricula);
});

/** Cliente: su historial. */
export const mias = asyncHandler(async (req, res) => {
  res.json(await Matricula.find({ usuario: req.user!.id }).sort({ createdAt: -1 }));
});

/** Admin: todas, con filtro opcional ?estado= */
export const listar = asyncHandler(async (req, res) => {
  const { estado } = req.query as { estado?: string };
  const filtro = estado && (ESTADOS as readonly string[]).includes(estado) ? { estado } : {};
  res.json(await Matricula.find(filtro).populate('usuario', 'nombre correo').sort({ createdAt: -1 }));
});

/** Detalle: el dueño o un admin. */
export const obtener = asyncHandler(async (req, res) => {
  const m = await Matricula.findById(req.params.id).populate('usuario', 'nombre correo');
  if (!m) throw new AppError(404, 'Matrícula no encontrada');
  const duenoId = (m.usuario as any).id ?? String(m.usuario);
  if (req.user!.rol !== 'admin' && duenoId !== req.user!.id) throw new AppError(403, 'No tienes acceso a esta matrícula');
  res.json(m);
});

/** Admin: cualquier transición válida. Cliente: solo cancelar la suya si está pendiente. */
export const cambiarEstado = asyncHandler(async (req, res) => {
  const nuevo: EstadoMatricula = req.body.estado;
  const m = await Matricula.findById(req.params.id);
  if (!m) throw new AppError(404, 'Matrícula no encontrada');

  if (req.user!.rol !== 'admin') {
    if (String(m.usuario) !== req.user!.id) throw new AppError(403, 'No tienes acceso a esta matrícula');
    if (nuevo !== 'cancelada' || m.estado !== 'pendiente') {
      throw new AppError(403, 'Solo puedes cancelar matrículas en estado pendiente');
    }
  }
  if (!TRANSICIONES[m.estado as EstadoMatricula].includes(nuevo)) {
    throw new AppError(400, `No se puede pasar de "${m.estado}" a "${nuevo}"`);
  }
  if (nuevo === 'cancelada') {
    await Curso.updateMany({ _id: { $in: m.items.map((i) => i.curso) } }, { $inc: { cupos: 1 } });
  }
  m.estado = nuevo;
  await m.save();
  res.json(m);
});
