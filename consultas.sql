-- La fecha de hoy en Colombia (el servidor trabaja en UTC).
SET @hoy = DATE(CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '-05:00'));

-- (a) Saldo pendiente total por estado del crédito.
WITH saldo_cuotas AS (
  -- Lo que falta en cada cuota: su valor menos lo que se le ha aplicado.
  SELECT c.credito_id, c.fecha_vencimiento,
         c.valor - COALESCE(SUM(pc.monto_aplicado), 0) AS saldo
  FROM cuotas c
  LEFT JOIN pago_cuota pc ON pc.cuota_id = c.id
  GROUP BY c.id, c.credito_id, c.fecha_vencimiento, c.valor
),
estado_creditos AS (
  -- Las mismas reglas del API (R8).
  SELECT credito_id, SUM(saldo) AS saldo,
         CASE
           WHEN SUM(saldo) = 0 THEN 'terminado'
           WHEN SUM(saldo > 0 AND DATEDIFF(@hoy, fecha_vencimiento) > 3) > 0 THEN 'en mora'
           ELSE 'al día'
         END AS estado
  FROM saldo_cuotas
  GROUP BY credito_id
)
SELECT estado, COUNT(*) AS creditos, SUM(saldo) AS saldo_pendiente
FROM estado_creditos
GROUP BY estado
ORDER BY estado;

-- (b) Clientes con cuotas vencidas hace más de 30 días.
-- Días de atraso: los de su cuota más antigua. Valor vencido: lo que falta en esas cuotas.
WITH saldo_cuotas AS (
  SELECT c.credito_id, c.fecha_vencimiento,
         c.valor - COALESCE(SUM(pc.monto_aplicado), 0) AS saldo
  FROM cuotas c
  LEFT JOIN pago_cuota pc ON pc.cuota_id = c.id
  GROUP BY c.id, c.credito_id, c.fecha_vencimiento, c.valor
)
SELECT cl.cedula, cl.nombre,
       MAX(DATEDIFF(@hoy, sc.fecha_vencimiento)) AS dias_atraso,
       SUM(sc.saldo) AS valor_vencido
FROM saldo_cuotas sc
JOIN creditos cr ON cr.id = sc.credito_id
JOIN clientes cl ON cl.id = cr.cliente_id
WHERE sc.saldo > 0
  AND DATEDIFF(@hoy, sc.fecha_vencimiento) > 30
GROUP BY cl.id, cl.cedula, cl.nombre
ORDER BY dias_atraso DESC;

-- (c) Recaudo por mes, según la fecha del pago.
SELECT DATE_FORMAT(fecha_pago, '%Y-%m') AS mes,
       COUNT(*) AS pagos,
       SUM(monto) AS recaudo
FROM pagos
GROUP BY mes
ORDER BY mes;
