-- Laboratorio 4.1 - Diagnóstico inicial (PostgreSQL)
SELECT version();

-- 1. Plan de ejecución y tiempo de respuesta para consulta por cliente
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM Ventas WHERE idcliente = 101;

-- 2. Contadores acumulados de actividad (throughput / transacciones)
SELECT datname, xact_commit, xact_rollback, tup_inserted, tup_updated, tup_deleted
FROM pg_stat_database
WHERE datname = current_database();

-- 3. Sesiones activas y esperas
SELECT pid, usename, state, wait_event_type, wait_event, query
FROM pg_stat_activity
WHERE datname = current_database();

-- 4. Tamaño de la base de datos
SELECT pg_size_pretty(pg_database_size(current_database())) AS tamano_bd;
