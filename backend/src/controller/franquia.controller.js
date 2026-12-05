import * as service from '../services/franquia.service.js';

export async function listar(req, res) {
  res.json(await service.listar());
}

export async function buscarDadosInvestidor(req, res) {
  res.json(await service.buscarDadosInvestidor(req.usuario.id));
}

export async function buscarDadosPublicos(req, res) {
  res.json(await service.buscarDadosPublicos(req.params.franqueadorId));
}

export async function salvarDadosInvestidor(req, res) {
  res.json(await service.salvarDadosInvestidor(req.usuario.id, req.body ?? {}));
}

// Devolve o arquivo da foto, e não JSON, para poder ser usado direto no <img src>.
export async function foto(req, res) {
  const { tipo, dados } = await service.buscarFoto(req.params.id);
  res.set('Content-Type', tipo);
  res.set('Cache-Control', 'public, max-age=604800, immutable'); // cada foto nova ganha um id novo, então nunca muda
  res.send(dados);
}
