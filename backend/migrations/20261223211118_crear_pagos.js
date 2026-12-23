exports.up = (knex) =>
  knex.schema.createTable('pagos', (t) => {
    t.increments('id');
    t.integer('credito_id').unsigned().notNullable()
      .references('id').inTable('creditos');
    t.integer('monto').notNullable();
    t.date('fecha_pago').notNullable();
    t.string('referencia', 50).notNullable().unique();
    t.timestamp('creado_en').notNullable().defaultTo(knex.fn.now());
  });

exports.down = (knex) => knex.schema.dropTable('pagos');