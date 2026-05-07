@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════╗
echo ║   智慧城市系统 - 停止所有服务                 ║
echo ╚══════════════════════════════════════════════╝
echo.

echo 正在查找并停止服务...
echo.

REM 查找并停止后端服务 (端口 4000)
echo [1/3] 检查后端服务 (端口 4000)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":4000.*LISTENING"') do (
    echo 发现进程 PID: %%a
    taskkill /F /PID %%a 2>nul
    if %ERRORLEVEL% EQU 0 (
        echo     ✓ 后端服务已停止
    ) else (
        echo     ✗ 无法停止进程 %%a
    )
)

REM 查找并停止搜索代理服务 (端口 3000)
echo.
echo [2/3] 检查搜索代理服务 (端口 3000)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000.*LISTENING"') do (
    echo 发现进程 PID: %%a
    taskkill /F /PID %%a 2>nul
    if %ERRORLEVEL% EQU 0 (
        echo     ✓ 搜索代理服务已停止
    ) else (
        echo     ✗ 无法停止进程 %%a
    )
)

REM 查找并停止前端服务 (端口 8080)
echo.
echo [3/3] 检查前端服务 (端口 8080)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080.*LISTENING"') do (
    echo 发现进程 PID: %%a
    taskkill /F /PID %%a 2>nul
    if %ERRORLEVEL% EQU 0 (
        echo     ✓ 前端服务已停止
    ) else (
        echo     ✗ 无法停止进程 %%a
    )
)

echo.
echo ════════════════════════════════════════════════
echo  ✅ 服务停止完成
echo ════════════════════════════════════════════════
echo.
pause
