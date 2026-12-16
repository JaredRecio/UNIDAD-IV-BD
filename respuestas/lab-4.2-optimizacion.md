# Laboratorio 4.2 — Optimización comparativa

**Materia:** Gestión de Seguridad y Desempeño de Bases de Datos — Unidad IV  
**Estudiante:** Jesus Jared Recio Ozua  
**Motores:** PostgreSQL 17rc1 (`bdventas.Ventas`) y MongoDB 8.0.40 (`BDventas.Ventas`, 50,000 documentos)[cite: 3]  

---

## 1. Cambios aplicados

1. **Filtro por rango de fecha:** se consultó el rango `[2025-06-15, 2025-06-16)` sobre `fecha_venta`, evitando funciones sobre la columna filtrada que impiden aprovechar un índice y definiendo con claridad el intervalo[cite: 3].
2. **Proyección limitada de campos/columnas:** se seleccionaron únicamente `id` / `_id`, `idcliente`, `importe` y `estado` en lugar de traer todos los campos, reduciendo el volumen de datos proyectado[cite: 3].
3. **Actualización de estadísticas:** se ejecutó `ANALYZE Ventas` en PostgreSQL y `db.Ventas.stats()` en MongoDB para mantener vigentes las estadísticas del optimizador y del almacenamiento[cite: 3].

---

## 2. Comparativa antes / después

| Motor | Escenario | Plan / Stage | Tiempo | Examinados | Devueltos |
|---|---|---|---|---|---|
| **PostgreSQL 17rc1** | Sin índice / filtro de fecha | `Seq Scan on ventas` (`evidencias/02-postgres-optimizacion.txt`)[cite: 3] | Ver `02-postgres-optimizacion.txt`[cite: 3] | 50,000 filas (`02-postgres-optimizacion.txt`)[cite: 3] | Filas del día `2025-06-15`[cite: 3] |
| **PostgreSQL 17rc1** | Rango + proyección + `ANALYZE` | `Seq Scan on ventas` (`02-postgres-optimizacion.txt`)[cite: 3] | Ver `02-postgres-optimizacion.txt`[cite: 3] | 50,000 filas (`02-postgres-optimizacion.txt`)[cite: 3] | `id, idcliente, importe, estado`[cite: 3] |
| **MongoDB 8.0.40** | Antes (rango sin proyección) | `COLLSCAN` (`02-mongo-optimizacion.txt`)[cite: 3] | Ver `02-mongo-optimizacion.txt`[cite: 3] | `totalDocsExamined: 50000`[cite: 3] | Documentos del rango (`02-mongo-optimizacion.txt`)[cite: 3] |
| **MongoDB 8.0.40** | Después (rango + proyección) | `COLLSCAN` (`02-mongo-optimizacion.txt`)[cite: 3] | Ver `02-mongo-optimizacion.txt`[cite: 3] | `totalDocsExamined: 50000`[cite: 3] | Campos proyectados (`02-mongo-optimizacion.txt`)[cite: 3] |

---

## 3. Explicación técnica

Sin un índice sobre `fecha_venta`, tanto PostgreSQL (`Seq Scan`) como MongoDB (`COLLSCAN`) siguen revisando los 50,000 registros/documentos para evaluar el predicado[cite: 3]. Sin embargo, usar rangos de fecha y limitar la proyección disminuye el trabajo por fila y el tamaño de la respuesta devuelta, dejando la consulta lista para ganar velocidad cuando se agreguen índices en el **Laboratorio 4.3**[cite: 3].
