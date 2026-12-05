// Cadastro do franqueador em 3 etapas: empresa, endereço e responsável.
//
// A empresa (CNPJ, razão social, segmento) ganha tabela própria, e o endereço passa a ser
// o da empresa, em enderecos_empresa. Em franqueadores fica só o responsável, que passa a informar
// a data de nascimento em vez da idade (a idade gravada fica desatualizada no ano seguinte).
// As colunas de endereço e a idade não são apagadas: viram opcionais para não perder os dados
// de quem se cadastrou antes desta mudança. As contas novas deixam essas colunas em NULL.

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE empresas (
      id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      usuario_id    INT UNSIGNED NOT NULL,           -- o franqueador dono da empresa
      cnpj          CHAR(14)     NOT NULL,           -- só dígitos
      razao_social  VARCHAR(150) NOT NULL,
      segmento      VARCHAR(40)  NOT NULL,
      criado_em     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT uq_empresas_cnpj UNIQUE (cnpj),
      CONSTRAINT uq_empresas_usuario UNIQUE (usuario_id),
      CONSTRAINT fk_empresas_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await knex.raw(`
    CREATE TABLE enderecos_empresa (
      empresa_id   INT UNSIGNED PRIMARY KEY,
      cep          CHAR(8)      NOT NULL,            -- só dígitos
      rua          VARCHAR(150) NOT NULL,
      numero       VARCHAR(20)  NOT NULL,
      complemento  VARCHAR(100) NULL,
      bairro       VARCHAR(100) NOT NULL,
      cidade       VARCHAR(100) NOT NULL,
      estado       CHAR(2)      NOT NULL,            -- sigla, ex.: SP
      CONSTRAINT fk_enderecos_empresa_empresa FOREIGN KEY (empresa_id)
        REFERENCES empresas (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await knex.raw(`
    ALTER TABLE franqueadores
      ADD COLUMN data_nascimento DATE NULL AFTER sobrenome,
      MODIFY idade  TINYINT UNSIGNED NULL,
      MODIFY cep    CHAR(8)      NULL,
      MODIFY rua    VARCHAR(150) NULL,
      MODIFY numero VARCHAR(20)  NULL,
      MODIFY bairro VARCHAR(100) NULL,
      MODIFY cidade VARCHAR(100) NULL,
      MODIFY estado CHAR(2)      NULL
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  // Quem se cadastrou pelo fluxo novo não tem endereço em franqueadores, então voltar as colunas
  // para NOT NULL falharia e o endereço da empresa se perderia. Confere antes de apagar qualquer coisa.
  const [linhas] = await knex.raw('SELECT COUNT(*) AS total FROM franqueadores WHERE cep IS NULL');
  const total = Number(linhas[0].total);
  if (total > 0) {
    throw new Error(`Há ${total} franqueador(es) cadastrados com empresa. Migre esses dados antes de desfazer esta migration.`);
  }

  await knex.schema.dropTableIfExists('enderecos_empresa');
  await knex.schema.dropTableIfExists('empresas');

  await knex.raw(`
    ALTER TABLE franqueadores
      DROP COLUMN data_nascimento,
      MODIFY idade  TINYINT UNSIGNED NOT NULL,
      MODIFY cep    CHAR(8)      NOT NULL,
      MODIFY rua    VARCHAR(150) NOT NULL,
      MODIFY numero VARCHAR(20)  NOT NULL,
      MODIFY bairro VARCHAR(100) NOT NULL,
      MODIFY cidade VARCHAR(100) NOT NULL,
      MODIFY estado CHAR(2)      NOT NULL
  `);
}
