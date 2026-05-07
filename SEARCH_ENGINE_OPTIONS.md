# 可用的搜索引擎选项

## 1. Bing Web Search API (推荐)

### 优点
- ✅ 每月免费 1,000 次查询
- ✅ 搜索质量高，结果准确
- ✅ 无CORS限制
- ✅ 支持多种搜索类型（网页、图片、视频等）
- ✅ API文档完善

### 缺点
- ⚠️ 需要申请Azure账号
- ⚠️ 需要绑定信用卡（免费额度内不扣费）

### 申请步骤
1. 访问 https://portal.azure.com/
2. 创建Azure账号（需要微软账号）
3. 创建"Bing Search v7"资源
4. 获取API Key
5. 免费额度：每月1,000次查询

### 配置信息
- 端点：`https://api.bing.microsoft.com/v7.0/search`
- 需要的参数：API Key
- 无需其他配置

---

## 2. Google Custom Search API

### 优点
- ✅ 每天 100 次免费查询
- ✅ 搜索结果质量优秀
- ✅ 可以自定义搜索范围

### 缺点
- ⚠️ 需要创建自定义搜索引擎（CX）
- ⚠️ 免费额度较少（每天100次）
- ⚠️ 需要Google账号

### 申请步骤
1. 访问 https://programmablesearchengine.google.com/
2. 创建自定义搜索引擎（获取CX）
3. 访问 https://console.cloud.google.com/
4. 创建项目并启用"Custom Search API"
5. 创建API Key
6. 免费：每天100次查询

### 配置信息
- 端点：`https://www.googleapis.com/customsearch/v1`
- 需要的参数：API Key + 搜索引擎ID (CX)

---

## 3. DuckDuckGo Instant Answer API (免费)

### 优点
- ✅ 完全免费，无需API Key
- ✅ 注重隐私
- ✅ 简单易用

### 缺点
- ⚠️ 只返回即时答案，不是完整搜索结果
- ⚠️ 结果数量有限
- ⚠️ 不适合深度搜索

### 配置信息
- 端点：`https://api.duckduckgo.com/`
- 无需API Key

---

## 4. SerpAPI (第三方聚合)

### 优点
- ✅ 支持多个搜索引擎（Google、Bing、Yahoo等）
- ✅ 每月 100 次免费查询
- ✅ 结果格式统一

### 缺点
- ⚠️ 第三方服务
- ⚠️ 免费额度较少

### 申请步骤
1. 访问 https://serpapi.com/
2. 注册账号
3. 获取API Key
4. 免费：每月100次查询

---

## 推荐方案对比

| 搜索引擎 | 免费额度 | 质量 | 难度 | 推荐度 |
|---------|---------|------|------|--------|
| **Bing Search** | 1,000次/月 | ⭐⭐⭐⭐⭐ | 中等 | ⭐⭐⭐⭐⭐ |
| **Google Custom Search** | 100次/天 | ⭐⭐⭐⭐⭐ | 中等 | ⭐⭐⭐⭐ |
| **DuckDuckGo** | 无限 | ⭐⭐⭐ | 简单 | ⭐⭐⭐ |
| **SerpAPI** | 100次/月 | ⭐⭐⭐⭐ | 简单 | ⭐⭐⭐ |

---

## 快速建议

### 如果您有信用卡：
**推荐 Bing Search API** - 免费额度多，质量好

### 如果不想绑定信用卡：
**推荐 Google Custom Search** - 每天100次，质量好

### 如果只是临时测试：
**使用当前的模拟数据** - 等待明天百度配额重置

---

## 我的建议

基于您的使用场景（智慧城市方案设计），我推荐：

### 方案A: Bing Search API（最佳）
- 每月1,000次免费查询
- 搜索结果质量高
- 适合长期使用

### 方案B: 保持当前配置 + 等待配额重置
- 继续使用百度API
- 约50分钟后配额重置
- 零成本

### 方案C: 混合使用
- 配置Bing作为主要搜索引擎
- 配置百度作为备用
- 系统自动切换

---

您想要配置哪个搜索引擎？
