@echo off
chcp 65001 >nul
echo ====================================
echo 智慧城市方案设计智能体系统
echo 快速启动脚本
echo ====================================
echo.

cd /d "%~dp0"

echo 正在检查Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Python，请先安装Python 3
    echo 下载地址：https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [成功] Python已安装
echo.
echo 正在启动HTTP服务器...
echo 服务器地址：http://localhost:8000
echo 按 Ctrl+C 可以停止服务器
echo.

python -m http.server 8000
