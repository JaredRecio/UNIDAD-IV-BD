# Laboratorio 4.4 — Diseño documental y agregaciones

**Materia:** Gestión de Seguridad y Desempeño de Bases de Datos — Unidad IV  
**Estudiante:** Jesus Jared Recio Ozua  
**Motor principal:** MongoDB 8.0.40 (`BDventas.Ventas`, 50,000 documentos)  

---

## 1. Índice compuesto y consulta filtrada + ordenada

Se creó el índice compuesto `{ estado: 1, fecha_venta: -1 }` (`idx_ventas_estado_fecha_desc`) alineado con el filtro por `estado` y el orden descendente por `fecha_venta`:

* **Consulta:** `db.Ventas.find({ estado: "Pagada" }).sort({ fecha_venta: -1 }).explain("executionStats")`.
* **Observación:** al colocar el campo de igualdad (`estado`) primero y el de ordenamiento (`fecha_venta: -1`) a continuación, el índice soporta el filtrado y el ordenamiento sin requerir ordenamientos adicionales costosos en memoria (ver métricas exactas en `evidencias/04-mongo-agregaciones.txt`).

---

## 2. Pipeline de agregación: ventas agrupadas por cliente

Se ejecutó un pipeline filtrando primero con `$match` (`estado: "Pagada"`), agrupando por cliente con `$group` (`totalVentas` con `$sum: "$importe"` y `operaciones` con `$sum: 1`), ordenando con `$sort: { totalVentas: -1 }` y limitando con `$limit: 10`. Colocar `$match` al inicio reduce el volumen de documentos que pasan a las etapas siguientes.

---

## 3. Diseño documental: referenciado vs. desnormalizado

| Aspecto | Modelo referenciado (`idcliente` / `idventa`) | Modelo desnormalizado (datos del cliente o ítems incrustados) |
|---|---|---|
| **Estructura** | La venta guarda `idcliente` y referencia a una colección `Clientes` (o detalle separado). | Se incrustan datos frecuentes de lectura (ej. resumen de cliente o líneas de venta) dentro del documento. |
| **Lecturas** | Puede requerir consultas adicionales o `$lookup`, pero mantiene documentos compactos. | Lectura en una sola operación sin joins; ideal para datos que se consultan juntos. |
| **Escrituras y consistencia** | Actualizar datos del cliente ocurre en un solo lugar, sin duplicación. | Si cambia un dato duplicado, hay que actualizar varias copias o asumir eventual consistencia. |
| **Riesgos** | Más rondas de consulta si se necesitan campos relacionados constantemente. | Crecimiento excesivo de documentos o arreglos (límite BSON de 16 MB) y desactualización si no se controla. |

**Decisión de diseño:** para el registro transaccional de ventas (`BDventas.Ventas`), mantener la referencia por `idcliente` evita duplicar información cambiante del cliente en miles de operaciones y conserva el documento ligero, mientras que incrustar solo snapshot mínimo necesario (si el negocio lo exige al momento de la venta) protege el historial frente a cambios futuros sin inflar el documento.
