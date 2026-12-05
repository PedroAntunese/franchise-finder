import { Router } from 'express';
import * as controller from '../controller/usuario.controller.js';
import { autenticar, apenasProprio, autorizar } from '../middlewares/auth.js';

const router = Router();

router.use(autenticar); // tudo abaixo exige login

router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.get('/:id/perfil', controller.buscarPerfil); // aberto ao clicar no autor de um post
router.put('/:id', apenasProprio, controller.atualizar);
router.put('/:id/empresa', apenasProprio, autorizar('franqueador'), controller.atualizarEmpresa);
router.delete('/:id', apenasProprio, controller.remover);

export default router;