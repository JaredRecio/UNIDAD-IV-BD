# Laboratorio 4.6 — Tablero y diagnóstico

**Materia:** Gestión de Seguridad y Desempeño de Bases de Datos — Unidad IV  
**Estudiante:** Jesus Jared Recio Ozua  
**Motores:** PostgreSQL 17rc1 (`bdventas.Ventas`) y MongoDB 8.0.40 (`BDventas.Ventas`)[cite: 7, 13, 16]  

---

## 1. Métricas recolectadas

* **PostgreSQL 17rc1:** se consultaron tamaños (`pg_database_size`, `pg_relation_size`, `pg_indexes_size`), conexiones y sesiones activas (`pg_stat_activity`), contadores de transacciones/tuplas (`pg_stat_database`) y ejecución de consulta simulada con `pg_sleep` (ver `evidencias/06-postgres-monitoreo.txt`).
* **MongoDB 8.0.40:** se consultaron tamaños (`db.stats()`, `db.Ventas.stats()`), conexiones y `opcounters` (`db.serverStatus()`), operaciones activas (`db.currentOp()`) y agregación de prueba con duración de `49` ms y `5` grupos devueltos (ver `evidencias/06-mongo-monitoreo.txt`)[cite: 7, 16].

---

## 2. Diseño de tablero (6 indicadores)

| Indicador | Qué mide | Unidad | Motor / Fuente |
|---|---|---|---|
| **Latencia p95 de consultas** | Tiempo de respuesta del 95 % de consultas | `ms` | `EXPLAIN ANALYZE` / `executionStats` / APM |
| **Throughput (TPS / ops/s)** | Operaciones o transacciones completadas por segundo | `ops/s`[cite: 7] | `pg_stat_database` / `serverStatus().opcounters`[cite: 7] |
| **Conexiones activas** | Sesiones abiertas y activas frente al límite[cite: 7] | `conexiones` | `pg_stat_activity` / `serverStatus().connections`[cite: 7] |
| **Bloqueos / esperas (`Lock`)** | Sesiones esperando recursos retenidos[cite: 7] | `sesiones` | `pg_stat_activity` (`wait_event_type = 'Lock'`)[cite: 7] |
| **Tamaño de BD e índices** | Espacio ocupado por datos e índices[cite: 7] | `MB` / `GB` | `pg_database_size` / `db.stats()`[cite: 7] |
| **Uso de CPU y RAM / caché** | Consumo de cómputo y caché (`shared_buffers` / WiredTiger)[cite: 7] | `%` / `MB` | SO / `serverStatus().wiredTiger.cache`[cite: 7] |

---

## 3. Alertas operativas

| Alerta | Condición / Umbral | Duración | Severidad | Acción sugerida |
|---|---|---|---|---|
| **Latencia elevada** | Latencia p95 > `500 ms` en consultas críticas[cite: 7] | `3 min` | Alta | Revisar consultas lentas, planes (`Seq Scan`/`COLLSCAN`) e índices faltantes[cite: 7]. |
| **Contención por bloqueos** | `>= 3` sesiones en espera por `Lock`[cite: 7] | `1 min` | Alta | Inspeccionar `pg_stat_activity`, identificar transacciones largas y validar/resolver bloqueos[cite: 7]. |
| **Crecimiento / espacio en disco** | Espacio libre en disco < `15 %` o crecimiento acelerado[cite: 7] | `5 min` | Media/Alta | Revisar tamaño de tablas/índices/WAL/respaldos y liberar o ampliar almacenamiento[cite: 7]. |

---

## 4. Simulación de consulta lenta y procedimiento de diagnóstico

1. **Detección:** se simula una consulta lenta/carga controlada (`pg_sleep` en PostgreSQL y agregación sobre `BDventas.Ventas` en MongoDB)[cite: 7, 16].
2. **Diagnóstico:** se revisan sesiones activas y esperas (`pg_stat_activity` / `currentOp`), plan de ejecución (`EXPLAIN ANALYZE` / `executionStats`), filas o documentos examinados y recursos del sistema[cite: 7, 16].
3. **Mitigación y cierre:** se optimiza la consulta/índice o se corta/ajusta la operación problemática, validando la normalización del tiempo de respuesta y documentando el incidente[cite: 7].
