import app from './app';
import { conectarDB } from './config/db';
import { env } from './config/env';

const iniciar = async () => {
  try {
    await conectarDB();
    app.listen(env.port, () => console.log(`🚀 API en http://localhost:${env.port}`));
  } catch (error) {
    console.error('❌ No se pudo iniciar el servidor:', (error as Error).message);
    process.exit(1);
  }
};

iniciar();
