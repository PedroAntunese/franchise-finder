// Única parte do código que conversa com o banco sobre posts. Aqui só tem SQL, nenhuma regra.
import db from '../config/db.js';
import { NOME_DE_EXIBICAO, JUNTAR_NOME_DE_EXIBICAO } from './nomeDeExibicao.js';

// Colunas de um post no Feed. O "?" é o id de quem está vendo, para saber se essa pessoa já curtiu.
const COLUNAS_DO_POST = `
  p.id, p.legenda, p.criado_em,
  u.id AS autor_id, ${NOME_DE_EXIBICAO} AS autor_nome, u.tipo AS autor_tipo,
  (SELECT COUNT(*) FROM post_curtidas c WHERE c.post_id = p.id) AS curtidas,
  (SELECT COUNT(*) FROM post_comentarios m WHERE m.post_id = p.id) AS comentarios,
  EXISTS (SELECT 1 FROM post_curtidas c WHERE c.post_id = p.id AND c.usuario_id = ?) AS curtiu`;

// ---------- Posts ----------

// Os posts mais recentes primeiro.
// As fotos não vêm aqui: vêm só os ids, e cada foto é baixada pela rota /posts/imagens/:id.
export async function listar(limite, usuarioId) {
  const [posts] = await db.query(
    `SELECT ${COLUNAS_DO_POST}
       FROM posts p
       JOIN usuarios u ON u.id = p.usuario_id ${JUNTAR_NOME_DE_EXIBICAO}
      ORDER BY p.criado_em DESC, p.id DESC
      LIMIT ?`,
    [usuarioId, limite]
  );
  return juntarImagens(posts);
}

export async function buscarPorId(id, usuarioId) {
  const [posts] = await db.query(
    `SELECT ${COLUNAS_DO_POST}
       FROM posts p
       JOIN usuarios u ON u.id = p.usuario_id ${JUNTAR_NOME_DE_EXIBICAO}
      WHERE p.id = ?`,
    [usuarioId, id]
  );
  return (await juntarImagens(posts))[0];
}

// Posts de um autor, para a tela "Minhas publicações". Sem LIMIT: é só o que a pessoa publicou.
export async function listarDoAutor(autorId) {
  const [posts] = await db.query(
    `SELECT ${COLUNAS_DO_POST}
       FROM posts p
       JOIN usuarios u ON u.id = p.usuario_id ${JUNTAR_NOME_DE_EXIBICAO}
      WHERE p.usuario_id = ?
      ORDER BY p.criado_em DESC, p.id DESC`,
    [autorId, autorId]
  );
  return juntarImagens(posts);
}

// Coloca em cada post a lista com os ids das fotos dele.
async function juntarImagens(posts) {
  if (posts.length === 0) return [];

  const [imagens] = await db.query(
    'SELECT id, post_id FROM post_imagens WHERE post_id IN (?) ORDER BY ordem',
    [posts.map((p) => p.id)]
  );

  return posts.map((p) => ({
    ...p,
    imagens: imagens.filter((i) => i.post_id === p.id).map((i) => i.id),
  }));
}

// Grava o post e as fotos dele. É tudo ou nada (transação): se uma foto falhar, nada fica gravado.
// imagens: [{ tipo: 'image/jpeg', dados: Buffer }]
export async function criar(usuarioId, legenda, imagens) {
  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.query(
      'INSERT INTO posts (usuario_id, legenda) VALUES (?, ?)',
      [usuarioId, legenda]
    );
    const postId = resultado.insertId;

    for (const [ordem, imagem] of imagens.entries()) {
      await conexao.query(
        'INSERT INTO post_imagens (post_id, ordem, tipo, dados) VALUES (?, ?, ?, ?)',
        [postId, ordem, imagem.tipo, imagem.dados]
      );
    }

    await conexao.commit();
    return postId;
  } catch (erro) {
    await conexao.rollback(); // desfaz o que foi gravado
    throw erro;
  } finally {
    conexao.release(); // devolve a conexão para o pool
  }
}

export async function buscarAutor(id) {
  const [linhas] = await db.query('SELECT usuario_id FROM posts WHERE id = ?', [id]);
  return linhas[0]?.usuario_id;
}

export async function atualizarLegenda(id, legenda) {
  await db.query('UPDATE posts SET legenda = ? WHERE id = ?', [legenda, id]);
}

export async function contarImagens(id) {
  const [linhas] = await db.query('SELECT COUNT(*) AS total FROM post_imagens WHERE post_id = ?', [id]);
  return Number(linhas[0].total);
}

// As fotos, curtidas e comentários saem junto pelo ON DELETE CASCADE das migrations.
export async function excluir(id) {
  await db.query('DELETE FROM posts WHERE id = ?', [id]);
}

export async function existe(id) {
  const [linhas] = await db.query('SELECT 1 FROM posts WHERE id = ?', [id]);
  return linhas.length > 0;
}

export async function buscarImagem(id) {
  const [linhas] = await db.query('SELECT tipo, dados FROM post_imagens WHERE id = ?', [id]);
  return linhas[0];
}

// ---------- Curtidas ----------

// IGNORE: se a pessoa já curtiu, não faz nada (e não dá erro).
export async function curtir(postId, usuarioId) {
  await db.query('INSERT IGNORE INTO post_curtidas (post_id, usuario_id) VALUES (?, ?)', [postId, usuarioId]);
}

export async function descurtir(postId, usuarioId) {
  await db.query('DELETE FROM post_curtidas WHERE post_id = ? AND usuario_id = ?', [postId, usuarioId]);
}

export async function contarCurtidas(postId) {
  const [linhas] = await db.query('SELECT COUNT(*) AS total FROM post_curtidas WHERE post_id = ?', [postId]);
  return Number(linhas[0].total);
}

// ---------- Comentários ----------

const COLUNAS_DO_COMENTARIO = `
  m.id, m.texto, m.criado_em, u.id AS autor_id, ${NOME_DE_EXIBICAO} AS autor_nome, u.tipo AS autor_tipo`;

// Do mais antigo para o mais novo, como numa conversa.
export async function listarComentarios(postId) {
  const [linhas] = await db.query(
    `SELECT ${COLUNAS_DO_COMENTARIO}
       FROM post_comentarios m
       JOIN usuarios u ON u.id = m.usuario_id ${JUNTAR_NOME_DE_EXIBICAO}
      WHERE m.post_id = ?
      ORDER BY m.criado_em, m.id`,
    [postId]
  );
  return linhas;
}

export async function criarComentario(postId, usuarioId, texto) {
  const [resultado] = await db.query(
    'INSERT INTO post_comentarios (post_id, usuario_id, texto) VALUES (?, ?, ?)',
    [postId, usuarioId, texto]
  );
  const [linhas] = await db.query(
    `SELECT ${COLUNAS_DO_COMENTARIO}
       FROM post_comentarios m
       JOIN usuarios u ON u.id = m.usuario_id ${JUNTAR_NOME_DE_EXIBICAO}
      WHERE m.id = ?`,
    [resultado.insertId]
  );
  return linhas[0];
}
