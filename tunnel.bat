@echo off
chcp 65001 >nul
rem Soda Music 公网隧道：把本机 8612 后端映射成 https 公网地址（cloudflared 快速隧道）
title Soda Music Tunnel 8612

netstat -ano | findstr ":8612" | findstr "LISTENING" >nul
if errorlevel 1 (
  echo [Soda Music] 后端未启动，正在启动 backend ...
  start "soda-music-server" /d "%~dp0backend" cmd /k npm start
  timeout /t 6 /nobreak >nul
) else (
  echo [Soda Music] 后端已在 8612 运行
)

echo.
echo [Soda Music] 正在创建公网链接，请稍等 10 秒左右 ...
echo 下面出现 https://xxxx.trycloudflare.com 就是公网地址
echo 注意：关闭本窗口 = 公网链接立即失效；重新打开会得到一个新地址
echo.

"%USERPROFILE%\.local\bin\cloudflared.exe" tunnel --url http://localhost:8612 --no-autoupdate

pause
