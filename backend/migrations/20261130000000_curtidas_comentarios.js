// Curtidas e comentários dos posts do Feed. Todo usuário logado pode curtir e comentar.

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  // Uma linha por pessoa que curtiu. A chave dupla impede curtir o mesmo post duas vezes.
  await knex.raw(`
    CREATE TABLE post_curtidas (
      post_id     INT UNSIGNED NOT NULL,
      usuario_id  INT UNSIGNED NOT NULL,
      criado_em   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (post_id, usuario_id),
      CONSTRAINT fk_post_curtidas_post FOREIGN KEY (post_id)
        REFERENCES posts (id) ON DELETE CASCADE,
      CONSTRAINT fk_post_curtidas_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await knex.raw(`
    CREATE TABLE post_comentarios (
      id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      post_id     INT UNSIGNED NOT NULL,
      usuario_id  INT UNSIGNED NOT NULL,             -- quem comentou
      texto       TEXT         NOT NULL,
      criado_em   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_post_comentarios_post FOREIGN KEY (post_id)
        REFERENCES posts (id) ON DELETE CASCADE,
      CONSTRAINT fk_post_comentarios_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.schema.dropTableIfExists('post_comentarios');
  await knex.schema.dropTableIfExists('post_curtidas');
}
