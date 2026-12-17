-- Laboratorio 4.5 - Concurrencia controlada (PostgreSQL)
-- Consulta para observar sesiones esperando bloqueos:
SELECT pid, usename, state, wait_event_type, wait_event, query
FROM pg_stat_activity
WHERE datname = current_database()
  AND wait_event_type = 'Lock';

-- Ver dos filas de prueba en Ventas:
SELECT id, idcliente, estado, importe
FROM Ventas
ORDER BY id
LIMIT 2;
