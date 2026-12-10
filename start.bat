@echo off
rem Soda Music launcher: start backend if port 8612 is free, otherwise just open it
netstat -ano | findstr ":8612" | findstr "LISTENING" >nul
if not errorlevel 1 (
  echo [Soda Music] Server is already running at http://localhost:8612/
  start "" http://localhost:8612/
  timeout /t 2 /nobreak >nul
  exit /b 0
)
start "soda-music-server" /d "%~dp0backend" cmd /k npm start
timeout /t 4 /nobreak >nul
start "" http://localhost:8612/
