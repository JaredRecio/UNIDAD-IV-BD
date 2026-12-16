// Laboratorio 4.3 - Diseño y evaluación de índices (MongoDB)
use("BDventas");

const fInicio = new Date("2025-06-15T00:00:00Z");
const fFin    = new Date("2025-06-16T00:00:00Z");

print("=== 1. ANTES: idcliente = 101 ===");
const antesCli = db.Ventas.find({ idcliente: 101 }).explain("executionStats");
printjson({
  stage: antesCli.queryPlanner.winningPlan.stage,
  nReturned: antesCli.executionStats.nReturned,
  executionTimeMillis: antesCli.executionStats.executionTimeMillis,
  totalKeysExamined: antesCli.executionStats.totalKeysExamined,
  totalDocsExamined: antesCli.executionStats.totalDocsExamined
});

print("=== 2. ANTES: rango fecha_venta ===");
const antesFec = db.Ventas.find(
  { fecha_venta: { $gte: fInicio, $lt: fFin } },
  { _id: 1, idcliente: 1, importe: 1, estado: 1 }
).explain("executionStats");
printjson({
  stage: antesFec.queryPlanner.winningPlan.stage,
  nReturned: antesFec.executionStats.nReturned,
  executionTimeMillis: antesFec.executionStats.executionTimeMillis,
  totalKeysExamined: antesFec.executionStats.totalKeysExamined,
  totalDocsExamined: antesFec.executionStats.totalDocsExamined
});

print("=== 3. CREANDO ÍNDICES ===");
db.Ventas.createIndex({ idcliente: 1 }, { name: "idx_ventas_idcliente" });
db.Ventas.createIndex({ fecha_venta: 1 }, { name: "idx_ventas_fecha_venta" });
db.Ventas.createIndex({ ciudad: 1, estado: 1 }, { name: "idx_ventas_ciudad_estado" });

printjson(db.Ventas.getIndexes());

print("=== 4. DESPUÉS: idcliente = 101 ===");
const despuesCli = db.Ventas.find({ idcliente: 101 }).explain("executionStats");
printjson({
  winningPlan: despuesCli.queryPlanner.winningPlan,
  nReturned: despuesCli.executionStats.nReturned,
  executionTimeMillis: despuesCli.executionStats.executionTimeMillis,
  totalKeysExamined: despuesCli.executionStats.totalKeysExamined,
  totalDocsExamined: despuesCli.executionStats.totalDocsExamined
});

print("=== 5. DESPUÉS: rango fecha_venta ===");
const despuesFec = db.Ventas.find(
  { fecha_venta: { $gte: fInicio, $lt: fFin } },
  { _id: 1, idcliente: 1, importe: 1, estado: 1 }
).explain("executionStats");
printjson({
  winningPlan: despuesFec.queryPlanner.winningPlan,
  nReturned: despuesFec.executionStats.nReturned,
  executionTimeMillis: despuesFec.executionStats.executionTimeMillis,
  totalKeysExamined: despuesFec.executionStats.totalKeysExamined,
  totalDocsExamined: despuesFec.executionStats.totalDocsExamined
});

const st = db.Ventas.stats();
printjson({
  count: st.count,
  nindexes: st.nindexes,
  indexSize: st.indexSize,
  totalIndexSize: st.totalIndexSize
});
