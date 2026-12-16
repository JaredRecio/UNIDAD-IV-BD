-- Laboratorio 4.2 - Optimización comparativa (PostgreSQL)
-- 1. Consulta sin índice (búsqueda por ciudad y estado)
EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM Ventas
WHERE ciudad = 'Culiacan' AND estado = 'Pagada';

-- 2. Consulta con función/igualdad en fecha sin índice
EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM Ventas
WHERE fecha_venta = DATE '2025-06-15';

-- 3. Reescritura por rango de fecha y proyección limitada de columnas
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, idcliente, importe, estado
FROM Ventas
WHERE fecha_venta >= DATE '2025-06-15'
  AND fecha_venta <  DATE '2025-06-16';

-- 4. Actualizar estadísticas del optimizador y revisar tabla
ANALYZE Ventas;
SELECT relname, n_live_tup, last_analyze, last_autoanalyze
FROM pg_stat_user_tables
WHERE relname = 'ventas';

-- 5. Repetir consulta reescrita tras actualizar estadísticas
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, idcliente, importe, estado
FROM Ventas
WHERE fecha_venta >= DATE '2025-06-15'
  AND fecha_venta <  DATE '2025-06-16';
