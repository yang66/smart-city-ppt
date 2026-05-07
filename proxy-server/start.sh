#!/bin/bash
# 百度搜索代理服务器快速启动脚本 (Linux/Mac)

echo ""
echo "==============================================="
echo "  百度搜索API代理服务器 - 快速启动"
echo "==============================================="
echo ""

# 检测命令行参数
if [ "$1" = "python" ] || [ "$1" = "py" ]; then
    USE_PYTHON=true
else
    USE_PYTHON=false
fi

# 尝试使用Node.js
if [ "$USE_PYTHON" = false ]; then
    echo "[*] 检查Node.js环境..."
    if command -v node &> /dev/null; then
        echo "[✓] 找到Node.js"
        echo ""
        echo "[*] 正在启动Node.js代理服务器..."
        echo ""

        # 检查是否已安装依赖
        if [ ! -d "node_modules" ]; then
            echo "[!] 首次运行，正在安装依赖..."
            npm install
            echo ""
        fi

        # 检查.env文件
        if [ ! -f ".env" ]; then
            echo "[!] 警告: 未找到.env文件"
            echo "[!] 请复制.env.example为.env并配置您的百度API Key"
            echo ""
            read -p "按Enter继续..."
        fi

        # 启动服务器
        node baidu-proxy-server.js
        exit 0
    fi
fi

# 尝试使用Python
echo "[*] 检查Python环境..."
if command -v python3 &> /dev/null; then
    echo "[✓] 找到Python3"
    echo ""
    echo "[*] 正在启动Python代理服务器..."
    echo ""

    # 检查是否已安装依赖
    python3 -c "import flask" 2> /dev/null
    if [ $? -ne 0 ]; then
        echo "[!] 首次运行，正在安装依赖..."
        pip3 install -r requirements.txt
        echo ""
    fi

    # 检查.env文件
    if [ ! -f ".env" ]; then
        echo "[!] 警告: 未找到.env文件"
        echo "[!] 请复制.env.example为.env并配置您的百度API Key"
        echo ""
    fi

    # 启动服务器
    python3 baidu_proxy_server.py
    exit 0
fi

echo "[✗] 错误: 未找到Node.js或Python环境"
echo ""
echo "请先安装Node.js或Python:"
echo "  - Node.js: https://nodejs.org/"
echo "  - Python: https://www.python.org/"
echo ""
