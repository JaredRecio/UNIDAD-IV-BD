// Laboratorio 4.1 - Diagnóstico inicial (MongoDB)
use("BDventas");

print("=== VERSIÓN ===");
print(db.version());

print("=== 1. EXPLAIN EXECUTIONSTATS (idcliente: 101) ===");
const exp = db.Ventas.find({ idcliente: 101 }).explain("executionStats");
printjson({
  winningPlan: exp.queryPlanner.winningPlan,
  executionSuccess: exp.executionStats.executionSuccess,
  nReturned: exp.executionStats.nReturned,
  executionTimeMillis: exp.executionStats.executionTimeMillis,
  totalKeysExamined: exp.executionStats.totalKeysExamined,
  totalDocsExamined: exp.executionStats.totalDocsExamined
});

print("=== 2. CONTADORES OPERATIVOS (opcounters) ===");
printjson(db.serverStatus().opcounters);

print("=== 3. MEMORIA, CACHÉ WIREDTIGER Y CONEXIONES ===");
printjson({
  mem: db.serverStatus().mem,
  wiredTigerCache: {
    bytesCurrentlyInCache: db.serverStatus().wiredTiger.cache["bytes currently in the cache"],
    maxBytesConfigured: db.serverStatus().wiredTiger.cache["maximum bytes configured"]
  },
  connections: db.serverStatus().connections
});

print("=== 4. TAMAÑO DE LA BASE DE DATOS ===");
printjson(db.stats());
