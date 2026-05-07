@echo off
taskkill /F /IM node.exe >nul 2>&1
cd /d "%~dp0"
echo 重启后端服务器...
start cmd /k npm start
