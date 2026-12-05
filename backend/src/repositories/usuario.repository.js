// Única parte do código que conversa com o banco sobre usuários. Aqui só tem SQL, nenhuma regra.
import db from '../config/db.js';
import { NOME_DE_EXIBICAO, JUNTAR_NOME_DE_EXIBICAO } from './nomeDeExibicao.js';

// Colunas que podem sair da API. A senha_hash nunca entra nesta lista.
// O "nome" é o de exibição (razão social, unidade ou nome da pessoa; veja nomeDeExibicao.js).
const COLUNAS_PUBLICAS = `u.id, ${NOME_DE_EXIBICAO} AS nome, u.email, u.tipo, u.criado_em`;
// Na própria conta, "nome" é o do responsável, que a tela de Configurações edita, e o de exibição
// vem à parte. O telefone só aparece para o dono da conta, não na lista de usuários.
const COLUNAS_DA_CONTA = `u.id, u.nome, ${NOME_DE_EXIBICAO} AS nomeExibicao, u.email, u.tipo, u.criado_em, u.telefone`;

export async function listar() {
  const [linhas] = await db.query(
    `SELECT ${COLUNAS_PUBLICAS} FROM usuarios u ${JUNTAR_NOME_DE_EXIBICAO} ORDER BY u.id DESC`
  );
  return linhas;
}

export async function buscarPorId(id) {
  const [linhas] = await db.query(
    `SELECT ${COLUNAS_PUBLICAS} FROM usuarios u ${JUNTAR_NOME_DE_EXIBICAO} WHERE u.id = ?`,
    [id]
  );
  return linhas[0];
}

export async function buscarConta(id) {
  const [linhas] = await db.query(
    `SELECT ${COLUNAS_DA_CONTA} FROM usuarios u ${JUNTAR_NOME_DE_EXIBICAO} WHERE u.id = ?`,
    [id]
  );
  return linhas[0];
}

// Perfil público, mostrado ao clicar no autor de um post. Do franqueador sai só a cidade,
// nunca CPF nem endereço. A cidade vem da empresa; o endereço em franqueadores é o das contas
// criadas antes do cadastro com empresa (migration 20261204000000).
export async function buscarPerfil(id) {
  const [linhas] = await db.query(
    `SELECT u.id, ${NOME_DE_EXIBICAO} AS nome, u.tipo, u.criado_em,
            COALESCE(ee.cidade, fr.cidade) AS cidade, COALESCE(ee.estado, fr.estado) AS estado,
            fo.nome_unidade,
            (SELECT COUNT(*) FROM posts p WHERE p.usuario_id = u.id) AS publicacoes
       FROM usuarios u ${JUNTAR_NOME_DE_EXIBICAO}
       LEFT JOIN franqueadores fr ON fr.usuario_id = u.id
       LEFT JOIN empresas em ON em.usuario_id = u.id
       LEFT JOIN enderecos_empresa ee ON ee.empresa_id = em.id
       LEFT JOIN franqueados fo ON fo.usuario_id = u.id
      WHERE u.id = ?`,
    [id]
  );
  return linhas[0];
}

// Usado só para conferir a senha atual antes de trocá-la.
export async function buscarSenhaHash(id) {
  const [linhas] = await db.query('SELECT senha_hash FROM usuarios WHERE id = ?', [id]);
  return linhas[0]?.senha_hash;
}

// Usado no login e na checagem de e-mail repetido: aqui o hash da senha vem junto, para comparar.
export async function buscarPorEmail(email) {
  const [linhas] = await db.query(
    `SELECT u.*, ${NOME_DE_EXIBICAO} AS nome_exibicao
       FROM usuarios u ${JUNTAR_NOME_DE_EXIBICAO}
      WHERE u.email = ?`,
    [email]
  );
  return linhas[0];
}

// Grava o usuário e, se o perfil tiver dados extras, grava esses dados também.
// É tudo ou nada (transação): se a segunda gravação falhar, a primeira é desfeita.
export async function criar(usuario, perfil) {
  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.query(
      'INSERT INTO usuarios (nome, email, senha_hash, tipo) VALUES (?, ?, ?, ?)',
      [usuario.nome, usuario.email, usuario.senhaHash, usuario.tipo]
    );
    const usuarioId = resultado.insertId;

    // O franqueador é gravado por franqueador.repository.js, junto com a empresa.
    if (usuario.tipo === 'franqueado') {
      await conexao.query(
        'INSERT INTO franqueados (usuario_id, nome_unidade) VALUES (?, ?)',
        [usuarioId, perfil.nomeUnidade]
      );
    }

    await conexao.commit();
    // O franqueado aparece no sistema pelo nome da unidade (veja nomeDeExibicao.js).
    const nome = perfil?.nomeUnidade || usuario.nome;
    return { id: usuarioId, nome, email: usuario.email, tipo: usuario.tipo };
  } catch (erro) {
    await conexao.rollback(); // desfaz o que foi gravado
    throw erro;
  } finally {
    conexao.release(); // devolve a conexão para o pool
  }
}

// senhaHash só vem quando a pessoa troca a senha; sem ele, a senha atual continua.
export async function atualizar(id, { nome, email, telefone, senhaHash }) {
  const colunas = { nome, email, telefone };
  if (senhaHash) colunas.senha_hash = senhaHash;

  const [resultado] = await db.query('UPDATE usuarios SET ? WHERE id = ?', [colunas, id]);
  return resultado.affectedRows > 0;
}

export async function remover(id) {
  const [resultado] = await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
  return resultado.affectedRows > 0;
}
