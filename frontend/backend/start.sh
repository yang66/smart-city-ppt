#!/bin/bash

echo "================================"
echo "智慧城市系统 - 后端服务启动"
echo "================================"
echo ""

cd "$(dirname "$0")"

# 检查node_modules是否存在
if [ ! -d "node_modules" ]; then
    echo "[1/2] 安装依赖..."
    npm install
else
    echo "[1/2] 依赖已安装 ✓"
fi

echo ""
echo "[2/2] 启动服务器..."
echo ""
echo "服务器地址: http://localhost:4000"
echo "健康检查: http://localhost:4000/health"
echo ""
echo "按 Ctrl+C 停止服务器"
echo ""

npm start
