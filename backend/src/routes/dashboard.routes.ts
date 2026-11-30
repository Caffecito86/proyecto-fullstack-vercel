import { Router } from 'express';
import { estadisticas } from '../controllers/dashboard.controller';
import { autenticar, autorizar } from '../middleware/auth';

const router = Router();
router.get('/', autenticar, autorizar('admin'), estadisticas);
export default router;
