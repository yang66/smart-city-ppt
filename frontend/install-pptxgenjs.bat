@echo off
echo ========================================
echo PptxGenJS 库安装脚本
echo ========================================
echo.

cd /d "%~dp0"

REM 检查 npm 是否可用
where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [错误] 未找到 npm，请先安装 Node.js
    echo.
    echo 请手动下载 pptxgen.bundle.js 并保存到 libs 目录
    echo 下载地址: https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js
    pause
    exit /b 1
)

echo [1/2] 创建 libs 目录...
if not exist "libs" mkdir libs

echo [2/2] 下载 PptxGenJS 库...
echo 正在从 unpkg.com 下载...

curl -L -o "libs/pptxgen.bundle.js" "https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo [成功] PptxGenJS 已安装到 libs 目录
    echo ========================================
    echo.
    echo 文件大小:
    dir libs\pptxgen.bundle.js | find "pptxgen.bundle.js"
    echo.
    echo 请刷新浏览器页面
) else (
    echo.
    echo ========================================
    echo [失败] 下载失败
    echo ========================================
    echo.
    echo 请尝试以下方法:
    echo 1. 检查网络连接
    echo 2. 手动下载: https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js
    echo 3. 保存到: frontend\libs\pptxgen.bundle.js
)

pause
