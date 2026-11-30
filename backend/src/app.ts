import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import cursoRoutes from './routes/curso.routes';
import dashboardRoutes from './routes/dashboard.routes';
import matriculaRoutes from './routes/matricula.routes';
import usuarioRoutes from './routes/usuario.routes';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      // Permite herramientas sin origin (Postman, curl) y los orígenes configurados
      if (!origin || env.corsOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Origen no permitido por CORS'));
    }
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (_req, res) => res.json({ servicio: 'API Gestión de Cursos y Matrículas', estado: 'ok' }));
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false }), authRoutes);
app.use('/api/cursos', cursoRoutes);
app.use('/api/matriculas', matriculaRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
