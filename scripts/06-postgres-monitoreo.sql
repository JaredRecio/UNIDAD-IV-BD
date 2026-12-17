-- Laboratorio 4.6 - Monitoreo y diagnóstico (PostgreSQL)
SELECT pg_size_pretty(pg_database_size(current_database())) AS tamano_bd,
       pg_size_pretty(pg_relation_size('ventas')) AS tamano_ventas,
       pg_size_pretty(pg_indexes_size('ventas')) AS tamano_indices;

SELECT count(*) AS conexiones_totales,
       count(*) FILTER (WHERE state = 'active') AS sesiones_activas
FROM pg_stat_activity
WHERE datname = current_database();

SELECT datname, xact_commit, xact_rollback, tup_inserted, tup_updated, tup_deleted
FROM pg_stat_database
WHERE datname = current_database();

SELECT pid, state, wait_event_type, wait_event, query
FROM pg_stat_activity
WHERE datname = current_database()
  AND state <> 'idle';

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, idcliente, importe, pg_sleep(1.5)
FROM Ventas
WHERE id = 1;
