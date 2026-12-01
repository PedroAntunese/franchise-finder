import * as service from '../services/post.service.js';

export async function listar(req, res) {
  res.json(await service.listar(req.usuario.id));
}

export async function criar(req, res) {
  res.status(201).json(await service.criar(req.usuario.id, req.body ?? {}));
}

export async function listarMeus(req, res) {
  res.json(await service.listarDoAutor(req.usuario.id));
}

export async function atualizar(req, res) {
  res.json(await service.atualizar(req.params.id, req.usuario.id, req.body ?? {}));
}

export async function excluir(req, res) {
  await service.excluir(req.params.id, req.usuario.id);
  res.status(204).end();
}

// Devolve o arquivo da foto, e não JSON, para poder ser usado direto no <img src>.
export async function imagem(req, res) {
  const { tipo, dados } = await service.buscarImagem(req.params.id);
  res.set('Content-Type', tipo);
  res.set('Cache-Control', 'public, max-age=604800, immutable'); // a foto nunca muda: o navegador guarda por 7 dias
  res.send(dados);
}

export async function curtir(req, res) {
  res.json(await service.curtir(req.params.id, req.usuario.id, true));
}

export async function descurtir(req, res) {
  res.json(await service.curtir(req.params.id, req.usuario.id, false));
}

export async function listarComentarios(req, res) {
  res.json(await service.listarComentarios(req.params.id));
}

export async function comentar(req, res) {
  res.status(201).json(await service.comentar(req.params.id, req.usuario.id, req.body ?? {}));
}
