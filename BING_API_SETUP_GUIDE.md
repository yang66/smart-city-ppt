# Bing Search API 配置指南

## 📋 快速概览

- **服务名称**：Bing Web Search API v7
- **免费额度**：每月 1,000 次查询
- **申请难度**：⭐⭐⭐ (中等)
- **申请时间**：约 10-15 分钟
- **需要材料**：微软账号、信用卡（仅用于验证，免费额度内不扣费）

---

## 🔍 步骤 1: 创建 Azure 账号

### 1.1 访问 Azure Portal
打开浏览器访问：https://portal.azure.com/

### 1.2 登录或注册微软账号
- 如果已有微软账号（@outlook.com, @hotmail.com 等），直接登录
- 如果没有，点击"创建账户"免费注册

### 1.3 开始免费试用
登录后会看到"开始免费使用"的选项：
- 点击"开始免费"
- 需要提供个人信息（姓名、地址、电话）
- **需要绑定信用卡**（用于验证身份，免费额度内不会扣费）
- 中国地区可能需要手机号验证

---

## 🎯 步骤 2: 创建 Bing Search 资源

### 2.1 访问 Azure Marketplace
在 Azure Portal 中：
1. 点击左上角"+ 创建资源"
2. 搜索框输入：`Bing Search v7`
3. 选择 **"Bing Search v7"** (由 Microsoft 发布)

### 2.2 配置资源
填写以下信息：

| 字段 | 值 |
|------|-----|
| **订阅** | 选择"免费试用"（Free Trial）|
| **资源组** | 点击"新建"，输入：`smart-city-rg` |
| **资源组区域** | 选择 `East Asia`（香港）或 `Southeast Asia`（新加坡）|
| **名称** | 输入唯一名称，如：`smart-city-bing-search` |
| **定价层** | 选择 **"F1 (Free)"** - 免费 |

### 2.3 审查并创建
1. 点击"审查 + 创建"
2. 等待验证通过（约30秒）
3. 点击"创建"

### 2.4 等待部署完成
- 部署通常需要 1-2 分钟
- 完成后会显示"部署完成"

---

## 🔑 步骤 3: 获取 API Key

### 3.1 访问创建的资源
1. 在 Azure Portal 中，点击左侧菜单"资源组"
2. 选择刚才创建的 `smart-city-rg`
3. 点击创建的 `smart-city-bing-search` 资源

### 3.2 复制 API Key
在资源页面中：
1. 左侧菜单点击"密钥和终结点"
2. 你会看到两个密钥：**密钥 1** 和 **密钥 2**
3. 复制其中一个密钥（格式类似：`xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`）

**重要**：
- 密钥是 32 字符的字符串
- 两个密钥都可以使用，建议使用密钥 1
- 请妥善保管，不要泄露

---

## ⚙️ 步骤 4: 配置系统

### 4.1 打开前端应用
访问：`http://localhost:8080`

### 4.2 打开 API 配置
1. 点击页面上的"API配置"按钮
2. 找到"网络搜索服务配置"部分

### 4.3 填写配置信息

| 配置项 | 值 |
|--------|-----|
| **搜索服务提供商** | 选择 `Bing Web Search API` |
| **搜索API Key** | 粘贴刚才复制的 API Key |
| **自定义API端点** | 留空（系统会使用默认端点）|

### 4.4 测试连接
1. 点击"测试搜索"按钮
2. 应该看到测试成功的提示
3. 点击"保存"

---

## 🧪 步骤 5: 验证功能

### 测试方法1：使用测试页面
访问：`http://localhost:8080/test-search.html`

### 测试方法2：使用 curl
```bash
curl -X GET "https://api.bing.microsoft.com/v7.0/search?q=smart%20city&count=3" \
  -H "Ocp-Apim-Subscription-Key: YOUR_API_KEY_HERE"
```

### 预期结果
应该返回真实的搜索结果，包含：
- 网页标题
- 网页URL
- 网页摘要
- 发布日期

---

## 📊 配额管理

### 免费额度 (F1)
- **查询次数**：1,000 次/月
- **每秒查询**：最多 3 次/秒
- **计费**：免费

### 查看使用情况
1. 进入 Azure Portal
2. 打开 Bing Search 资源
3. 点击"指标"
4. 查看调用次数

### 超出限额后
- 会收到 429 (Too Many Requests) 错误
- 升级到 S1 (Standard) 层可获得更多额度
- 或等待下个月重置

---

## 🔧 故障排除

### 问题1：API Key 无效
**错误**：`401 Unauthorized`

**解决方案**：
- 检查 API Key 是否正确复制（前后无空格）
- 确认使用的是密钥 1 或密钥 2
- 重新复制并粘贴

### 问题2：超出配额
**错误**：`429 Too Many Requests`

**解决方案**：
- 检查当前月份的使用量
- 等待下个月配额重置
- 或升级付费套餐

### 问题3：区域不可用
**错误**：创建资源时显示区域不可用

**解决方案**：
- 尝试选择其他区域：
  - East Asia（香港）
  - Southeast Asia（新加坡）
  - Japan East（日本东部）

---

## 💡 最佳实践

### 1. 使用环境变量
不要在代码中硬编码 API Key，使用环境变量：
```javascript
const apiKey = process.env.BING_API_KEY;
```

### 2. 错误处理
实现重试机制和错误处理：
```javascript
if (response.status === 429) {
    // 配额用完，使用备用搜索
}
```

### 3. 缓存结果
实现缓存机制减少 API 调用：
```javascript
const cacheKey = `search:${query}`;
const cached = cache.get(cacheKey);
if (cached) return cached;
```

---

## 📞 获取帮助

### 官方文档
- Bing Search API 文档：https://docs.microsoft.com/en-us/rest/api/cognitiveservices-bingsearch/bing-web-api-v7-reference
- Azure 定价：https://azure.microsoft.com/en-us/pricing/details/cognitive-services/search-api/

### 常见问题
- **需要信用卡吗？** 是的，但免费额度内不扣费
- **可以取消吗？** 可以，随时在 Azure Portal 删除资源
- **会自动续费吗？** 不会，免费额度用完后会停止服务
- **中国地区可用吗？** 可以，选择亚洲区域（香港/新加坡）

---

## ✅ 配置清单

完成以下步骤确认配置成功：

- [ ] 创建了 Azure 账号
- [ ] 创建了 Bing Search v7 资源
- [ ] 复制了 API Key
- [ ] 在前端配置中填入了 API Key
- [ ] 点击"测试搜索"成功
- [ ] 保存了配置
- [ ] 实际搜索功能正常工作

---

## 🎉 完成！

配置完成后，您的系统将使用 Bing 搜索引擎：
- ✅ 每月 1,000 次免费查询
- ✅ 高质量搜索结果
- ✅ 稳定可靠的服务

祝使用愉快！🚀
