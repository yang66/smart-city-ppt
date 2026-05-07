@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════╗
echo ║   智慧城市系统 - 一键启动所有服务             ║
echo ╚══════════════════════════════════════════════╝
echo.

REM 检查端口占用
echo [1/6] 检查端口占用...
netstat -ano | findstr ":3000" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [⚠] 端口 3000 已被占用，搜索代理服务可能已在运行
)

netstat -ano | findstr ":4000" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [⚠] 端口 4000 已被占用，后端服务可能已在运行
)

netstat -ano | findstr ":8001" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [⚠] 端口 8001 已被占用，PowerPoint MCP服务可能已在运行
)

netstat -ano | findstr ":8080" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [⚠] 端口 8080 已被占用，前端服务可能已在运行
)

echo.
echo [2/6] 启动 PowerPoint MCP Server (端口 8001)...
echo 💡 这是专业PPT生成服务，可能需要几分钟首次启动...
start "PowerPoint-MCP-Server" cmd /c "%~dp0start-mcp-server.bat"
timeout /t 5 /nobreak >nul

echo.
echo [3/6] 启动后端服务 (端口 4000)...
start "智慧城市-后端服务" /min cmd /c "cd /d %~dp0backend && npm start"
timeout /t 3 /nobreak >nul

echo.
echo [4/6] 启动搜索代理服务 (端口 3000)...
start "智慧城市-搜索代理" /min cmd /c "cd /d %~dp0proxy-server && node baidu-proxy-server.js"
timeout /t 2 /nobreak >nul

echo.
echo [5/6] 启动前端服务 (端口 8080)...
start "智慧城市-前端服务" /min cmd /c "cd /d %~dp0frontend && python -m http.server 8080"
timeout /t 2 /nobreak >nul

echo.
echo [6/6] 等待服务启动完成...
timeout /t 3 /nobreak >nul

echo.
echo ════════════════════════════════════════════════
echo  ✅ 所有服务启动完成！
echo ════════════════════════════════════════════════
echo.
echo  📱 前端访问地址： http://localhost:8080
echo  📊 后端API地址：  http://localhost:4000
echo  🔍 搜索代理地址： http://localhost:3000
echo  🎨 PPT MCP服务：  http://localhost:8001
echo.
echo  💡 提示：
echo     - 服务窗口已在后台运行
echo     - 关闭窗口即可停止对应服务
echo     - 首次运行PowerPoint MCP可能需要安装依赖
echo     - PowerPoint MCP提供25+专业PPT模板
echo.

REM 询问是否自动打开浏览器
set /p OPEN_BROWSER="是否自动打开浏览器？(Y/N): "
if /i "%OPEN_BROWSER%"=="Y" (
    echo 正在打开浏览器...
    start http://localhost:8080
)

echo.
pause
