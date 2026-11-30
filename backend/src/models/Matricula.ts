import { Schema, model } from 'mongoose';

export const ESTADOS = ['pendiente', 'confirmada', 'completada', 'cancelada'] as const;
export type EstadoMatricula = (typeof ESTADOS)[number];

const itemSchema = new Schema(
  {
    curso: { type: Schema.Types.ObjectId, ref: 'Curso', required: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const matriculaSchema = new Schema(
  {
    usuario: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [itemSchema], validate: [(v: unknown[]) => v.length > 0, 'Debe incluir al menos un curso'] },
    total: { type: Number, required: true, min: 0 },
    estado: { type: String, enum: ESTADOS, default: 'pendiente' }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

export const Matricula = model('Matricula', matriculaSchema);
