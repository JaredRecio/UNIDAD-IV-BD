# Laboratorio 4.7 — Automatización segura

**Materia:** Gestión de Seguridad y Desempeño de Bases de Datos — Unidad IV[cite: 7]  
**Estudiante:** Jesus Jared Recio Ozua  
**Motores:** PostgreSQL 17rc1 (`bdventas`) y MongoDB 8.0.40 (`BDventas`)[cite: 7, 13]  

---

## 1. Scripts y ejecución de respaldos

* **PostgreSQL:** se implementó respaldo lógico en formato comprimido (`pg_dump -Fc -d bdventas`) hacia `respaldos/`[cite: 7].
* **MongoDB:** se implementó respaldo con `mongodump --db BDventas --out ...` en el contenedor `practicaMongo`[cite: 7, 13].
* **Registro de ejecución:** fecha, duración, código de salida, tamaño y ruta se registran en `evidencias/07-automatizacion-respaldos.txt` (sin almacenar contraseñas en texto plano)[cite: 7].

---

## 2. Verificación de restauración

* El respaldo de PostgreSQL se restauró en la base de prueba `bdventas_restore_test` mediante `pg_restore` y se validó el conteo de filas en `ventas` (ver `evidencias/07-automatizacion-respaldos.txt`)[cite: 7].

---

## 3. Diseño de alerta por fallo o bajo espacio libre

* **Condición de fallo de respaldo:** código de salida distinto de `0` (`$LASTEXITCODE -ne 0`) o archivo de respaldo vacío/inexistente -> severidad **Alta**, notificación al DBA y reintento/revisión de permisos o espacio[cite: 7].
* **Condición de espacio libre bajo:** espacio libre en disco por debajo del `15 %` -> severidad **Media/Alta**, alerta preventiva para depurar respaldos antiguos, revisar crecimiento de WAL/datos o ampliar disco[cite: 7].
