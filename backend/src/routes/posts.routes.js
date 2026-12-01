import { Router } from 'express';
import * as controller from '../controller/post.controller.js';
import { autenticar, autorizar } from '../middlewares/auth.js';

const router = Router();

// Sem login: o <img> do navegador não consegue mandar o token no cabeçalho.
router.get('/imagens/:id', controller.imagem);

router.use(autenticar); // tudo abaixo exige login

router.get('/', controller.listar); // todo usuário logado vê o feed
router.post('/', autorizar('franqueador', 'franqueado'), controller.criar); // investidor não publica

// Só o autor edita ou exclui (conferido no service)
router.get('/meus', controller.listarMeus);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);

// Curtir e comentar: qualquer usuário logado
router.put('/:id/curtida', controller.curtir);
router.delete('/:id/curtida', controller.descurtir);
router.get('/:id/comentarios', controller.listarComentarios);
router.post('/:id/comentarios', controller.comentar);

export default router;
