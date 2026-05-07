# 百度搜索API代理服务器使用指南

## 📖 概述

这个代理服务器用于解决前端直接调用百度API时遇到的CORS（跨域）问题。通过代理服务器，前端可以安全地调用百度搜索API。

**支持两种实现方式**：
1. **Node.js 版本**（推荐，性能更好）
2. **Python 版本**（更容易部署）

---

## 🚀 快速开始

### 方式一：Node.js 版本

#### 1. 安装依赖

```bash
cd proxy-server
npm install
```

#### 2. 配置环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入您的百度API密钥：

```env
BAIDU_API_KEY=your_actual_api_key
BAIDU_SECRET_KEY=your_actual_secret_key
```

#### 3. 启动服务器

```bash
npm start
```

服务器将在 `http://localhost:3000` 启动。

---

### 方式二：Python 版本

#### 1. 安装依赖

```bash
cd proxy-server
pip install -r requirements.txt
```

#### 2. 配置环境变量

创建 `.env` 文件：

```bash
BAIDU_API_KEY=your_actual_api_key
BAIDU_SECRET_KEY=your_actual_secret_key
PORT=3000
```

#### 3. 启动服务器

```bash
python baidu_proxy_server.py
```

---

## 🔑 获取百度API密钥

### 方法一：百度千帆大模型平台（推荐）

1. **注册账号**：
   - 访问 https://cloud.baidu.com/
   - 注册并登录

2. **创建应用**：
   - 进入"千帆大模型平台"
   - 创建应用，获取 API Key 和 Secret Key

3. **配置到 .env**：
   ```env
   BAIDU_API_KEY=你的API_Key
   BAIDU_SECRET_KEY=你的Secret_Key
   BAIDU_API_ENDPOINT=https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/plugin/search
   ```

### 方法二：百度智能云搜索

1. **开通服务**：
   - 访问 https://cloud.baidu.com/product/search.html
   - 开通搜索服务

2. **获取密钥**：
   - 在管理控制台获取 API Key

3. **配置到 .env**：
   ```env
   BAIDU_API_KEY=你的API_Key
   BAIDU_API_ENDPOINT=https://你的百度端点
   ```

---

## 🔧 配置前端

### 1. 打开系统设置

点击页面右上角的⚙️设置图标。

### 2. 配置搜索服务

- **搜索服务提供商**：选择"自定义搜索API"
- **搜索API Key**：可以填任意值（代理服务器会处理）
- **自定义API端点**：填入 `http://localhost:3000/api/search`

### 3. 保存配置

点击"保存"按钮。

---

## 📡 API接口

### 健康检查

```
GET http://localhost:3000/health
```

**响应示例**：
```json
{
  "status": "ok",
  "service": "Baidu Search Proxy Server",
  "timestamp": "2025-01-28T10:30:00.000Z",
  "cache_enabled": true,
  "cache_size": 5
}
```

---

### 搜索接口（GET）

```
GET http://localhost:3000/api/search?q=智慧园区&count=5
```

**参数**：
- `q`（必需）：搜索关键词
- `count`（可选）：返回结果数量，默认5
- `refresh`（可选）：是否刷新缓存，默认false

**响应示例**：
```json
{
  "success": true,
  "cached": false,
  "results": [
    {
      "title": "智慧园区解决方案",
      "url": "https://example.com/smart-park",
      "snippet": "智慧园区是通过物联网、大数据等技术...",
      "datePublished": "2025-01-15",
      "provider": "Baidu"
    }
  ],
  "count": 1,
  "query": "智慧园区"
}
```

---

### 搜索接口（POST）

```
POST http://localhost:3000/api/search
Content-Type: application/json

{
  "query": "智慧园区",
  "count": 5
}
```

---

### 清除缓存

```
POST http://localhost:3000/api/cache/clear
```

---

### 缓存统计

```
GET http://localhost:3000/api/cache/stats
```

---

## 🛠️ 高级配置

### 修改端口

**Node.js**：
```bash
PORT=8080 npm start
```

**Python**：
```bash
PORT=8080 python baidu_proxy_server.py
```

### 禁用缓存

在 `.env` 中设置：
```env
ENABLE_CACHE=false
```

### 更改缓存时间

**Node.js**：修改 `baidu-proxy-server.js` 中的 `CACHE_TTL`
**Python**：修改 `baidu_proxy_server.py` 中的 `CACHE_TTL`

---

## 🐛 故障排除

### 问题1：服务器启动失败

**错误**：`Error: listen EADDRINUSE: address already in use`

**解决**：
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <进程ID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

---

### 问题2：百度API调用失败

**错误**：`百度API错误 (403): Forbidden`

**解决**：
1. 检查API Key是否正确
2. 确认API Key未过期
3. 检查账户余额是否充足
4. 查看百度控制台的调用配额

---

### 问题3：前端无法连接代理服务器

**错误**：`Network Error` 或 `CORS Error`

**解决**：
1. 确认代理服务器正在运行
2. 检查端口号是否正确
3. 确认前端配置的端点地址正确
4. 检查防火墙设置

---

### 问题4：搜索结果为空

**可能原因**：
1. 百度API返回格式与预期不符
2. 搜索关键词过于特殊
3. API配额已用完

**解决**：
1. 查看服务器日志（`baidu_proxy.log`）
2. 尝试更换搜索关键词
3. 检查百度控制台的API调用情况

---

## 📊 性能优化

### 1. 启用缓存

默认已启用，缓存1小时。可以减少API调用次数和响应时间。

### 2. 使用负载均衡

如果请求量大，可以部署多个代理服务器实例，使用Nginx做负载均衡。

### 3. 异步处理

对于批量搜索，可以使用异步处理，避免阻塞。

---

## 🔒 安全建议

1. **不要将 `.env` 文件提交到Git**
   - 已在 `.gitignore` 中排除

2. **使用环境变量**
   - 生产环境使用环境变量，不要硬编码

3. **限制访问**
   - 在生产环境中，建议添加认证机制
   - 限制只允许特定域名访问

4. **日志管理**
   - 定期清理日志文件
   - 避免记录敏感信息

---

## 📝 开发与测试

### 测试API

```bash
# 健康检查
curl http://localhost:3000/health

# 搜索测试
curl "http://localhost:3000/api/search?q=测试&count=3"

# 清除缓存
curl -X POST http://localhost:3000/api/cache/clear
```

### 查看日志

```bash
# Node.js
tail -f baidu_proxy.log

# Python
tail -f baidu_proxy.log
```

---

## 🌐 生产部署

### 使用PM2（Node.js）

```bash
npm install -g pm2
pm2 start baidu-proxy-server.js --name baidu-proxy
pm2 save
pm2 startup
```

### 使用Gunicorn（Python）

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:3000 baidu_proxy_server:app
```

### 使用Docker

```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📞 技术支持

如遇问题：
1. 查看日志文件 `baidu_proxy.log`
2. 检查百度控制台的API调用情况
3. 参考百度官方文档

---

## 📄 许可证

MIT License

---

**最后更新**：2025-01-28
