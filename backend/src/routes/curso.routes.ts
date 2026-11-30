import { Router } from 'express';
import * as c from '../controllers/curso.controller';
import { autenticar, autenticarOpcional, autorizar } from '../middleware/auth';
import { validar } from '../middleware/validate';
import { validarId } from '../middleware/validarId';

const router = Router();
router.get('/', autenticarOpcional, c.listar);
router.get('/categorias', c.categorias);
router.get('/:id', autenticarOpcional, validarId, c.obtener);
router.post('/', autenticar, autorizar('admin'), validar(c.cursoSchema), c.crear);
router.put('/:id', autenticar, autorizar('admin'), validarId, validar(c.cursoSchema), c.actualizar);
router.delete('/:id', autenticar, autorizar('admin'), validarId, c.eliminar);
export default router;
