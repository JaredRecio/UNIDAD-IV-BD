# Laboratorio 4.1 — Diagnóstico inicial

**Materia:** Gestión de Seguridad y Desempeño de Bases de Datos — Unidad IV[cite: 8]  
**Estudiante:** Jesus Jared Recio Ozua[cite: 20]  
**Motores:** PostgreSQL 17rc1 (Windows) y MongoDB 8.0.40 (Docker practicaMongo)[cite: 14, 15, 20]  
**Dataset:** 50,000 registros en dventas.Ventas (PostgreSQL) y BDventas.Ventas (MongoDB)[cite: 7, 10, 14, 16]  

---

## 1. Comandos y consultas ejecutadas

* **PostgreSQL:** EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM Ventas WHERE idcliente = 101;, consulta a pg_stat_database, pg_stat_activity y pg_database_size (script scripts/01-postgres-diagnostico.sql, salida en evidencias/01-postgres-diagnostico.txt)[cite: 8, 17, 20].
* **MongoDB:** db.Ventas.find({ idcliente: 101 }).explain("executionStats"), db.serverStatus().opcounters, mem, wiredTiger.cache, connections y db.stats() (script scripts/01-mongo-diagnostico.js, salida en evidencias/01-mongo-diagnostico.txt)[cite: 8, 19, 20].

---

## 2. Tabla comparativa de diagnóstico inicial

| Métrica / Aspecto | PostgreSQL 17rc1 (dventas.Ventas) | MongoDB 8.0.40 (BDventas.Ventas) |
|---|---|---|
| **Plan / estrategia de acceso** | Escaneo secuencial completo (Seq Scan on ventas, sin índice en idcliente)[cite: 8] | Escaneo completo de colección (COLLSCAN, direction: 'forward', isCached: false) |
| **Registros / docs examinados** | Todas las filas de Ventas (50,000 filas; ver evidencias/01-postgres-diagnostico.txt)[cite: 8, 14] | 	otalDocsExamined: 50000 (	otalKeysExamined: 0)[cite: 20] |
| **Registros / docs devueltos** | Filas con idcliente = 101 (ver evidencias/01-postgres-diagnostico.txt)[cite: 8] | 
Returned: 20[cite: 20] |
| **Tiempo de respuesta** | Tiempo de ejecución en EXPLAIN (ANALYZE, BUFFERS) (evidencias/01-postgres-diagnostico.txt)[cite: 8] | executionTimeMillis: 23 ms[cite: 20] |
| **Tamaño de base / colección** | 	amano_bd: 12 MB (dventas)[cite: 20] | objects: 50000, dataSize: 5,394,994 bytes, storageSize: 1,826,816 bytes, indexSize: 536,576 bytes[cite: 19, 20] |
| **Actividad / conexiones / caché** | Contadores en pg_stat_database y sesiones en pg_stat_activity (evidencias/01-postgres-diagnostico.txt)[cite: 8] | opcounters (insert: 50000, query: 9, update: 2, command: 32); connections (current: 4, vailable: 100847, ctive: 1); mem (esident: 210 MB); wiredTiger.cache (15,432,258 bytes en uso)[cite: 19, 20] |

---

## 3. Hipótesis de cuello de botella y evidencia para confirmarlas

1. **Hipótesis 1 — Ausencia de índice sobre idcliente en búsquedas puntuales por cliente:**  
   Al no existir un índice en idcliente, tanto Seq Scan en PostgreSQL como COLLSCAN en MongoDB (	otalDocsExamined: 50000 para devolver 20 documentos) obligan a leer todos los registros de la tabla/colección[cite: 8, 20]. Con 50,000 filas el impacto es bajo (pocos milisegundos), pero al crecer el volumen o aumentar consultas concurrentes por cliente incrementará el I/O y la latencia[cite: 8].  
   * **Evidencia que la confirmaría:** Planes de ejecución con Seq Scan o COLLSCAN, Rows Removed by Filter alto en PostgreSQL o 	otalDocsExamined mucho mayor que 
Returned con 	otalKeysExamined: 0 en MongoDB[cite: 8, 20], seguidos de una reducción marcada de lecturas y tiempo al crear un índice en idcliente[cite: 8].

2. **Hipótesis 2 — Contención de E/S o presión de memoria/caché bajo carga concurrente:**  
   Aunque actualmente las conexiones y la caché están holgadas (current: 4 de 100847 disponibles en MongoDB; 15.43 MB usados en caché WiredTiger; 12 MB en dventas), una carga alta de escrituras o consultas analíticas simultáneas puede saturar los buffers (shared_buffers / caché del SO en PostgreSQL o caché WiredTiger en MongoDB) y provocar esperas de E/S o bloqueos[cite: 8, 19, 20].  
   * **Evidencia que la confirmaría:** Filas en pg_stat_activity con wait_event_type (IO o Lock) en PostgreSQL[cite: 8], o aumento de lecturas físicas desde disco, expulsiones en wiredTiger.cache o crecimiento de ctive / queuedForEstablishment en db.serverStatus() en MongoDB[cite: 8, 19].

---

## 4. Conclusión

Con 50,000 registros cargados y sin concurrencia pesada, ambos motores responden rápido en esta consulta puntual por idcliente = 101 (23 ms en MongoDB examinando los 50,000 documentos para devolver 20)[cite: 14, 16, 20]. Sin embargo, el diagnóstico evidencia que **ambos motores realizan un escaneo completo por falta de índice en idcliente**, lo que sienta la línea base para optimizar consultas e índices en los siguientes laboratorios[cite: 8, 20].
