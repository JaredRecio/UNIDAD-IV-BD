# Laboratorio 4.5 — Concurrencia controlada

**Materia:** Gestión de Seguridad y Desempeño de Bases de Datos — Unidad IV  
**Estudiante:** Jesus Jared Recio Ozua  
**Motores:** PostgreSQL 17rc1 (`bdventas.Ventas`) y MongoDB 8.0.40 (`BDventas.Ventas`)[cite: 14, 15]  

---

## 1. Bloqueos y esperas en PostgreSQL

* Al iniciar una transacción (`BEGIN`) y actualizar una fila sin confirmar (`UPDATE Ventas SET importe = importe + 10.00 WHERE id = 1`), otra sesión que intenta modificar la misma fila queda bloqueada hasta que se confirma (`COMMIT`) o revierte (`ROLLBACK`)[cite: 8, 14].
* En `pg_stat_activity` se observan las esperas con `wait_event_type = 'Lock'` (`transactionid` y `tuple`)[cite: 8, 14].

---

## 2. Deadlock en orden inverso (entorno de laboratorio)

* Al cruzar bloqueos sobre dos filas en orden inverso entre dos sesiones concurrentes, se forma un ciclo de espera (*deadlock*).
* PostgreSQL detecta el interbloqueo y aborta una transacción para liberar el sistema. Se previene manteniendo un orden consistente de acceso a recursos, transacciones cortas y reintentos controlados.

---

## 3. Actualización atómica con `$inc` en MongoDB

* MongoDB aplica `$inc` de forma atómica a nivel de documento, sumando o restando el incremento directamente sobre el valor actual (`+25` y `-10`, con efecto neto de `+15` sobre `_id: 1`, pasando de `911.9` a `926.9`) sin sobrescribir cambios previos por lectura desfasada (ver `evidencias/05-mongo-concurrencia.txt`)[cite: 8, 15].
