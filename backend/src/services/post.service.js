// Regras dos posts: o que pode ser publicado e o formato em que o post sai da API.
import * as repositorio from '../repositories/post.repository.js';
import AppError from '../utils/AppError.js';

const MAXIMO_DE_IMAGENS = 5;
const TAMANHO_MAXIMO_DA_LEGENDA = 2000; // caracteres
const TAMANHO_MAXIMO_DA_IMAGEM = 2 * 1024 * 1024; // 2 MB por foto, já reduzida pelo front
const POSTS_POR_PAGINA = 50;
const TAMANHO_MAXIMO_DO_COMENTARIO = 1000; // caracteres

// A foto chega como "data URL": data:image/jpeg;base64,/9j/4AAQ...
const FORMATO_DA_IMAGEM = /^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/;

// usuarioId é quem está vendo o Feed: serve para marcar os posts que essa pessoa já curtiu.
export async function listar(usuarioId) {
  const posts = await repositorio.listar(POSTS_POR_PAGINA, usuarioId);
  return posts.map(formatar);
}

export async function criar(usuarioId, dados) {
  const legenda = typeof dados.legenda === 'string' ? dados.legenda.trim() : '';
  const recebidas = Array.isArray(dados.imagens) ? dados.imagens : [];

  if (!legenda && recebidas.length === 0) recusar('Escreva uma legenda ou escolha uma foto');
  if (legenda.length > TAMANHO_MAXIMO_DA_LEGENDA) {
    recusar(`A legenda pode ter no máximo ${TAMANHO_MAXIMO_DA_LEGENDA} caracteres`);
  }
  if (recebidas.length > MAXIMO_DE_IMAGENS) recusar(`Escolha no máximo ${MAXIMO_DE_IMAGENS} fotos`);

  const imagens = recebidas.map(lerImagem);

  const postId = await repositorio.criar(usuarioId, legenda || null, imagens);
  return formatar(await repositorio.buscarPorId(postId, usuarioId));
}

// ---------- Minhas publicações ----------

export async function listarDoAutor(usuarioId) {
  const posts = await repositorio.listarDoAutor(usuarioId);
  return posts.map(formatar);
}

// Por enquanto só a legenda muda; as fotos continuam as mesmas.
export async function atualizar(postId, usuarioId, dados) {
  await garantirQueEDoAutor(postId, usuarioId);

  const legenda = typeof dados.legenda === 'string' ? dados.legenda.trim() : '';
  if (legenda.length > TAMANHO_MAXIMO_DA_LEGENDA) {
    recusar(`A legenda pode ter no máximo ${TAMANHO_MAXIMO_DA_LEGENDA} caracteres`);
  }
  // Mesma regra da publicação: um post sem foto precisa de legenda.
  if (!legenda && (await repositorio.contarImagens(postId)) === 0) {
    recusar('Escreva uma legenda: este post não tem fotos');
  }

  await repositorio.atualizarLegenda(postId, legenda || null);
  return formatar(await repositorio.buscarPorId(postId, usuarioId));
}

export async function excluir(postId, usuarioId) {
  await garantirQueEDoAutor(postId, usuarioId);
  await repositorio.excluir(postId);
}

export async function buscarImagem(id) {
  const imagem = await repositorio.buscarImagem(id);
  if (!imagem) throw new AppError('Imagem não encontrada', 404);
  return imagem;
}

// ---------- Curtidas ----------

// curtiu = true curte, false tira a curtida. Devolve o total atualizado para a tela.
export async function curtir(postId, usuarioId, curtiu) {
  await garantirQueExiste(postId);

  if (curtiu) await repositorio.curtir(postId, usuarioId);
  else await repositorio.descurtir(postId, usuarioId);

  return { curtiu, curtidas: await repositorio.contarCurtidas(postId) };
}

// ---------- Comentários ----------

export async function listarComentarios(postId) {
  await garantirQueExiste(postId);
  const comentarios = await repositorio.listarComentarios(postId);
  return comentarios.map(formatarComentario);
}

export async function comentar(postId, usuarioId, dados) {
  const texto = typeof dados.texto === 'string' ? dados.texto.trim() : '';
  if (!texto) recusar('Escreva o comentário');
  if (texto.length > TAMANHO_MAXIMO_DO_COMENTARIO) {
    recusar(`O comentário pode ter no máximo ${TAMANHO_MAXIMO_DO_COMENTARIO} caracteres`);
  }

  await garantirQueExiste(postId);
  return formatarComentario(await repositorio.criarComentario(postId, usuarioId, texto));
}

// ---------- Ajudantes ----------

async function garantirQueExiste(postId) {
  if (!(await repositorio.existe(postId))) throw new AppError('Post não encontrado', 404);
}

async function garantirQueEDoAutor(postId, usuarioId) {
  const autorId = await repositorio.buscarAutor(postId);
  if (autorId === undefined) throw new AppError('Post não encontrado', 404);
  if (autorId !== usuarioId) throw new AppError('Sem permissão para esta ação', 403);
}

// Converte a data URL em { tipo, dados } para gravar no banco.
function lerImagem(dataUrl) {
  const partes = typeof dataUrl === 'string' ? dataUrl.match(FORMATO_DA_IMAGEM) : null;
  if (!partes) recusar('Envie apenas imagens JPG, PNG, WEBP ou GIF');

  const dados = Buffer.from(partes[2], 'base64');
  if (dados.length > TAMANHO_MAXIMO_DA_IMAGEM) recusar('Cada foto pode ter no máximo 2 MB');

  return { tipo: partes[1], dados };
}

// Formato que o front recebe. "imagens" são endereços relativos à API (ex.: /posts/imagens/7).
function formatar(post) {
  return {
    id: post.id,
    legenda: post.legenda || '',
    criadoEm: post.criado_em,
    autor: { id: post.autor_id, nome: post.autor_nome, tipo: post.autor_tipo },
    imagens: post.imagens.map((id) => `/posts/imagens/${id}`),
    curtidas: Number(post.curtidas),
    comentarios: Number(post.comentarios),
    curtiu: Boolean(post.curtiu), // se quem está vendo já curtiu
  };
}

function formatarComentario(comentario) {
  return {
    id: comentario.id,
    texto: comentario.texto,
    criadoEm: comentario.criado_em,
    autor: { id: comentario.autor_id, nome: comentario.autor_nome, tipo: comentario.autor_tipo },
  };
}

function recusar(mensagem) {
  throw new AppError(mensagem, 400);
}
