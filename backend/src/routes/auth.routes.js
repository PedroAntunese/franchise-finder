import { Router } from 'express';
import * as controller from '../controller/auth.controller.js';
import { autenticar } from '../middlewares/auth.js';

const router = Router();

router.post('/cadastro', controller.cadastrar);
// O tipo da conta é definido pela rota: tudo que é criado aqui é franqueador.
router.post('/cadastro/franqueador', controller.cadastrarFranqueador);
// ?cnpj=... ou ?email=...: a tela avisa sobre duplicidade antes do envio final.
router.get('/disponibilidade', controller.disponibilidade);
router.post('/solicitacao-franqueado', controller.solicitacaoFranqueado);
router.post('/login', controller.login);
router.get('/eu', autenticar, controller.eu); // dados de quem está logado

export default router;