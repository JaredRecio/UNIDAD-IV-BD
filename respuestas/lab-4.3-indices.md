# Laboratorio 4.3 — Diseño y evaluación de índices

**Materia:** Gestión de Seguridad y Desempeño de Bases de Datos — Unidad IV  
**Estudiante:** Jesus Jared Recio Ozua  
**Motores:** PostgreSQL 17rc1 (`bdventas.Ventas`) y MongoDB 8.0.40 (`BDventas.Ventas`, 50,000 documentos)  

---

## 1. Índices creados

* **PostgreSQL 17rc1:**
  * `idx_ventas_idcliente` sobre `Ventas(idcliente)` (B-Tree).
  * `idx_ventas_fecha_venta` sobre `Ventas(fecha_venta)` (B-Tree).
  * `idx_ventas_ciudad_estado` sobre `Ventas(ciudad, estado)` (B-Tree compuesto).
* **MongoDB 8.0.40:**
  * `idx_ventas_idcliente` sobre `{ idcliente: 1 }`.
  * `idx_ventas_fecha_venta` sobre `{ fecha_venta: 1 }`.
  * `idx_ventas_ciudad_estado` sobre `{ ciudad: 1, estado: 1 }`.

---

## 2. Evaluación antes y después de indexar

| Motor | Consulta | Antes del índice | Después del índice | Resultado observado |
|---|---|---|---|---|
| **MongoDB 8.0.40** | Rango `fecha_venta` + proyección (`_id, idcliente, importe, estado`) | `COLLSCAN` (`28`–`34` ms, `50000` docs examinados) | `IXSCAN` (`idx_ventas_fecha_venta`) -> `FETCH` -> `PROJECTION_SIMPLE` (`2` ms) | `nReturned: 74`, `totalKeysExamined: 74`, `totalDocsExamined: 74`; `nindexes: 4`, `totalIndexSize: 1,703,936` bytes |
| **PostgreSQL 17rc1** | Búsqueda por `idcliente` y rango `fecha_venta` | `Seq Scan on ventas` (ver `evidencias/03-postgres-indices.txt`) | Uso de índices B-Tree / escaneo optimizado (ver `evidencias/03-postgres-indices.txt`) | Comparación de tiempo, buffers y tamaño de índices en `evidencias/03-postgres-indices.txt` |

---

## 3. Trade-offs y conclusión

* **Beneficio en lectura:** al indexar `fecha_venta` en MongoDB, se eliminó el escaneo completo de 50,000 documentos y se leyeron únicamente las 74 entradas coincidentes en el índice y los 74 documentos correspondientes, reduciendo el tiempo de ejecución a `2` ms.
* **Costo en escritura y almacenamiento:** mantener índices adicionales (`nindexes: 4`, `totalIndexSize: 1,703,936` bytes en MongoDB; `pg_indexes_size('ventas')` en PostgreSQL) consume espacio en disco/memoria y agrega costo en operaciones `INSERT`, `UPDATE` y `DELETE`, por lo que deben crearse solo para columnas y combinaciones usadas en filtros, rangos, joins u ordenamientos frecuentes.
