@echo off
REM 百度搜索代理服务器快速启动脚本 (Windows)

echo.
echo ===============================================
echo   百度搜索API代理服务器 - 快速启动
echo ===============================================
echo.

REM 检查是否选择了Node.js或Python
if "%1"=="node" goto NODE
if "%1"=="python" goto PYTHON
if "%1"=="py" goto PYTHON

REM 默认尝试Node.js
:NODE
echo [*] 检查Node.js环境...
where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [✓] 找到Node.js
    echo.
    echo [*] 正在启动Node.js代理服务器...
    echo.

    REM 检查是否已安装依赖
    if not exist "node_modules\" (
        echo [!] 首次运行，正在安装依赖...
        call npm install
        echo.
    )

    REM 检查.env文件
    if not exist ".env" (
        echo [!] 警告: 未找到.env文件
        echo [!] 请复制.env.example为.env并配置您的百度API Key
        echo.
        pause
    )

    REM 启动服务器
    call node baidu-proxy-server.js
    goto END
)

:PYTHON
echo [*] 检查Python环境...
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [✓] 找到Python
    echo.
    echo [*] 正在启动Python代理服务器...
    echo.

    REM 检查是否已安装依赖
    python -c "import flask" 2>nul
    if %ERRORLEVEL% NEQ 0 (
        echo [!] 首次运行，正在安装依赖...
        call pip install -r requirements.txt
        echo.
    )

    REM 检查.env文件
    if not exist ".env" (
        echo [!] 警告: 未找到.env文件
        echo [!] 请复制.env.example为.env并配置您的百度API Key
        echo.
        pause
    )

    REM 启动服务器
    python baidu_proxy_server.py
    goto END
)

echo [✗] 错误: 未找到Node.js或Python环境
echo.
echo 请先安装Node.js或Python:
echo   - Node.js: https://nodejs.org/
echo   - Python: https://www.python.org/
echo.

:END
pause
