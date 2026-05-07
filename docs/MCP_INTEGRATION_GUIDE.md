# PowerPoint MCP Server 集成使用指南

## 📋 概述

已成功将 **PowerPoint MCP Server** 集成到智慧城市方案生成系统中。现在您可以使用25+专业模板和4种配色方案生成高质量的PPT演示文稿。

## 🎯 功能特点

### MCP Server 优势

| 特性 | 说明 |
|------|------|
| **25个专业模板** | 标题页、内容页、图表页、时间轴等 |
| **4种配色方案** | 现代蓝、企业灰、优雅绿、暖红 |
| **智能文本优化** | 自动调整字体大小和行距 |
| **专业视觉效果** | 渐变背景、阴影、发光等 |
| **一键生成** | 根据项目信息自动生成8页PPT |

### 对比原系统

| 功能 | 原PPTXGenJS | PowerPoint MCP |
|------|-------------|----------------|
| 模板数量 | 需手动设计 | 25个内置模板 |
| 文本优化 | ❌ | ✅ 自动优化 |
| 配色方案 | ❌ | ✅ 4种专业配色 |
| 渐变背景 | 复杂实现 | ✅ 一键应用 |
| 生成速度 | 快 | 稍慢但质量更高 |

## 🚀 快速开始

### 步骤1：启动所有服务

运行 **start-all.bat** 一键启动所有服务：

```bash
start-all.bat
```

这将启动：
- ✅ PowerPoint MCP Server (端口 8001)
- ✅ 后端服务 (端口 4000)
- ✅ 搜索代理 (端口 3000)
- ✅ 前端服务 (端口 8080)

### 步骤2：访问系统

打开浏览器访问：`http://localhost:8080`

### 步骤3：生成PPT

1. 完成项目信息填写
2. 进入"PPT生成"阶段
3. 点击 **"🎨 MCP专业PPT"** 按钮
4. 等待生成完成（约10-30秒）
5. 自动下载生成的PPT文件

## 📁 文件结构

```
SmartCityPPT/
├── start-all.bat                    # 完整启动脚本
├── start-mcp-server.bat             # MCP Server启动脚本
├── backend/
│   ├── agents/
│   │   └── ppt_mcp_integration.py   # MCP集成Agent
│   ├── routes/
│   │   └── ppt-mcp.js               # MCP代理路由
│   └── server.js                    # 后端服务器
├── frontend/
│   └── js/
│       └── app.js                   # 前端（含MCP按钮）
└── output/
    └── ppt-mcp/                     # MCP生成的PPT输出目录
```

## 🔧 手动启动 MCP Server

如果需要单独启动 MCP Server：

### 方式1：使用 UVX（推荐）

```bash
uvx --from office-powerpoint-mcp-server ppt_mcp_server --transport http --port 8001
```

### 方式2：使用 pip

```bash
pip install office-powerpoint-mcp-server
python -m ppt_mcp_server --transport http --port 8001
```

### 方式3：从源码运行

```bash
git clone https://github.com/GongRzhe/Office-PowerPoint-MCP-Server.git
cd Office-PowerPoint-MCP-Server
pip install -r requirements.txt
python ppt_mcp_server.py --transport http --port 8001
```

## 💡 使用技巧

### 1. 选择合适的配色方案

系统默认使用"现代蓝"配色，适合商务场景。如需更改：

编辑 `backend/agents/ppt_mcp_integration.py` 第57行：

```python
"color_scheme": "modern_blue"  # 可选：modern_blue, corporate_gray, elegant_green, warm_red
```

### 2. 自定义幻灯片内容

编辑 `backend/agents/ppt_mcp_integration.py` 的 `create_default_slides()` 函数（第192行）来自定义默认幻灯片内容。

### 3. 使用AI生成的内容

如果已有AI生成的PPT内容，系统会自动解析并使用。格式如下：

```markdown
### 第1页：项目标题
- 项目名称：智慧城市解决方案
- 汇报单位：智慧科技有限公司

### 第2页：项目背景
- 要点1
- 要点2
```

## 🐛 故障排除

### 问题1：MCP Server 启动失败

**症状**：运行 start-mcp-server.bat 后报错

**解决方案**：
1. 确保已安装 Python 3.6+
2. 运行 `pip install office-powerpoint-mcp-server`
3. 检查端口8001是否被占用

### 问题2：生成PPT时连接失败

**症状**：点击"MCP专业PPT"按钮后提示连接失败

**解决方案**：
1. 检查 MCP Server 是否正在运行
2. 访问 http://localhost:8001 测试连接
3. 查看后端控制台日志

### 问题3：生成的PPT内容为空

**症状**：PPT下载成功但打开后没有内容

**解决方案**：
1. 检查项目信息是否填写完整
2. 查看后端日志中的错误信息
3. 确保 MCP Server 版本为 v2.0+

## 📊 技术架构

```
┌─────────────────┐
│  前端 (Vue.js)  │
│  :8080          │
└────────┬────────┘
         │ HTTP Request
         ▼
┌─────────────────┐
│  后端 (Node.js) │
│  :4000          │
└────────┬────────┘
         │ Spawn Process
         ▼
┌─────────────────────────┐
│  MCP Integration Agent  │
│  (Python)               │
└────────┬────────────────┘
         │ HTTP API
         ▼
┌─────────────────────────┐
│  PowerPoint MCP Server  │
│  :8001                  │
│  - 25个专业模板         │
│  - 4种配色方案          │
│  - 智能文本优化         │
└─────────────────────────┘
```

## 📚 参考资料

- **PowerPoint MCP Server GitHub**: https://github.com/GongRzhe/Office-PowerPoint-MCP-Server
- **MCP 官方文档**: https://modelcontextprotocol.io/
- **python-pptx 文档**: https://python-pptx.readthedocs.io/

## 🎉 更新日志

### v1.0.0 (2025-01-29)

- ✅ 集成 PowerPoint MCP Server v2.0
- ✅ 添加 25个专业幻灯片模板
- ✅ 支持 4种专业配色方案
- ✅ 实现智能文本优化
- ✅ 创建一键启动脚本
- ✅ 添加前端 MCP PPT 生成按钮

---

**提示**：首次使用时，MCP Server 会自动下载所需依赖，可能需要几分钟时间。请耐心等待！
