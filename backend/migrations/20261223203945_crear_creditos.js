exports.up = (knex) =>
  knex.schema.createTable('creditos', (t) => {
    t.increments('id');
    t.integer('cliente_id').unsigned().notNullable()
      .references('id').inTable('clientes');
        t.integer('valor_equipo').notNullable();
    t.integer('cuota_inicial').notNullable();
    t.integer('numero_cuotas').notNullable();
    t.date('fecha_inicio').notNullable();
  });

exports.down = (knex) => knex.schema.dropTable('creditos');