@echo off
chcp 65001 >nul
echo ========================================
echo    PowerPoint MCP Server 启动脚本
echo ========================================
echo.

REM 检查 Python 是否安装
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Python，请先安装 Python 3.6+
    pause
    exit /b 1
)

echo [1/4] 检查 Python 环境...
python --version

echo.
echo [2/4] 检查 UVX 工具...
uvx --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [提示] UVX 未安装，尝试使用 pip...
    echo.
    echo [3/4] 安装 office-powerpoint-mcp-server...
    pip install office-powerpoint-mcp-server
    if %errorlevel% neq 0 (
        echo [错误] 安装失败，请检查网络连接或手动安装
        pause
        exit /b 1
    )
    echo.
    echo [4/4] 启动 MCP Server (端口 8001)...
    python -m ppt_mcp_server --transport http --port 8001
) else (
    echo [✓] UVX 已安装
    echo.
    echo [3/4] 使用 UVX 启动 MCP Server (端口 8001)...
    uvx --from office-powerpoint-mcp-server ppt_mcp_server --transport http --port 8001
)

pause
