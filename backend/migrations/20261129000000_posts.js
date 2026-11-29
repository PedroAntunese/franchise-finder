// Publicações do Feed. Franqueadores e franqueados publicam; todo usuário logado vê.
// Cada post tem uma legenda e até 5 fotos (o limite fica em src/services/post.service.js).

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE posts (
      id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      usuario_id  INT UNSIGNED NOT NULL,            -- quem publicou
      legenda     TEXT         NULL,
      criado_em   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX ix_posts_criado_em (criado_em),
      CONSTRAINT fk_posts_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // As fotos ficam no próprio banco, em binário. Assim não dependem do disco do servidor.
  await knex.raw(`
    CREATE TABLE post_imagens (
      id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      post_id   INT UNSIGNED     NOT NULL,
      ordem     TINYINT UNSIGNED NOT NULL,          -- 0 a 4, na ordem em que foram escolhidas
      tipo      VARCHAR(30)      NOT NULL,          -- ex.: image/jpeg
      dados     MEDIUMBLOB       NOT NULL,          -- o arquivo da foto
      CONSTRAINT fk_post_imagens_post FOREIGN KEY (post_id)
        REFERENCES posts (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  // Ordem inversa: as imagens dependem de posts
  await knex.schema.dropTableIfExists('post_imagens');
  await knex.schema.dropTableIfExists('posts');
}
