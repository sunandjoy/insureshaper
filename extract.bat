@echo off
timeout /t 3 /nobreak >nul
powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('nodejs.zip', '.')"
echo Extraction completed
