@echo off
echo ================================
echo 智慧城市系统 - 后端服务启动
echo ================================
echo.

cd /d "%~dp0"

REM 检查node_modules是否存在
if not exist "node_modules\" (
    echo [1/2] 安装依赖...
    call npm install
) else (
    echo [1/2] 依赖已安装 ✓
)

echo.
echo [2/2] 启动服务器...
echo.
echo 服务器地址: http://localhost:4000
echo 健康检查: http://localhost:4000/health
echo.
echo 按 Ctrl+C 停止服务器
echo.

call npm start

pause
