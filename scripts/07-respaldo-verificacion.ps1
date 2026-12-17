# Laboratorio 4.7 - Respaldo, verificación de restauración y alerta sin contraseñas en texto plano
$ErrorActionPreference = "Continue"
$env:Path = "C:\Program Files\PostgreSQL\17\bin;$env:Path"

$fecha = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$carpetaBackup = "respaldos"
New-Item -ItemType Directory -Force -Path $carpetaBackup | Out-Null

# Alerta preventiva de espacio libre en unidad C: (< 15% dispara aviso)
$disco = Get-PSDrive C
$librePct = [math]::Round(($disco.Free / ($disco.Used + $disco.Free)) * 100, 2)
if ($librePct -lt 15) {
    Write-Output "[ALERTA] Espacio libre bajo en C:: ${librePct}% (< 15%)"
} else {
    Write-Output "[OK] Espacio libre en C:: ${librePct}%"
}

# 1. Respaldo PostgreSQL (formato custom -Fc)
$pgDumpFile = "$carpetaBackup/bdventas_$fecha.dump"
$t0Pg = Get-Date
pg_dump -U postgres -Fc -d bdventas -f $pgDumpFile
$exitPg = $LASTEXITCODE
$durPg = [math]::Round(((Get-Date) - $t0Pg).TotalSeconds, 2)
$sizePg = if (Test-Path $pgDumpFile) { (Get-Item $pgDumpFile).Length } else { 0 }

if ($exitPg -ne 0 -or $sizePg -eq 0) {
    Write-Output "[ALERTA] Falló el respaldo de PostgreSQL (ExitCode=$exitPg)"
} else {
    Write-Output "[RESPALDO PG] Archivo=$pgDumpFile | Duracion=${durPg}s | ExitCode=$exitPg | Tamano=${sizePg} bytes"
}

# 2. Respaldo MongoDB desde contenedor practicaMongo
$mongoDumpDir = "/tmp/backup_BDventas_$fecha"
$t0Mg = Get-Date
docker exec practicaMongo mongodump --db BDventas --out $mongoDumpDir
$exitMg = $LASTEXITCODE
$durMg = [math]::Round(((Get-Date) - $t0Mg).TotalSeconds, 2)

if ($exitMg -ne 0) {
    Write-Output "[ALERTA] Falló el respaldo de MongoDB (ExitCode=$exitMg)"
} else {
    Write-Output "[RESPALDO MONGO] RutaContenedor=$mongoDumpDir | Duracion=${durMg}s | ExitCode=$exitMg"
}

# 3. Restauración de prueba en base temporal bdventas_restore_test
if ($exitPg -eq 0 -and (Test-Path $pgDumpFile)) {
    psql -U postgres -d postgres -c "DROP DATABASE IF EXISTS bdventas_restore_test;"
    psql -U postgres -d postgres -c "CREATE DATABASE bdventas_restore_test;"
    pg_restore -U postgres -d bdventas_restore_test $pgDumpFile
    $exitRest = $LASTEXITCODE
    psql -U postgres -d bdventas_restore_test -c "SELECT count(*) AS filas_restauradas FROM ventas;"
    Write-Output "[RESTAURACION PG] Base=bdventas_restore_test | ExitCode=$exitRest"
}
