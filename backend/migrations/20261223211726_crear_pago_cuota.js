exports.up = (knex) =>
  knex.schema.createTable('pago_cuota', (t) => {
    t.increments('id');//pago couta es el cuadernito que relaciona pagos con cuotas

    t.integer('pago_id').unsigned().notNullable()
      .references('id').inTable('pagos');//esta es la jarra que llena las otras cuotas
    
    t.integer('cuota_id').unsigned().notNullable()
      .references('id').inTable('cuotas');//ev vaso es cuota_id
    // monto_aplicado
    t.integer('monto_aplicado').notNullable();//el augua es es el monto
    
    t.unique(['pago_id', 'cuota_id']);
  });

exports.down = (knex) => knex.schema.dropTable('pago_cuota');