import { Router } from 'express';
import * as controller from '../controller/franquia.controller.js';
import { autenticar, autorizar } from '../middlewares/auth.js';

const router = Router();

// Sem login: o <img> do navegador não consegue mandar o token no cabeçalho.
router.get('/fotos/:id', controller.foto);

router.get('/', autenticar, controller.listar); // todo usuário logado vê a vitrine

// Só o franqueador tem franquia para preencher; cada um mexe apenas nos próprios dados.
router.get('/minha/dados-investidor', autenticar, autorizar('franqueador'), controller.buscarDadosInvestidor);
router.put('/minha/dados-investidor', autenticar, autorizar('franqueador'), controller.salvarDadosInvestidor);

// Todo usuário logado vê os dados de uma franquia (o :franqueadorId vem da lista de /franquias).
// Fica depois de /minha/..., senão "minha" seria lido como um id.
router.get('/:franqueadorId/dados-investidor', autenticar, controller.buscarDadosPublicos);

export default router;
