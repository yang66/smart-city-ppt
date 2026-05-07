# AI API 配置说明

## 快速开始

### 1. 创建配置文件

```bash
# 在backend目录下
cd D:\SmartCityProject\backend
cp .env.example .env
```

### 2. 编辑 .env 文件，填写你的API密钥

#### 推荐方案：使用GLM (智谱AI) - 性价比高

```env
AI_PROVIDER=glm
AI_API_KEY=你的GLM_API_KEY
AI_BASE_URL=https://open.bigmodel.cn/api/paas/v4
AI_MODEL=glm-4-flash
```

**获取GLM API Key**：
1. 访问 https://open.bigmodel.cn/
2. 注册/登录账号
3. 进入 https://open.bigmodel.cn/usercenter/apikeys
4. 创建新的API Key
5. 复制API Key到 `.env` 文件

---

## 支持的AI提供商

### 1. GLM (智谱AI) - 推荐 ⭐

**优势**：
- ✅ 性价比高（价格便宜）
- ✅ 中文效果好
- ✅ API稳定
- ✅ 响应速度快

**配置**：
```env
AI_PROVIDER=glm
AI_API_KEY=你的GLM_API_KEY
AI_BASE_URL=https://open.bigmodel.cn/api/paas/v4
AI_MODEL=glm-4-flash  # 或 glm-4-plus, glm-4
```

**价格参考**：
- glm-4-flash: ¥0.1/百万tokens（超便宜）
- glm-4-plus: ¥1/百万tokens
- glm-4: ¥5/百万tokens

---

### 2. Claude (Anthropic)

**优势**：
- ✅ 质量最高
- ✅ 上下文窗口大（200K tokens）
- ✅ 推理能力强

**配置**：
```env
AI_PROVIDER=claude
AI_API_KEY=你的Claude_API_KEY
AI_BASE_URL=https://api.anthropic.com
AI_MODEL=claude-3-5-sonnet-20241022
```

**获取API Key**：
1. 访问 https://console.anthropic.com/
2. 注册/登录账号
3. 创建API Key
4. 复制到 `.env` 文件

---

### 3. OpenAI

**配置**：
```env
AI_PROVIDER=openai
AI_API_KEY=你的OpenAI_API_KEY
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4
```

---

### 4. DeepSeek

**优势**：
- ✅ 价格便宜
- ✅ 中文效果好
- ✅ 兼容OpenAI API

**配置**：
```env
AI_PROVIDER=openai
AI_API_KEY=你的DeepSeek_API_KEY
AI_BASE_URL=https://api.deepseek.com/v1
AI_MODEL=deepseek-chat
```

**获取API Key**：
1. 访问 https://platform.deepseek.com/
2. 注册/登录
3. 创建API Key

---

## 测试配置

运行测试脚本验证配置：

```bash
cd D:\SmartCityProject\backend
python test_prompt_architecture.py
```

如果配置正确，你会看到：
```
[AI API] 调用 glm 模型: glm-4-flash
[AI API] Prompt长度: 14977 字符
[GLM API] 发送请求到: https://open.bigmodel.cn/api/paas/v4/chat/completions
[GLM API] 模型: glm-4-flash
[GLM API] 响应时间: X.XX秒
[GLM API] 状态码: 200
[GLM API] 返回内容长度: XXXX 字符
```

---

## 常见问题

### Q1: API Key配置正确但仍然报错

**A**: 检查以下几点：
1. API Key是否复制完整（没有多余空格）
2. 账户余额是否充足
3. 网络连接是否正常
4. 是否需要配置代理

### Q2: 响应太慢

**A**: 可以尝试：
1. 切换到更快的模型（如 `glm-4-flash`）
2. 检查网络连接
3. 减少 `max_tokens` 参数

### Q3: 质量不满意

**A**: 可以尝试：
1. 切换到更强大的模型（如 `glm-4-plus` 或 `claude-3-5-sonnet`）
2. 检查Prompt是否完整加载了三层架构

### Q4: 如何查看使用了多少tokens

**A**: 各AI提供商的控制台都会显示：
- GLM: https://open.bigmodel.cn/usercenter/usage
- Claude: https://console.anthropic.com/
- OpenAI: https://platform.openai.com/usage

---

## 安全提示

⚠️ **重要**：
- **不要**将 `.env` 文件提交到Git仓库
- **不要**在公开场合分享API Key
- **定期**更换API Key
- **设置**合理的预算限制

---

## 成本估算

以GLM为例，单次需求分析大约消耗：
- Prompt: 15,000 tokens (输入)
- Response: 4,000 tokens (输出)
- **单次成本**: 约 ¥0.002 (使用glm-4-flash)

假设每天分析10个项目：
- **每天成本**: ¥0.02
- **每月成本**: ¥0.6
- **每年成本**: ¥7.2

**非常便宜！** 💰

---

## 下一步

配置完成后，你可以：

1. **运行测试** - 验证配置是否正确
2. **启动后端** - `node server.js`
3. **测试前端** - 在Web界面测试实际效果
4. **对比质量** - 对比新旧版本的输出质量

---

**需要帮助？**
- GLM文档: https://open.bigmodel.cn/dev/api
- Claude文档: https://docs.anthropic.com/
- OpenAI文档: https://platform.openai.com/docs
