# 百度搜索代理服务器 - 快速启动指南

## 🚀 30秒快速启动

### Windows用户

1. **双击运行**：`start.bat`
2. **选择环境**：脚本会自动检测Node.js或Python
3. **完成**：服务器将在 http://localhost:3000 启动

### Linux/Mac用户

```bash
# 给脚本添加执行权限
chmod +x start.sh

# 运行启动脚本
./start.sh
```

---

## 📋 目录结构

```
proxy-server/
├── baidu-proxy-server.js     # Node.js版本代理服务器
├── baidu_proxy_server.py     # Python版本代理服务器
├── package.json              # Node.js依赖配置
├── requirements.txt          # Python依赖配置
├── .env.example              # 环境变量示例
├── .env                      # 环境变量配置（需创建）
├── test-proxy.js            # Node.js测试脚本
├── test_proxy.py            # Python测试脚本
├── start.bat                # Windows快速启动脚本
├── start.sh                 # Linux/Mac快速启动脚本
├── README.md                # 详细使用文档
└── QUICK_START.md           # 本文件
```

---

## ⚙️ 配置百度API

### 步骤1：获取API Key

访问百度千帆大模型平台：https://cloud.baidu.com/

1. 注册/登录账号
2. 进入"千帆大模型平台"
3. 创建应用，获取 API Key 和 Secret Key

### 步骤2：配置环境变量

**方式A：使用.env文件（推荐）**

```bash
# 复制示例文件
cp .env.example .env

# 编辑.env文件
# Windows: notepad .env
# Linux/Mac: nano .env
```

在`.env`中填入：
```env
BAIDU_API_KEY=你的API_Key
BAIDU_SECRET_KEY=你的Secret_Key
```

**方式B：使用环境变量**

```bash
# Windows (CMD)
set BAIDU_API_KEY=你的API_Key
set BAIDU_SECRET_KEY=你的Secret_Key

# Windows (PowerShell)
$env:BAIDU_API_KEY="你的API_Key"
$env:BAIDU_SECRET_KEY="你的Secret_Key"

# Linux/Mac
export BAIDU_API_KEY="你的API_Key"
export BAIDU_SECRET_KEY="你的Secret_Key"
```

---

## ✅ 测试代理服务器

### 使用测试脚本

**Node.js**：
```bash
npm install
node test-proxy.js
```

**Python**：
```bash
pip install -r requirements.txt
python test_proxy.py
```

### 手动测试

```bash
# 健康检查
curl http://localhost:3000/health

# 搜索测试
curl "http://localhost:3000/api/search?q=测试&count=3"
```

---

## 🔧 配置前端使用

### 1. 打开系统设置
在智慧城市系统中，点击右上角⚙️设置图标

### 2. 配置搜索服务
- **搜索服务提供商**：选择"自定义搜索API"
- **搜索API Key**：填入任意值（代理服务器会处理真实API Key）
- **自定义API端点**：`http://localhost:3000/api/search`

### 3. 保存配置
点击"保存"按钮

### 4. 测试搜索
进入"需求分析"阶段，系统会自动调用代理服务器进行搜索

---

## 📝 验证工作正常

1. **检查服务器日志**
   - Node.js: 查看控制台输出
   - Python: 查看 `baidu_proxy.log` 文件

2. **测试搜索功能**
   - 在需求分析阶段执行搜索
   - 查看是否有搜索结果返回

3. **查看缓存状态**
   ```bash
   curl http://localhost:3000/api/cache/stats
   ```

---

## 🐛 常见问题

### Q1: 端口被占用

**错误**：`Error: listen EADDRINUSE: address already in use :::3000`

**解决**：
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <进程ID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

或者修改端口：
```bash
# Windows
set PORT=8080 && npm start

# Linux/Mac
PORT=8080 npm start
```

### Q2: 找不到百度API Key

**错误**：`BAIDU_API_KEY not configured`

**解决**：
1. 确认已创建`.env`文件
2. 检查`.env`文件中的配置是否正确
3. 确认API Key和Secret Key都已填写

### Q3: 百度API调用失败

**错误**：`百度API错误 (403): Forbidden`

**解决**：
1. 检查API Key是否正确
2. 确认API Key未过期
3. 检查百度控制台的调用配额
4. 查看账户余额是否充足

### Q4: 前端无法连接代理

**错误**：`Network Error` 或 `CORS Error`

**解决**：
1. 确认代理服务器正在运行
2. 检查端口号（默认3000）
3. 确认前端配置的端点地址为 `http://localhost:3000/api/search`

### Q5: 搜索结果为空

**可能原因**：
- 百度API返回格式变化
- 搜索关键词过于特殊
- API配额已用完

**解决**：
1. 查看服务器日志
2. 尝试更换搜索关键词
3. 检查百度控制台的API调用情况

---

## 🎯 下一步

1. **获取百度API Key**：https://cloud.baidu.com/
2. **启动代理服务器**：运行 `start.bat` 或 `start.sh`
3. **配置前端**：在系统设置中配置搜索服务
4. **测试功能**：运行需求分析，查看搜索结果

---

## 📞 获取帮助

- **详细文档**：查看 `README.md`
- **百度API文档**：https://cloud.baidu.com/doc/
- **测试脚本**：运行 `test-proxy.js` 或 `test_proxy.py`

---

**最后更新**：2025-01-28
**版本**：1.0.0
