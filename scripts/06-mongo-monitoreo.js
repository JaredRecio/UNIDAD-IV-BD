// Laboratorio 4.6 - Monitoreo y diagnóstico (MongoDB)
use("BDventas");

const statsDb = db.stats();
const stColl = db.Ventas.stats();
const srv = db.serverStatus();

print("=== 1. TAMAÑO DE BD Y COLECCIÓN ===");
printjson({
  db: statsDb.db,
  dataSizeBytes: statsDb.dataSize,
  storageSizeBytes: statsDb.storageSize,
  indexSizeBytes: statsDb.indexSize,
  collCount: stColl.count,
  collStorageBytes: stColl.storageSize
});

print("=== 2. CONEXIONES Y OPERACIONES (opcounters) ===");
printjson({
  connections: srv.connections,
  opcounters: srv.opcounters
});

print("=== 3. OPERACIONES ACTUALES (currentOp) ===");
const ops = db.currentOp({ active: true });
printjson({
  inprogCount: ops.inprog ? ops.inprog.length : 0
});

print("=== 4. SIMULACIÓN DE CONSULTA / CARGA CONTROLADA ===");
const t0 = Date.now();
const aggPrueba = db.Ventas.aggregate([
  { $match: { importe: { $gte: 500 } } },
  { $group: { _id: "$ciudad", total: { $sum: "$importe" }, n: { $sum: 1 } } },
  { $sort: { total: -1 } }
]).toArray();
const durMs = Date.now() - t0;
printjson({
  duracionMs: durMs,
  gruposDevueltos: aggPrueba.length,
  topCiudad: aggPrueba[0]
});
