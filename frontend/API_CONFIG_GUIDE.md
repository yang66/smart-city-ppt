# API 配置指南

## 📌 快速配置

### 方法一：使用配置文件（推荐）

1. 打开 `frontend/config.json` 文件
2. 填写您的API配置信息
3. 刷新浏览器页面，系统将自动加载配置

### 方法二：界面配置

1. 点击右上角的设置图标 ⚙️
2. 在弹出的配置窗口中填写API信息
3. 点击"保存"按钮
4. 配置会保存在浏览器本地存储中

---

## 🔧 配置文件说明

### 文件位置
```
D:\SmartCityProject\frontend\config.json
```

### 配置格式
```json
{
  "api": {
    "provider": "glm",           // API提供商
    "apiKey": "your-api-key",    // API密钥
    "baseUrl": "",               // 自定义API地址（可选）
    "model": ""                  // 指定模型（可选）
  }
}
```

---

## 🎯 支持的API提供商

### 1. Claude (Anthropic) ✨

**配置示例：**
```json
{
  "api": {
    "provider": "claude",
    "apiKey": "sk-ant-xxxxxx",
    "baseUrl": "https://api.anthropic.com",
    "model": "claude-sonnet-4-20250514"
  }
}
```

**可用模型：**
- `claude-sonnet-4-20250514` - Claude Sonnet 4（推荐）
- `claude-3-5-sonnet-20241022` - Claude 3.5 Sonnet
- `claude-3-opus-20240229` - Claude 3 Opus

**获取API Key：**
- 访问：https://console.anthropic.com/
- 注册/登录账号
- 在 API Keys 页面创建密钥

**特点：**
- 🎯 强大的理解和推理能力
- 📝 优秀的文本生成质量
- 🛡️ 注重安全性和可控性
- 💰 价格较高（$3-15/百万tokens）

---

### 2. 智谱 GLM (推荐) 🇨🇳

**配置示例：**
```json
{
  "api": {
    "provider": "glm",
    "apiKey": "your-glm-api-key",
    "baseUrl": "https://open.bigmodel.cn/api/paas/v4",
    "model": "glm-4-plus"
  }
}
```

**可用模型：**
- `glm-4-plus` - GLM-4 Plus（推荐）
- `glm-4` - GLM-4 标准版
- `glm-4-flash` - GLM-4 Flash（高速）
- `glm-4-air` - GLM-4 Air（轻量）

**获取API Key：**
- 访问：https://open.bigmodel.cn/
- 注册/登录账号
- 在 API Keys 页面创建密钥

**特点：**
- 🇨🇳 中文优化
- 💬 对话能力强
- 💰 性价比高
- 🚀 响应速度快

---

### 3. OpenAI (GPT) 🤖

**配置示例：**
```json
{
  "api": {
    "provider": "openai",
    "apiKey": "sk-xxxxxx",
    "baseUrl": "https://api.openai.com/v1",
    "model": "gpt-4o"
  }
}
```

**可用模型：**
- `gpt-4o` - GPT-4o（推荐）
- `gpt-4o-mini` - GPT-4o Mini（经济）
- `gpt-4-turbo` - GPT-4 Turbo
- `gpt-3.5-turbo` - GPT-3.5 Turbo

**获取API Key：**
- 访问：https://platform.openai.com/
- 注册/登录账号
- 在 API Keys 页面创建密钥

**特点：**
- 🌍 全球领先的AI模型
- 🎨 创意能力强
- 📚 通用性好
- 💵 价格中等

---

### 4. DeepSeek 💰

**配置示例：**
```json
{
  "api": {
    "provider": "deepseek",
    "apiKey": "sk-xxxxxx",
    "baseUrl": "https://api.deepseek.com/v1",
    "model": "deepseek-chat"
  }
}
```

**可用模型：**
- `deepseek-chat` - DeepSeek Chat（推荐）
- `deepseek-coder` - DeepSeek Coder（编程专用）

**获取API Key：**
- 访问：https://platform.deepseek.com/
- 注册/登录账号
- 在 API Keys 页面创建密钥

**特点：**
- 💰 极高性价比（~0.14元/百万tokens）
- 🎯 中文能力强
- ⚡ 响应速度快
- 🔧 适合大规模使用

---

### 5. 自定义API 🔧

**配置示例：**
```json
{
  "api": {
    "provider": "custom",
    "apiKey": "your-api-key",
    "baseUrl": "https://your-api-endpoint.com/v1",
    "model": "your-model-name"
  }
}
```

**适用场景：**
- 使用代理服务
- 部署本地模型
- 使用其他OpenAI兼容的API

**要求：**
- API必须兼容OpenAI格式
- 需要提供完整的baseUrl和model

---

## 🔐 安全建议

### ⚠️ 重要提示

1. **不要将 config.json 提交到版本控制系统**
   ```bash
   # 在 .gitignore 中添加
   frontend/config.json
   ```

2. **保护好您的API密钥**
   - 不要分享给他人
   - 定期更换密钥
   - 监控API使用量

3. **配置文件权限**
   ```bash
   # Windows: 右键 → 属性 → 安全
   # Linux/Mac:
   chmod 600 frontend/config.json
   ```

---

## 💡 使用建议

### 根据场景选择API提供商

| 使用场景 | 推荐提供商 | 理由 |
|---------|----------|------|
| 正式方案生成 | Claude | 质量最高，专业性强 |
| 日常使用/测试 | GLM | 中文好，性价比高 |
| 大规模生成 | DeepSeek | 成本最低 |
| 快速原型 | OpenAI | 通用性强 |
| 本地部署 | 自定义 | 灵活可控 |

### 成本对比（估算）

| 提供商 | 输入成本 | 输出成本 | 月费用（100万tokens） |
|--------|---------|---------|---------------------|
| Claude | $3/百万 | $15/百万 | ~¥120 |
| GLM | ¥0.5/百万 | ¥0.5/百万 | ~¥5 |
| OpenAI | $5/百万 | $15/百万 | ~¥120 |
| DeepSeek | ¥0.001/百万 | ¥0.002/百万 | ~¥0.2 |

---

## 🛠️ 故障排除

### 问题1：配置文件不生效

**解决方案：**
1. 检查 `config.json` 文件格式是否正确（使用JSON验证工具）
2. 确认文件在 `frontend/` 目录下
3. 清除浏览器缓存后重试
4. 检查浏览器控制台是否有错误信息

### 问题2：API调用失败

**常见原因：**
- API Key错误或过期
- 网络连接问题
- API额度不足
- Base URL配置错误

**解决步骤：**
1. 点击"测试连接"按钮验证配置
2. 检查API提供商的网站确认账户状态
3. 尝试切换网络环境
4. 查看浏览器控制台（F12）的详细错误信息

### 问题3：配置每次都需要重新输入

**可能原因：**
- 浏览器禁用了localStorage
- 使用了隐私/无痕模式
- 浏览器清理了本地数据

**解决方案：**
1. 使用配置文件方式（config.json）
2. 正常模式使用浏览器
3. 不要清除浏览器缓存

---

## 📞 技术支持

如遇到问题，请检查：
1. 浏览器控制台（F12 → Console）的错误信息
2. 网络请求（F12 → Network）的API调用详情
3. 配置文件格式是否正确

---

## 🔄 更新日志

- **2025-01**: 初始版本，支持5种API提供商
- 配置文件自动加载功能
- 多模型选择支持

---

**祝使用愉快！** 🎉
