// Laboratorio 4.4 - Diseño documental y agregaciones (MongoDB)
use("BDventas");

print("=== 1. ÍNDICE COMPUESTO Y CONSULTA FILTRADA + ORDENADA ===");
db.Ventas.createIndex({ estado: 1, fecha_venta: -1 }, { name: "idx_ventas_estado_fecha_desc" });

const expSort = db.Ventas.find({ estado: "Pagada" })
  .sort({ fecha_venta: -1 })
  .explain("executionStats");

printjson({
  winningPlan: expSort.queryPlanner.winningPlan,
  nReturned: expSort.executionStats.nReturned,
  executionTimeMillis: expSort.executionStats.executionTimeMillis,
  totalKeysExamined: expSort.executionStats.totalKeysExamined,
  totalDocsExamined: expSort.executionStats.totalDocsExamined
});

print("=== 2. PIPELINE DE AGREGACIÓN: VENTAS AGRUPADAS POR CLIENTE ===");
const topClientes = db.Ventas.aggregate([
  { $match: { estado: "Pagada" } },
  {
    $group: {
      _id: "$idcliente",
      totalVentas: { $sum: "$importe" },
      operaciones: { $sum: 1 }
    }
  },
  { $sort: { totalVentas: -1 } },
  { $limit: 10 }
]).toArray();

printjson(topClientes);

print("=== 3. EXPLAIN DEL PIPELINE DE AGREGACIÓN ===");
const aggExplain = db.Ventas.aggregate([
  { $match: { estado: "Pagada" } },
  {
    $group: {
      _id: "$idcliente",
      totalVentas: { $sum: "$importe" },
      operaciones: { $sum: 1 }
    }
  },
  { $sort: { totalVentas: -1 } },
  { $limit: 10 }
]).explain("executionStats");

printjson(aggExplain.stages ? aggExplain.stages : aggExplain);
