# 多API提供商使用指南

## 📌 支持的API提供商

本系统现已支持**5种API提供商**，您可以根据需求自由选择：

### 1. Claude (Anthropic) ⭐推荐
- **适用场景**：需要高质量对话和文本生成
- **模型选择**：
  - Claude Sonnet 4 (推荐)
  - Claude 3.5 Sonnet
  - Claude 3 Opus
- **获取API Key**：https://console.anthropic.com
- **定价**：按输入/输出token计费

### 2. 智谱 GLM 🇨🇳国产推荐
- **适用场景**：中文优化，智慧城市方案生成
- **模型选择**：
  - GLM-4 Plus (推荐)
  - GLM-4
  - GLM-4 Flash (高速)
  - GLM-4 Air (轻量)
- **获取API Key**：https://open.bigmodel.cn/
- **定价**：新用户有免费额度

### 3. OpenAI (GPT)
- **适用场景**：通用文本生成
- **模型选择**：
  - GPT-4o (推荐)
  - GPT-4o Mini (经济)
  - GPT-4 Turbo
  - GPT-3.5 Turbo
- **获取API Key**：https://platform.openai.com
- **定价**：按使用量计费

### 4. DeepSeek 💰高性价比
- **适用场景**：预算有限，长文本生成
- **模型选择**：
  - DeepSeek Chat (推荐)
  - DeepSeek Coder
- **获取API Key**：https://platform.deepseek.com
- **定价**：性价比高，价格低

### 5. 自定义 🛠️灵活配置
- **适用场景**：使用自建API或第三方API服务
- **支持格式**：OpenAI兼容格式
- **配置要求**：自定义Base URL和模型名称

---

## 🚀 快速配置指南

### 步骤1：获取API Key

#### Claude API Key
1. 访问：https://console.anthropic.com
2. 注册/登录账号
3. 进入 API Keys 页面
4. 点击"Create Key"
5. 复制API Key（格式：`sk-ant-xxx`）

#### 智谱GLM API Key
1. 访问：https://open.bigmodel.cn/
2. 注册/登录账号
3. 进入控制台
4. 创建API Key
5. 复制API Key

#### OpenAI API Key
1. 访问：https://platform.openai.com
2. 注册/登录账号
3. 进入 API Keys 页面
4. 点击"Create new secret key"
5. 复制API Key（格式：`sk-xxx`）

#### DeepSeek API Key
1. 访问：https://platform.deepseek.com
2. 注册/登录账号
3. 进入 API Keys 页面
4. 创建API Key
5. 复制API Key

### 步骤2：配置到应用

1. **打开应用**：http://localhost:8000
2. **点击设置**：右上角 ⚙️ 图标
3. **选择提供商**：从下拉菜单选择
4. **输入API Key**：粘贴您的API Key
5. **选择模型**：从下拉菜单选择（可选）
6. **保存**：点击"保存"按钮

### 步骤3：开始使用

配置完成后，系统将自动使用您选择的API提供商进行所有AI调用。

---

## 📊 API提供商对比

| 特性 | Claude | 智谱GLM | OpenAI | DeepSeek | 自定义 |
|------|--------|---------|--------|----------|--------|
| **中文支持** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 取决于服务商 |
| **方案生成质量** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | 取决于服务商 |
| **响应速度** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 取决于服务商 |
| **价格** | 💰💰💰 | 💰💰 | 💰💰💰 | 💰 | 取决于服务商 |
| **免费额度** | ❌ | ✅ | ❌ | ✅ | 取决于服务商 |
| **国内访问** | ⚠️需代理 | ✅直连 | ⚠️需代理 | ✅直连 | 取决于服务商 |

---

## 💡 选择建议

### 推荐方案

#### 1. 国产首选 - 智谱GLM
```
提供商：智谱 GLM
模型：GLM-4 Plus
理由：
✅ 中文优化，适合智慧城市方案
✅ 国内访问速度快
✅ 新用户有免费额度
✅ 价格适中
```

#### 2. 质量首选 - Claude
```
提供商：Claude (Anthropic)
模型：Claude Sonnet 4
理由：
✅ 生成质量最高
✅ 长文本处理能力强
✅ 技术文档专业
⚠️ 需要代理访问
⚠️ 价格较高
```

#### 3. 经济首选 - DeepSeek
```
提供商：DeepSeek
模型：DeepSeek Chat
理由：
✅ 价格最低
✅ 长文本支持
✅ 国内访问速度快
✅ 性价比高
```

#### 4. 通用选择 - OpenAI
```
提供商：OpenAI
模型：GPT-4o
理由：
✅ 生态成熟
✅ 文档丰富
✅ 稳定性高
⚠️ 国内访问需要代理
```

---

