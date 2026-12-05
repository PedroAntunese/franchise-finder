import bcrypt from 'bcryptjs';
import * as repo from '../repositories/usuario.repository.js';
import * as franqueadores from '../repositories/franqueador.repository.js';
import AppError from '../utils/AppError.js';
import { lerEdicaoDaEmpresa } from './franqueador.service.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TAMANHO_MINIMO_DA_SENHA = 8; // o mesmo do cadastro (auth.service.js)

export const listar = () => repo.listar();

export async function buscarPorId(id) {
  const usuario = await repo.buscarPorId(id);
  if (!usuario) throw new AppError('Usuário não encontrado', 404);
  return usuario;
}

// Dados da própria conta, com o telefone. Usado pela tela de Configurações.
// O franqueador recebe também a empresa e o endereço do cadastro, no mesmo formato do corpo
// de POST /auth/cadastro/franqueador.
export async function buscarConta(id) {
  const usuario = await repo.buscarConta(id);
  if (!usuario) throw new AppError('Usuário não encontrado', 404);
  if (usuario.tipo !== 'franqueador') return usuario;

  const dados = await franqueadores.buscarEmpresaDoUsuario(id);
  if (!dados) return { ...usuario, empresa: null, endereco: null };
  const { cnpj, razaoSocial, segmento, ...endereco } = dados;
  return {
    ...usuario,
    empresa: cnpj ? { cnpj, razaoSocial, segmento } : null,
    endereco: endereco.cep ? endereco : null,
  };
}

// O que qualquer usuário logado pode ver de outro: sem e-mail, telefone ou documentos.
export async function buscarPerfil(id) {
  const perfil = await repo.buscarPerfil(id);
  if (!perfil) throw new AppError('Usuário não encontrado', 404);
  return {
    id: perfil.id,
    nome: perfil.nome,
    tipo: perfil.tipo,
    membroDesde: perfil.criado_em,
    cidade: perfil.cidade ? `${perfil.cidade}, ${perfil.estado}` : null,
    unidade: perfil.nome_unidade || null,
    publicacoes: Number(perfil.publicacoes),
  };
}

// Tela de Configurações. novaSenha é opcional; quando vem, a senha atual precisa conferir,
// para que alguém com o computador da pessoa aberto não consiga trocar a senha dela.
export async function atualizar(id, { nome, email, telefone, senhaAtual, novaSenha }) {
  nome = typeof nome === 'string' ? nome.trim() : '';
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';
  telefone = typeof telefone === 'string' ? telefone.replace(/\D/g, '') : '';

  if (!nome || !email) throw new AppError('Nome e e-mail são obrigatórios', 400);
  if (!EMAIL_REGEX.test(email)) throw new AppError('E-mail inválido', 400);
  if (telefone && telefone.length !== 10 && telefone.length !== 11) {
    throw new AppError('Telefone inválido: informe o DDD e o número', 400);
  }

  let senhaHash = null;
  if (novaSenha) {
    if (typeof novaSenha !== 'string' || novaSenha.length < TAMANHO_MINIMO_DA_SENHA) {
      throw new AppError(`A nova senha precisa ter pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres`, 400);
    }
    const hashAtual = await repo.buscarSenhaHash(id);
    const confere = typeof senhaAtual === 'string' && hashAtual && (await bcrypt.compare(senhaAtual, hashAtual));
    if (!confere) throw new AppError('Senha atual incorreta', 400);
    senhaHash = await bcrypt.hash(novaSenha, 10);
  }

  try {
    const ok = await repo.atualizar(id, { nome, email, telefone: telefone || null, senhaHash });
    if (!ok) throw new AppError('Usuário não encontrado', 404);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw new AppError('E-mail já cadastrado', 409);
    throw err;
  }
  return buscarConta(id);
}

// Dados da empresa e endereço do franqueador, editados nas Configurações.
export async function atualizarEmpresa(id, dados) {
  const ok = await franqueadores.atualizarEmpresa(id, lerEdicaoDaEmpresa(dados));
  if (!ok) throw new AppError('Empresa não encontrada', 404);
  return buscarConta(id);
}

// As tabelas ligadas ao usuário (perfil, posts, curtidas, comentários) usam ON DELETE CASCADE.
export async function remover(id) {
  const ok = await repo.remover(id);
  if (!ok) throw new AppError('Usuário não encontrado', 404);
}
