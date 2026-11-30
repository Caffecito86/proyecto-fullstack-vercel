import { Schema, model } from 'mongoose';

const cursoSchema = new Schema(
  {
    nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
    descripcion: { type: String, trim: true, default: '' },
    categoria: { type: String, trim: true, default: 'General' },
    docente: { type: String, trim: true, default: '' },
    creditos: { type: Number, required: [true, 'Los créditos son obligatorios'], min: [1, 'Mínimo 1 crédito'] },
    precio: { type: Number, required: [true, 'El precio es obligatorio'], min: [0, 'El precio no puede ser negativo'] },
    cupos: { type: Number, required: [true, 'Los cupos son obligatorios'], min: [0, 'Los cupos no pueden ser negativos'] },
    activo: { type: Boolean, default: true }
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

export const Curso = model('Curso', cursoSchema);
