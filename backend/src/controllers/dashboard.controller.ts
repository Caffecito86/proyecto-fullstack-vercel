import { Curso } from '../models/Curso';
import { Matricula } from '../models/Matricula';
import { User } from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';

export const estadisticas = asyncHandler(async (_req, res) => {
  const [usuarios, cursos, matriculas, porEstado, ingresos, recientes] = await Promise.all([
    User.countDocuments(),
    Curso.countDocuments(),
    Matricula.countDocuments(),
    Matricula.aggregate([{ $group: { _id: '$estado', cantidad: { $sum: 1 } } }]),
    Matricula.aggregate([
      { $match: { estado: { $ne: 'cancelada' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]),
    Matricula.find().populate('usuario', 'nombre correo').sort({ createdAt: -1 }).limit(5)
  ]);
  res.json({
    usuarios,
    cursos,
    matriculas,
    ingresos: ingresos[0]?.total ?? 0,
    matriculasPorEstado: Object.fromEntries(porEstado.map((e: any) => [e._id, e.cantidad])),
    recientes
  });
});
