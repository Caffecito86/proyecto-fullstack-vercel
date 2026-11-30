import { Router } from 'express';
import * as u from '../controllers/usuario.controller';
import { autenticar, autorizar } from '../middleware/auth';
import { validar } from '../middleware/validate';
import { validarId } from '../middleware/validarId';

const router = Router();
router.use(autenticar, autorizar('admin'));
router.get('/', u.listar);
router.post('/', validar(u.usuarioCrearSchema), u.crear);
router.put('/:id', validarId, validar(u.usuarioActualizarSchema), u.actualizar);
router.delete('/:id', validarId, u.eliminar);
export default router;
