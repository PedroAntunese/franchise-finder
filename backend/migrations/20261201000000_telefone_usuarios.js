// Telefone da conta, editado na tela de Configurações. É opcional: as contas antigas ficam com NULL
// e o cadastro não pede telefone.
/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE usuarios
      ADD COLUMN telefone VARCHAR(11) NULL AFTER email -- só dígitos, com DDD
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw('ALTER TABLE usuarios DROP COLUMN telefone');
}
