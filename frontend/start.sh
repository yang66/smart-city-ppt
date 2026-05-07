#!/bin/bash

echo "===================================="
echo "智慧城市方案设计智能体系统"
echo "快速启动脚本"
echo "===================================="
echo ""

cd "$(dirname "$0")"

echo "正在检查Python..."
if ! command -v python3 &> /dev/null
then
    echo "[错误] 未检测到Python3，请先安装Python 3"
    echo "macOS: brew install python3"
    echo "Ubuntu: sudo apt-get install python3"
    exit 1
fi

echo "[成功] Python3已安装"
echo ""
echo "正在启动HTTP服务器..."
echo "服务器地址：http://localhost:8000"
echo "按 Ctrl+C 可以停止服务器"
echo ""

python3 -m http.server 8000
