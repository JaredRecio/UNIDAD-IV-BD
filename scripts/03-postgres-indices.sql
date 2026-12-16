-- Laboratorio 4.3 - Diseño y evaluación de índices (PostgreSQL)

-- 1. Plan antes de crear índices (búsqueda por cliente)
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM Ventas WHERE idcliente = 101;

-- 2. Plan antes de crear índices (rango de fecha + proyección)
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, idcliente, importe, estado
FROM Ventas
WHERE fecha_venta >= DATE '2025-06-15'
  AND fecha_venta <  DATE '2025-06-16';

-- 3. Crear índices útiles (B-Tree en idcliente, fecha_venta e índice compuesto)
CREATE INDEX IF NOT EXISTS idx_ventas_idcliente ON Ventas(idcliente);
CREATE INDEX IF NOT EXISTS idx_ventas_fecha_venta ON Ventas(fecha_venta);
CREATE INDEX IF NOT EXISTS idx_ventas_ciudad_estado ON Ventas(ciudad, estado);

ANALYZE Ventas;

-- 4. Plan después de crear índices (búsqueda por cliente)
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM Ventas WHERE idcliente = 101;

-- 5. Plan después de crear índices (rango de fecha + proyección)
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, idcliente, importe, estado
FROM Ventas
WHERE fecha_venta >= DATE '2025-06-15'
  AND fecha_venta <  DATE '2025-06-16';

-- 6. Revisar índices y tamaños
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'ventas';

SELECT pg_size_pretty(pg_relation_size('ventas')) AS tamano_tabla,
       pg_size_pretty(pg_indexes_size('ventas')) AS tamano_indices;
