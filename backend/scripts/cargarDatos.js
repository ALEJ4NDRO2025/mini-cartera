// Borra lo que haya y carga créditos de ejemplo con sus pagos.
// Usa los mismos servicios del API, así los datos cumplen todas las reglas.
const db = require('../src/db');
const { crearCredito } = require('../src/servicios/crearCredito');
const { registrarPago } = require('../src/servicios/registrarPago');
const { listarCreditos } = require('../src/servicios/consultarCreditos');
const { validarCredito, validarPago } = require('../src/logica/validaciones');
const { hoyEnColombia } = require('../src/logica/fechas');

// Fechas relativas a hoy: siempre habrá créditos al día, en mora y terminados.
function hace(dias) {
  const fecha = new Date(`${hoyEnColombia()}T00:00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() - dias);
  return fecha.toISOString().slice(0, 10);
}

// "inicio" y "hace" son días hacia atrás. Personas y cédulas inventadas.
// Un pago lleva "cuotas" (paga esa cantidad completa) o "monto" (un abono).
const EJEMPLOS = [
  { cedula: '1000000001', nombre: 'Ana Pérez', equipo: 1200000, inicial: 200000, cuotas: 6, inicio: 100,
    pagos: [{ hace: 70, cuotas: 1 }, { hace: 40, cuotas: 1 }, { hace: 10, cuotas: 1 }] },
  { cedula: '1000000002', nombre: 'Carlos Ruiz', equipo: 900000, inicial: 100000, cuotas: 3, inicio: 150,
    pagos: [{ hace: 120, cuotas: 1 }, { hace: 90, cuotas: 1 }, { hace: 60, cuotas: 1 }] },
  { cedula: '1000000003', nombre: 'Luisa Gómez', equipo: 1500000, inicial: 300000, cuotas: 12, inicio: 200,
    pagos: [{ hace: 170, cuotas: 1 }, { hace: 140, cuotas: 1 }] },
  { cedula: '1000000004', nombre: 'Pedro Cárdenas', equipo: 800000, inicial: 100000, cuotas: 4, inicio: 75, pagos: [] },
  { cedula: '1000000005', nombre: 'Marta Losada', equipo: 2000000, inicial: 500000, cuotas: 10, inicio: 20, pagos: [] },
  { cedula: '1000000006', nombre: 'Jorge Trujillo', equipo: 650000, inicial: 150000, cuotas: 2, inicio: 90,
    pagos: [{ hace: 60, cuotas: 2 }] },
  { cedula: '1000000007', nombre: 'Sandra Polanía', equipo: 1100000, inicial: 100000, cuotas: 6, inicio: 45,
    pagos: [{ hace: 10, monto: 100000 }] },
  { cedula: '1000000001', nombre: 'Ana Pérez', equipo: 500000, inicial: 100000, cuotas: 3, inicio: 10, pagos: [] },
  { cedula: '1000000008', nombre: 'Diego Ramírez', equipo: 3000000, inicial: 1000000, cuotas: 12, inicio: 120,
    pagos: [{ hace: 88, cuotas: 1 }, { hace: 58, cuotas: 1 }, { hace: 28, cuotas: 1 }] },
  { cedula: '1000000009', nombre: 'Paula Suárez', equipo: 950000, inicial: 250000, cuotas: 5, inicio: 65, pagos: [] },
  { cedula: '1000000010', nombre: 'Andrés Vargas', equipo: 1300000, inicial: 300000, cuotas: 8, inicio: 33, pagos: [] },
  { cedula: '1000000011', nombre: 'Camila Ortiz', equipo: 700000, inicial: 200000, cuotas: 3, inicio: 160,
    pagos: [{ hace: 130, cuotas: 2 }, { hace: 75, cuotas: 1 }] },
];

async function cargar() {
  // De las tablas hijas a las padres, para respetar las llaves foráneas.
  for (const tabla of ['pago_cuota', 'pagos', 'cuotas', 'creditos', 'clientes']) {
    await db(tabla).del();
  }

  let consecutivo = 1;
  for (const ejemplo of EJEMPLOS) {
    const { creditoId, plan } = await crearCredito(validarCredito({
      cedula: ejemplo.cedula,
      nombre: ejemplo.nombre,
      valorEquipo: ejemplo.equipo,
      cuotaInicial: ejemplo.inicial,
      numeroCuotas: ejemplo.cuotas,
      fechaInicio: hace(ejemplo.inicio),
    }));

    const valores = plan.map((cuota) => cuota.valor);
    for (const pago of ejemplo.pagos) {
      // splice saca de la lista las cuotas que este pago cubre.
      const monto = pago.monto
        ?? valores.splice(0, pago.cuotas).reduce((suma, valor) => suma + valor, 0);
      const referencia = `DEMO-${String(consecutivo++).padStart(3, '0')}`;
      await registrarPago({
        creditoId,
        ...validarPago({ monto, fechaPago: hace(pago.hace), referencia }),
      });
    }
  }
  console.table(await listarCreditos());
}

cargar()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.destroy());
