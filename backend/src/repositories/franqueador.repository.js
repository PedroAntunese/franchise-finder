// SQL do cadastro do franqueador: usuário, responsável, empresa e endereço da empresa.
import db from '../config/db.js';

export async function cnpjEmUso(cnpj) {
  const [linhas] = await db.query('SELECT 1 FROM empresas WHERE cnpj = ? LIMIT 1', [cnpj]);
  return linhas.length > 0;
}

// Só franqueadores cadastram empresa, então achar o CNPJ aqui já basta para saber que é da rede.
export async function buscarEmpresaPorCnpj(cnpj) {
  const [linhas] = await db.query(
    'SELECT razao_social AS razaoSocial FROM empresas WHERE cnpj = ? LIMIT 1',
    [cnpj]
  );
  return linhas[0] ?? null;
}

// Dados da empresa informados no cadastro, mostrados nas Configurações do próprio franqueador.
// Contas criadas antes do cadastro com empresa (migration 20261204000000) não têm empresa e guardam
// o endereço em franqueadores; por isso o COALESCE e os campos da empresa podem vir nulos.
export async function buscarEmpresaDoUsuario(usuarioId) {
  const [linhas] = await db.query(
    `SELECT em.cnpj, em.razao_social AS razaoSocial, em.segmento,
            COALESCE(ee.cep, fr.cep) AS cep, COALESCE(ee.rua, fr.rua) AS rua,
            COALESCE(ee.numero, fr.numero) AS numero, COALESCE(ee.complemento, fr.complemento) AS complemento,
            COALESCE(ee.bairro, fr.bairro) AS bairro, COALESCE(ee.cidade, fr.cidade) AS cidade,
            COALESCE(ee.estado, fr.estado) AS estado
       FROM franqueadores fr
       LEFT JOIN empresas em ON em.usuario_id = fr.usuario_id
       LEFT JOIN enderecos_empresa ee ON ee.empresa_id = em.id
      WHERE fr.usuario_id = ?`,
    [usuarioId]
  );
  return linhas[0] ?? null;
}

// Edição pelas Configurações. O CNPJ não muda. Contas criadas antes do cadastro com empresa não têm
// empresa: nelas só o endereço é gravado, nas colunas antigas de franqueadores, e `empresa` é ignorada.
// Devolve false se o usuário não for franqueador.
export async function atualizarEmpresa(usuarioId, { empresa, endereco }) {
  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();

    const [[existente]] = await conexao.query('SELECT id FROM empresas WHERE usuario_id = ?', [usuarioId]);
    let alterou;
    if (existente) {
      if (empresa) {
        await conexao.query(
          'UPDATE empresas SET razao_social = ?, segmento = ? WHERE id = ?',
          [empresa.razaoSocial, empresa.segmento, existente.id]
        );
      }
      await conexao.query('UPDATE enderecos_empresa SET ? WHERE empresa_id = ?', [endereco, existente.id]);
      alterou = true;
    } else {
      const [resultado] = await conexao.query('UPDATE franqueadores SET ? WHERE usuario_id = ?', [endereco, usuarioId]);
      alterou = resultado.affectedRows > 0;
    }

    await conexao.commit();
    return alterou;
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

// As quatro gravações são tudo ou nada: se qualquer uma falhar, o rollback desfaz as anteriores.
export async function criar({ usuario, responsavel, empresa, endereco }) {
  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.query(
      'INSERT INTO usuarios (nome, email, telefone, senha_hash, tipo) VALUES (?, ?, ?, ?, ?)',
      [usuario.nome, usuario.email, usuario.telefone, usuario.senhaHash, usuario.tipo]
    );
    const usuarioId = resultado.insertId;

    await conexao.query(
      'INSERT INTO franqueadores (usuario_id, sobrenome, data_nascimento, cpf) VALUES (?, ?, ?, ?)',
      [usuarioId, responsavel.sobrenome, responsavel.dataNascimento, responsavel.cpf]
    );

    const [empresaCriada] = await conexao.query(
      'INSERT INTO empresas (usuario_id, cnpj, razao_social, segmento) VALUES (?, ?, ?, ?)',
      [usuarioId, empresa.cnpj, empresa.razaoSocial, empresa.segmento]
    );

    await conexao.query(
      `INSERT INTO enderecos_empresa
         (empresa_id, cep, rua, numero, complemento, bairro, cidade, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        empresaCriada.insertId, endereco.cep, endereco.rua, endereco.numero,
        endereco.complemento || null, endereco.bairro, endereco.cidade, endereco.estado,
      ]
    );

    await conexao.commit();
    // O franqueador aparece no sistema pela razão social (veja nomeDeExibicao.js).
    return { id: usuarioId, nome: empresa.razaoSocial, email: usuario.email, tipo: usuario.tipo };
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}
