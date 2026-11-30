import { Router } from 'express';
import * as m from '../controllers/matricula.controller';
import { autenticar, autorizar } from '../middleware/auth';
import { validar } from '../middleware/validate';
import { validarId } from '../middleware/validarId';

const router = Router();
router.use(autenticar);
router.post('/', autorizar('cliente'), validar(m.crearSchema), m.crear);
router.get('/mias', m.mias);
router.get('/', autorizar('admin'), m.listar);
router.get('/:id', validarId, m.obtener);
router.patch('/:id/estado', validarId, validar(m.estadoSchema), m.cambiarEstado);
export default router;
