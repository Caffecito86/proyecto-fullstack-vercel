import { Router } from 'express';
import { login, loginSchema, perfil, registrar, registroSchema } from '../controllers/auth.controller';
import { autenticar } from '../middleware/auth';
import { validar } from '../middleware/validate';

const router = Router();
router.post('/register', validar(registroSchema), registrar);
router.post('/login', validar(loginSchema), login);
router.get('/me', autenticar, perfil);
export default router;
