import * as service from '../services/auth.service.js';
import * as usuarios from '../services/usuario.service.js';
import * as franqueador from '../services/franqueador.service.js';

export async function cadastrar(req, res) {
  res.status(201).json(await service.cadastrar(req.body ?? {}));
}

export async function cadastrarFranqueador(req, res) {
  res.status(201).json(await franqueador.cadastrar(req.body ?? {}));
}

export async function disponibilidade(req, res) {
  res.json(await franqueador.verificarDisponibilidade(req.query));
}

export async function solicitacaoFranqueado(req, res) {
  res.json(await franqueador.solicitarAcessoDeFranqueado(req.body ?? {}));
}

export async function login(req, res) {
  res.json(await service.login(req.body ?? {}));
}

export async function eu(req, res) {
  res.json(await usuarios.buscarConta(req.usuario.id));
}