## 🔧 配置示例

### 示例1：使用智谱GLM

```
API提供商：智谱 GLM
API Key：your-glm-api-key-here
API Base URL：(自动填充) https://open.bigmodel.cn/api/paas/v4
模型：GLM-4 Plus
```

**获取API Key步骤：**
1. 访问 https://open.bigmodel.cn/
2. 注册登录
3. 进入"API密钥"页面
4. 创建新的API密钥
5. 复制并粘贴到应用中

### 示例2：使用DeepSeek

```
API提供商：DeepSeek
API Key：sk-your-deepseek-key
API Base URL：(自动填充) https://api.deepseek.com/v1
模型：DeepSeek Chat
```

**特点：**
- 价格：¥0.001/千tokens（极低）
- 适合：大量生成、测试
- 限制：上下文长度有限

### 示例3：自定义API（如使用代理）

```
API提供商：自定义
API Key：your-api-key
API Base URL：https://your-proxy.com/v1
模型：custom-model-name
```

**适用场景：**
- 使用Claude代理
- 使用自建API服务
- 使用第三方API聚合服务

---

## ⚙️ 高级配置

### 切换API提供商

您可以随时切换API提供商：

1. 点击右上角 ⚙️ 设置图标
2. 选择新的API提供商
3. 系统会自动填充默认配置
4. 输入新的API Key
5. 保存配置

**注意**：切换提供商后，后续所有AI调用将使用新的提供商。

### 同时使用多个提供商

目前系统只支持同时配置一个提供商。如需使用多个提供商：

1. 完成当前项目的某个阶段
2. 切换到另一个提供商
3. 继续后续阶段

**建议**：整个项目使用同一个提供商，确保生成风格一致。

---

## 🔐 安全说明

### API Key安全

- ✅ API Key存储在浏览器本地（localStorage）
- ✅ 不会上传到任何服务器
- ✅ 仅用于直接调用API
- ⚠️ 请勿在公共电脑上保存API Key
- ⚠️ 定期更换API Key

### 最佳实践

1. **不要分享API Key**：API Key等同于账号密码
2. **定期轮换**：建议每月更换一次
3. **监控使用量**：在各自的控制台查看API调用情况
4. **设置预算警告**：避免意外超支
5. **使用额度限制**：在API控制台设置单日/单月上限

---

## 💰 费用对比（估算）

### 生成一个完整智慧城市方案

假设生成一个完整方案需要调用API 6次（6个阶段），每次约5000 tokens：

| 提供商 | 模型 | 单价 (元/千tokens) | 总成本 | 免费额度 |
|--------|------|------------------|--------|----------|
| 智谱GLM | GLM-4 Plus | ¥0.05 | ¥1.5 | 新用户¥25 |
| DeepSeek | DeepSeek Chat | ¥0.001 | ¥0.03 | 新用户¥50 |
| Claude | Claude Sonnet 4 | ¥0.15 | ¥4.5 | 无 |
| OpenAI | GPT-4o | ¥0.05 | ¥1.5 | $5免费 |

**结论**：使用智谱GLM或DeepSeek最经济，且新用户有免费额度。

---

## 🐛 常见问题

### Q1: 如何知道我使用的是哪个API提供商？

**A**: 配置时会显示确认信息：
```
API配置已保存
提供商: 智谱 GLM
模型: GLM-4 Plus
```

### Q2: 可以不配置API直接使用吗？

**A**: 不可以。您必须配置至少一个API提供商的Key才能使用AI功能。

### Q3: 切换API提供商会影响已生成的内容吗？

**A**: 不会。已生成的内容会保留，只有后续的AI调用会使用新提供商。

### Q4: 哪个API提供商最推荐？

**A**:
- **中文方案**：智谱GLM（国产优化）
- **预算有限**：DeepSeek（价格最低）
- **质量优先**：Claude（质量最高）
- **通用需求**：OpenAI（生态成熟）

### Q5: API调用失败怎么办？

**A**: 检查以下几点：
1. API Key是否正确
2. 账户是否有足够额度
3. 网络连接是否正常
4. API端点是否可访问（国内/国外）

### Q6: 可以使用免费额度吗？

**A**: 可以！
- **智谱GLM**：新用户¥25免费额度
- **DeepSeek**：新用户¥50免费额度
- **OpenAI**：新用户$5免费额度
- **Claude**：无免费额度，但有试用额度

---

## 📚 API文档链接

- **Claude**: https://docs.anthropic.com
- **智谱GLM**: https://open.bigmodel.cn/dev/api
- **OpenAI**: https://platform.openai.com/docs
- **DeepSeek**: https://platform.deepseek.com/api-docs

---

**现在就选择适合您的API提供商开始使用吧！** 🚀
