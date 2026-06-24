Backup MongoDB (mongodump) - instrucciones

Archivo: backup_mongo.bat
Ubicación: c:\Users\santi\Desktop\DAI\backup_mongo.bat

Uso básico (cmd.exe):
1. Abre cmd.exe y navega a la carpeta del proyecto:
   cd /d C:\Users\santi\Desktop\DAI

2. (Opcional) Define la URI de MongoDB y la carpeta de backups:
   set MONGO_URI=mongodb://user:password@host:27017/miBD
   set BACKUP_DIR=C:\Backups\mongo

3. Ejecuta el script:
   backup_mongo.bat

¿Qué hace?
- Usa `mongodump --archive --gzip` para crear un archivo comprimido con la copia de seguridad.
- Si no se especifica MONGO_URI, usa mongodb://localhost:27017
- Si no se especifica BACKUP_DIR, crea una carpeta `backups` al lado del script.
- El archivo de salida se llama dump-YYYYMMDD-HHMMSS.gz

Seguridad y buenas prácticas
- Evita poner credenciales en texto plano en scripts. Usa variables de entorno del sistema o archivos seguros.
- Para backups periódicos, programa tareas con el Programador de Tareas de Windows.
- Valida las copias restaurando con `mongorestore --archive=... --gzip` en un entorno de pruebas.

Restaurar ejemplo:
  mongorestore --uri="mongodb://localhost:27017/miBD" --archive="C:\Backups\mongo\dump-20251010-120000.gz" --gzip
