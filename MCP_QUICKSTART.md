# 🎨 PowerPoint MCP 集成 - 快速入门

## ✅ 当前状态

PowerPoint MCP 已成功集成！系统现在支持两种模式：

### 1. **测试模式**（当前可用）
- ✅ 无需安装 MCP Server
- ✅ 可以测试前端集成
- ✅ 返回模拟的 PPT 文件信息
- ⚠️ 不会生成真正的 PPT 文件

### 2. **完整模式**（安装后可用）
- ✅ 使用真实的 PowerPoint MCP Server
- ✅ 25个专业模板
- ✅ 4种专业配色方案
- ✅ 智能文本优化
- ✅ 生成高质量 PPT 文件

---

## 🚀 立即开始使用（测试模式）

### 步骤 1：启动后端和前端

双击运行 `start-all.bat`（**注意**：如果 MCP Server 正在安装，会显示错误，可以忽略）

或者只启动必要的服务：

```bash
# 终端1：启动后端
cd backend
npm start

# 终端2：启动前端
cd frontend
python -m http.server 8080
```

### 步骤 2：访问系统

打开浏览器：http://localhost:8080

### 步骤 3：生成 PPT

1. 填写项目基本信息
2. 点击"下一步"完成各个阶段
3. 进入"PPT生成"阶段
4. 点击 **"🎨 MCP专业PPT"** 按钮
5. 看到成功提示（测试模式）

---

## 📦 完整模式安装（可选）

如果要使用完整的 MCP Server 功能：

### 方法 1：自动安装（推荐）

```bash
pip install office-powerpoint-mcp-server
```

### 方法 2：使用 UVX

```bash
pip install uvx
uvx --from office-powerpoint-mcp-server ppt_mcp_server --transport http --port 8001
```

### 启动 MCP Server

```bash
# 使用 pip 安装后
python -m ppt_mcp_server --transport http --port 8001

# 或使用 UVX
uvx --from office-powerpoint-mcp-server ppt_mcp_server --transport http --port 8001
```

---

## 🎯 API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/ppt-mcp/generate-ppt` | POST | 生成 PPT |
| `/api/ppt-mcp/status` | GET | 检查 MCP Server 状态 |
| `/api/ppt-mcp/download/:filename` | GET | 下载生成的 PPT |
| `/api/ppt-mcp/templates` | GET | 获取可用模板列表 |

---

## 🧪 测试 API

使用 curl 测试：

```bash
curl -X POST http://localhost:4000/api/ppt-mcp/generate-ppt \
  -H "Content-Type: application/json" \
  -d '{"name":"我的项目","scenarioType":"智慧城市"}'
```

预期响应（测试模式）：

```json
{
  "success": true,
  "fileName": "我的项目_测试版_20260204_152521.pptx",
  "downloadUrl": "/api/ppt-mcp/download/...",
  "testMode": true,
  "metadata": {
    "tool": "MCP测试模式",
    "mcpServerOnline": false
  }
}
```

---

## 💡 工作原理

```
用户点击 "🎨 MCP专业PPT"
    ↓
前端发送 POST 请求到 /api/ppt-mcp/generate-ppt
    ↓
后端检查 MCP Server 状态
    ├─ 在线 → 使用完整模式（ppt_mcp_integration.py）
    └─ 离线 → 使用测试模式（ppt_mcp_integration_test.py）
    ↓
返回成功响应和文件下载链接
    ↓
前端自动下载文件
```

---

## 📊 系统架构

```
┌─────────────┐
│  前端 Vue   │ 点击按钮
│   :8080     │
└──────┬──────┘
       │ HTTP POST
       ▼
┌─────────────────────┐
│   后端 Node.js      │ 检查状态
│     :4000           │
└──────┬──────────────┘
       │
       ├─ MCP Server 在线 ──→ ppt_mcp_integration.py ──→ PowerPoint MCP Server :8001
       │                                                            ↓
       │                                                      生成专业PPT
       │                                                            ↓
       └─ MCP Server 离线 ──→ ppt_mcp_integration_test.py ──→ 返回模拟数据
                                                                 ↓
                                                            测试模式响应
```

---

## 🐛 常见问题

### Q1: 点击按钮后没有反应
**A**: 检查后端是否在运行（端口 4000），刷新页面重试

### Q2: 提示 "MCP PPT生成失败"
**A**:
1. 检查浏览器控制台错误信息
2. 确认后端服务已启动
3. 查看后端日志

### Q3: 生成的文件名有乱码
**A**: 这是 Windows 系统中文编码问题，不影响功能，文件可以正常使用

### Q4: 如何切换到完整模式？
**A**:
1. 安装：`pip install office-powerpoint-mcp-server`
2. 启动：`python -m ppt_mcp_server --transport http --port 8001`
3. 系统会自动检测并切换到完整模式

---

## 📚 相关文档

- **完整使用指南**: `docs/MCP_INTEGRATION_GUIDE.md`
- **MCP Server GitHub**: https://github.com/GongRzhe/Office-PowerPoint-MCP-Server
- **项目目录**: `D:\SmartCityPPT`

---

## 🎉 下一步

1. ✅ 测试测试模式功能
2. 📦 安装 PowerPoint MCP Server
3. 🚀 使用完整模式生成专业 PPT
4. 🎨 自定义模板和配色方案

---

**提示**：测试模式下，虽然不会生成真正的 PPT 文件，但所有功能流程都是正常的，可以用来验证系统集成！
