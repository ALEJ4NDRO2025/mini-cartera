exports.up = (knex) =>
  knex.schema.createTable('clientes', (t) => {
    t.increments('id');
    t.string('cedula', 10).notNullable().unique();
    t.string('nombre', 120).notNullable();
  });

exports.down = (knex) => knex.schema.dropTable('clientes');