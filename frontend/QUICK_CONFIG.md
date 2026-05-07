# 🚀 快速配置指南

## 第一次使用？3步完成配置

### 步骤 1️⃣：打开配置文件

找到并打开文件：
```
D:\SmartCityProject\frontend\config.json
```

### 步骤 2️⃣：填写API密钥

编辑配置文件，填写您的API信息：

```json
{
  "api": {
    "provider": "glm",                    // 选择API提供商
    "apiKey": "your-api-key-here",        // ⬅️ 在这里填写您的API密钥
    "baseUrl": "",                         // 可选：自定义API地址
    "model": ""                            // 可选：指定模型
  }
}
```

### 步骤 3️⃣：保存并刷新

1. 保存 `config.json` 文件
2. 刷新浏览器页面
3. 开始使用！✨

---

## 🎯 快速选择：用哪个API？

### 🇨🇳 推荐国内用户：智谱GLM
```json
{
  "api": {
    "provider": "glm",
    "apiKey": "你的GLM密钥",
    "model": "glm-4-plus"
  }
}
```
**获取密钥**：https://open.bigmodel.cn/
**特点**：中文优化、价格实惠、响应快速

---

### 💰 超低预算：DeepSeek
```json
{
  "api": {
    "provider": "deepseek",
    "apiKey": "你的DeepSeek密钥",
    "model": "deepseek-chat"
  }
}
```
**获取密钥**：https://platform.deepseek.com/
**特点**：价格极低（0.14元/百万tokens）

---

### 🎯 最高质量：Claude
```json
{
  "api": {
    "provider": "claude",
    "apiKey": "你的Claude密钥",
    "model": "claude-sonnet-4-20250514"
  }
}
```
**获取密钥**：https://console.anthropic.com/
**特点**：质量最高、专业性强

---

### 🤖 通用选择：OpenAI
```json
{
  "api": {
    "provider": "openai",
    "apiKey": "你的OpenAI密钥",
    "model": "gpt-4o"
  }
}
```
**获取密钥**：https://platform.openai.com/
**特点**：全球领先、创意能力强

---

## 📝 完整配置示例

### 使用GLM（完整示例）
```json
{
  "api": {
    "provider": "glm",
    "apiKey": "3a4b5c6d7e8f9g0h1i2j3k4l5m6n7o8p9q0r",
    "baseUrl": "https://open.bigmodel.cn/api/paas/v4",
    "model": "glm-4-plus"
  }
}
```

### 使用Claude（完整示例）
```json
{
  "api": {
    "provider": "claude",
    "apiKey": "sk-ant-api03-xxxxx",
    "baseUrl": "https://api.anthropic.com",
    "model": "claude-sonnet-4-20250514"
  }
}
```

---

## ⚠️ 重要提示

1. **不要分享您的API密钥**
2. **config.json 已加入 .gitignore，不会被提交**
3. **配置文件优先级低于浏览器设置**（浏览器中手动保存的配置优先）
4. **首次运行前确保配置正确**

---

## 🔧 故障排除

### ❌ 问题：刷新后配置没有生效

**解决方案 A**：清除浏览器缓存
```
Ctrl + Shift + Delete → 清除缓存 → 刷新页面
```

**解决方案 B**：使用隐私模式/无痕模式测试

**解决方案 C**：检查浏览器控制台（F12）查看错误信息

### ❌ 问题：API调用失败

1. 确认API密钥正确
2. 检查网络连接
3. 确认API账户有足够额度
4. 点击界面上的"测试连接"按钮验证

---

## 📞 需要帮助？

查看完整文档：[API_CONFIG_GUIDE.md](./API_CONFIG_GUIDE.md)

---

**配置完成后，您就可以开始创建智慧城市方案了！** 🎉
