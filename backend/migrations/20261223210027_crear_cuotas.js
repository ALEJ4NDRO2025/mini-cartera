exports.up = (knex) =>
  knex.schema.createTable('cuotas', (t) => {
    t.increments('id');
    t.integer('credito_id').unsigned().notNullable()
      .references('id').inTable('creditos');
    t.integer('numero').notNullable();
    t.date('fecha_vencimiento').notNullable();
    t.integer('valor').notNullable();
    t.unique(['credito_id', 'numero']);
  });

exports.down = (knex) => knex.schema.dropTable('cuotas');