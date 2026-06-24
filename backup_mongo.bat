@echo off
REM backup_mongo.bat - Copia de seguridad de MongoDB usando mongodump (Windows cmd.exe)
REM Configura MONGO_URI y BACKUP_DIR como variables de entorno opcionales antes de ejecutar.

REM Ejemplo:
REM set MONGO_URI=mongodb://user:password@host:27017/miBD
REM set BACKUP_DIR=C:\Backups\mongo

setlocal enableextensions enabledelayedexpansion

:: URI por defecto si no se provee
if "%MONGO_URI%"=="" (
  set "MONGO_URI=mongodb://localhost:27017"
)

:: Carpeta de destino por defecto (carpeta backups dentro del script)
if "%BACKUP_DIR%"=="" (
  set "BACKUP_DIR=%~dp0backups"
)

:: Timestamp en formato YYYYMMDD-HHMMSS usando PowerShell (más fiable que %DATE%)
for /f "usebackq" %%i in (`powershell -NoProfile -Command "(Get-Date).ToString('yyyyMMdd-HHmmss')"`) do set "TIMESTAMP=%%i"

:: Crear carpeta si no existe
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

set "OUTFILE=%BACKUP_DIR%\dump-%TIMESTAMP%.gz"

echo Iniciando mongodump...
echo URI: %MONGO_URI%
echo Salida: %OUTFILE%

mongodump --uri="%MONGO_URI%" --archive="%OUTFILE%" --gzip
if errorlevel 1 (
  echo ERROR: mongodump falló con código %ERRORLEVEL%.
  exit /b %ERRORLEVEL%
)

echo Copia de seguridad completada: %OUTFILE%
endlocal
