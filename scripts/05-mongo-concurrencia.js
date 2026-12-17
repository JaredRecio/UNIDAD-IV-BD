// Laboratorio 4.5 - Concurrencia controlada (MongoDB)
use("BDventas");

const docInicial = db.Ventas.findOne({}, { _id: 1, idcliente: 1, importe: 1 });
print("=== DOCUMENTO INICIAL ===");
printjson(docInicial);

const r1 = db.Ventas.updateOne(
  { _id: docInicial._id },
  { $inc: { importe: 25 } }
);
const r2 = db.Ventas.updateOne(
  { _id: docInicial._id },
  { $inc: { importe: -10 } }
);

print("=== RESULTADO CLIENTE 1 (+25) ===");
printjson(r1);
print("=== RESULTADO CLIENTE 2 (-10) ===");
printjson(r2);

const docFinal = db.Ventas.findOne({ _id: docInicial._id }, { _id: 1, idcliente: 1, importe: 1 });
print("=== DOCUMENTO FINAL ===");
printjson(docFinal);
print("Diferencia neta esperada en importe: +15 | Real: " + (docFinal.importe - docInicial.importe));
