// SQL da vitrine de franquias: as empresas que os franqueadores cadastraram.
import db from '../config/db.js';

// Mais recentes primeiro. Só sai o que é público da empresa: nada de CNPJ nem endereço completo.
export async function listar() {
  const [linhas] = await db.query(
    `SELECT e.id, e.razao_social AS nome, e.segmento, en.cidade, en.estado,
            e.usuario_id AS franqueadorId,
            di.investimento_minimo AS investimentoMinimo, di.investimento_maximo AS investimentoMaximo,
            di.payback_meses AS paybackMeses,
            (SELECT f.id FROM franquia_fotos f WHERE f.usuario_id = e.usuario_id ORDER BY f.ordem LIMIT 1) AS fotoId
       FROM empresas e
       JOIN enderecos_empresa en ON en.empresa_id = e.id
       LEFT JOIN dados_investidor di ON di.usuario_id = e.usuario_id
      ORDER BY e.criado_em DESC, e.id DESC`
  );
  return linhas;
}

// ---------- Dados do investidor ----------

export async function buscarDadosInvestidor(usuarioId) {
  const [linhas] = await db.query('SELECT * FROM dados_investidor WHERE usuario_id = ?', [usuarioId]);
  return linhas[0];
}

// Só os ids: as fotos são baixadas uma a uma pela rota /franquias/fotos/:id.
export async function listarIdsDasFotos(usuarioId) {
  const [linhas] = await db.query('SELECT id FROM franquia_fotos WHERE usuario_id = ? ORDER BY ordem', [usuarioId]);
  return linhas.map((l) => l.id);
}

export async function buscarFoto(id) {
  const [linhas] = await db.query('SELECT tipo, dados FROM franquia_fotos WHERE id = ?', [id]);
  return linhas[0];
}

// Grava os números e acerta as fotos. É tudo ou nada (transação).
//   valores: { coluna: valor } já validado pelo service; os nomes das colunas nunca vêm do usuário.
//   fotos:   undefined deixa as fotos como estão; senão é a lista final, na ordem:
//            { id } para uma foto que já existe, { tipo, dados } para uma nova.
export async function salvarDadosInvestidor(usuarioId, valores, fotos) {
  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();

    const colunas = Object.keys(valores);
    const marcas = colunas.map(() => '?').join(', ');
    const atualizacoes = colunas.map((c) => `${c} = VALUES(${c})`).join(', ');
    await conexao.query(
      `INSERT INTO dados_investidor (usuario_id, ${colunas.join(', ')}) VALUES (?, ${marcas})
       ON DUPLICATE KEY UPDATE ${atualizacoes}`,
      [usuarioId, ...colunas.map((c) => valores[c])]
    );

    if (fotos) {
      const mantidas = fotos.filter((f) => f.id).map((f) => f.id);
      await conexao.query(
        `DELETE FROM franquia_fotos WHERE usuario_id = ?${mantidas.length ? ' AND id NOT IN (?)' : ''}`,
        mantidas.length ? [usuarioId, mantidas] : [usuarioId]
      );

      for (const [ordem, foto] of fotos.entries()) {
        if (foto.id) {
          await conexao.query('UPDATE franquia_fotos SET ordem = ? WHERE id = ?', [ordem, foto.id]);
        } else {
          await conexao.query(
            'INSERT INTO franquia_fotos (usuario_id, ordem, tipo, dados) VALUES (?, ?, ?, ?)',
            [usuarioId, ordem, foto.tipo, foto.dados]
          );
        }
      }
    }

    await conexao.commit();
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}
