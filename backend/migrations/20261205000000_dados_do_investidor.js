// Dados que o franqueador mostra aos investidores: números do negócio e fotos da franquia.
//
// Uma linha por franqueador (usuario_id é a chave), igual à empresa dele. Todas as colunas aceitam NULL
// porque o franqueador pode salvar o formulário pela metade; quem decide se está completo é o
// src/services/franquia.service.js. As fotos ficam no próprio banco, como as dos posts.

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE dados_investidor (
      usuario_id            INT UNSIGNED  PRIMARY KEY,   -- o franqueador dono da franquia
      investimento_minimo   DECIMAL(12,2) UNSIGNED NULL, -- valores em reais
      investimento_maximo   DECIMAL(12,2) UNSIGNED NULL,
      taxa_franquia         DECIMAL(12,2) UNSIGNED NULL,
      royalties             DECIMAL(5,2)  UNSIGNED NULL, -- % do faturamento
      faturamento_medio     DECIMAL(12,2) UNSIGNED NULL, -- por unidade, ao mês
      payback_meses         SMALLINT UNSIGNED NULL,
      unidades_proprias     INT UNSIGNED  NULL,
      unidades_franqueadas  INT UNSIGNED  NULL,
      taxa_marketing        DECIMAL(5,2)  UNSIGNED NULL, -- % do faturamento
      capital_giro          DECIMAL(12,2) UNSIGNED NULL,
      custo_instalacao      DECIMAL(12,2) UNSIGNED NULL,
      margem_lucro          DECIMAL(5,2)  UNSIGNED NULL, -- %
      ticket_medio          DECIMAL(12,2) UNSIGNED NULL,
      ano_fundacao          SMALLINT UNSIGNED NULL,
      area_minima           SMALLINT UNSIGNED NULL,      -- m²
      prazo_contrato        TINYINT UNSIGNED  NULL,      -- anos
      perfil_franqueado     VARCHAR(500)  NULL,
      suporte               VARCHAR(1000) NULL,
      atualizado_em         TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_dados_investidor_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await knex.raw(`
    CREATE TABLE franquia_fotos (
      id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      usuario_id  INT UNSIGNED     NOT NULL,
      ordem       TINYINT UNSIGNED NOT NULL,             -- 0 a 4
      tipo        VARCHAR(30)      NOT NULL,             -- ex.: image/jpeg
      dados       MEDIUMBLOB       NOT NULL,             -- o arquivo da foto
      INDEX ix_franquia_fotos_usuario (usuario_id),
      CONSTRAINT fk_franquia_fotos_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.schema.dropTableIfExists('franquia_fotos');
  await knex.schema.dropTableIfExists('dados_investidor');
}
