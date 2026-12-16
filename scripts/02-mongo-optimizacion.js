// Laboratorio 4.2 - Optimización comparativa (MongoDB)
use("BDventas");

const fInicio = new Date("2025-06-15T00:00:00Z");
const fFin    = new Date("2025-06-16T00:00:00Z");

print("=== 1. ANTES: Consulta sin índice y sin proyección (rango de fecha) ===");
const expAntes = db.Ventas.find({
  fecha_venta: { $gte: fInicio, $lt: fFin }
}).explain("executionStats");

printjson({
  stage: expAntes.queryPlanner.winningPlan.stage,
  nReturned: expAntes.executionStats.nReturned,
  executionTimeMillis: expAntes.executionStats.executionTimeMillis,
  totalKeysExamined: expAntes.executionStats.totalKeysExamined,
  totalDocsExamined: expAntes.executionStats.totalDocsExamined
});

print("=== 2. DESPUÉS: Rango de fecha + proyección limitada de campos ===");
const expDespues = db.Ventas.find(
  { fecha_venta: { $gte: fInicio, $lt: fFin } },
  { _id: 1, idcliente: 1, importe: 1, estado: 1 }
).explain("executionStats");

printjson({
  stage: expDespues.queryPlanner.winningPlan.stage,
  nReturned: expDespues.executionStats.nReturned,
  executionTimeMillis: expDespues.executionStats.executionTimeMillis,
  totalKeysExamined: expDespues.executionStats.totalKeysExamined,
  totalDocsExamined: expDespues.executionStats.totalDocsExamined
});

print("=== 3. ESTADÍSTICAS DE LA COLECCIÓN (stats) ===");
const st = db.Ventas.stats();
printjson({
  ns: st.ns,
  count: st.count,
  size: st.size,
  storageSize: st.storageSize,
  nindexes: st.nindexes
});
