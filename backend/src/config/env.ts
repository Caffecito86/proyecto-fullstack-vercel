import dotenv from 'dotenv';
dotenv.config();

const requerida = (clave: string): string => {
  const valor = process.env[clave];
  if (!valor) throw new Error(`Falta la variable de entorno: ${clave}`);
  return valor;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3001,
  mongoUri: requerida('MONGO_URI'),
  jwtSecret: requerida('JWT_SECRET'),
  jwtExpires: process.env.JWT_EXPIRES_IN || '2h',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:4200,http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@demo.com',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin123*'
};
