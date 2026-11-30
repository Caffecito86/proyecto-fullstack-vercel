import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { conectarDB } from './db';
import { env } from './env';
import { Curso } from '../models/Curso';
import { User } from '../models/User';

const cursos = [
  { nombre: 'Programación Web', descripcion: 'HTML, CSS, JavaScript y fundamentos de desarrollo web.', categoria: 'Desarrollo', docente: 'Prof. Gómez', creditos: 4, precio: 250, cupos: 30 },
  { nombre: 'Base de Datos', descripcion: 'Modelado relacional, SQL y MongoDB.', categoria: 'Datos', docente: 'Prof. Torres', creditos: 3, precio: 220, cupos: 25 },
  { nombre: 'Angular Avanzado', descripcion: 'Componentes, formularios reactivos, HttpClient y guards.', categoria: 'Desarrollo', docente: 'Prof. Ramos', creditos: 4, precio: 300, cupos: 20 },
  { nombre: 'React y Next.js', descripcion: 'SPA, Context API, SSR y optimización con Next.js.', categoria: 'Desarrollo', docente: 'Prof. Vega', creditos: 4, precio: 300, cupos: 20 },
  { nombre: 'Seguridad en Aplicaciones Web', descripcion: 'JWT, bcrypt, CORS y buenas prácticas.', categoria: 'Seguridad', docente: 'Prof. Salas', creditos: 3, precio: 280, cupos: 15 },
  { nombre: 'Despliegue en la Nube', descripcion: 'Render, Vercel y MongoDB Atlas.', categoria: 'DevOps', docente: 'Prof. Díaz', creditos: 2, precio: 180, cupos: 25 }
];

const run = async () => {
  await conectarDB();

  const admin = await User.findOne({ correo: env.seedAdminEmail });
  if (!admin) {
    await User.create({
      nombre: 'Administrador',
      correo: env.seedAdminEmail,
      password: await bcrypt.hash(env.seedAdminPassword, 10),
      rol: 'admin'
    });
    console.log(`👤 Admin creado: ${env.seedAdminEmail}`);
  }

  if (!(await User.findOne({ correo: 'cliente@demo.com' }))) {
    await User.create({
      nombre: 'Cliente Demo',
      correo: 'cliente@demo.com',
      password: await bcrypt.hash('Cliente123*', 10),
      rol: 'cliente'
    });
    console.log('👤 Cliente demo creado: cliente@demo.com');
  }

  if ((await Curso.countDocuments()) === 0) {
    await Curso.insertMany(cursos);
    console.log('📚 Cursos de prueba insertados');
  }

  await mongoose.disconnect();
  console.log('✅ Seed completado');
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
