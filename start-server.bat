@echo off
echo Starting SmartCity frontend server with no-cache...
cd frontend
python -m http.server 8080
pause
