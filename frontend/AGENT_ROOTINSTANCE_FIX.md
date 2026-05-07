# 智能体RootInstance依赖修复

## ❌ 问题描述

错误信息：
```
Cannot access 'rootInstance' before initialization
```

## 🔍 问题原因

`RequirementAnalysisAgent.js`中有两个地方使用了`rootInstance`，但使用方式不当：

### 问题1：直接使用`window.app`
```javascript
// ❌ 错误：buildAnalysisPrompt方法中
const rootInstance = window.app;  // window.app可能未初始化
```

### 问题2：依赖rootInstance.callAI()
```javascript
// ❌ 不推荐：通过rootInstance调用AI
const { rootInstance } = context;
const result = await rootInstance.callAI(prompt);
```

## ✅ 解决方案

### 修复1：改用UnifiedAPI直接调用

**之前：**
```javascript
const { rootInstance } = context;
const result = await rootInstance.callAI(prompt);
```

**之后：**
```javascript
const rootInstance = context.rootInstance;
const apiConfig = {
    provider: rootInstance.apiProvider,
    apiKey: rootInstance.apiKey,
    baseUrl: rootInstance.baseUrl,
    model: rootInstance.apiModel
};
const result = await UnifiedAPI.call(
    [{ role: 'user', content: prompt }],
    apiConfig
);
```

### 修复2：buildAnalysisPrompt接受rootInstance参数

**之前：**
```javascript
buildAnalysisPrompt(projectData, mergedAnalysisContent, webSearchResults = '') {
    const rootInstance = window.app;  // ❌ 可能未初始化
    if (rootInstance && rootInstance.buildRequirementAnalysisPrompt) {
        // ...
    }
}
```

**之后：**
```javascript
buildAnalysisPrompt(rootInstance, projectData, mergedAnalysisContent, webSearchResults = '') {
    // ✅ 使用传入的rootInstance
    if (rootInstance && rootInstance.buildRequirementAnalysisPrompt) {
        // ...
    }
}
```

## 📝 完整修改

### 文件：`frontend/js/agents/RequirementAnalysisAgent.js`

#### 修改1：execute方法（第154-194行）

```javascript
// 构建完整提示词
const rootInstance = context.rootInstance;  // ✅ 从context获取
const prompt = this.buildAnalysisPrompt(rootInstance, projectData, mergedAnalysisContent, webSearchResults);  // ✅ 传入rootInstance

// 获取API配置
if (!rootInstance) {
    throw new Error('缺少rootInstance上下文，无法获取API配置');
}

const apiConfig = {
    provider: rootInstance.apiProvider,
    apiKey: rootInstance.apiKey,
    baseUrl: rootInstance.baseUrl,
    model: rootInstance.apiModel
};

// 记录API调用前
if (_logger) {
    _logger.logAPICall(
        '需求分析Agent',
        'AI模型调用',
        { promptLength: prompt.length, provider: apiConfig.provider },
        null
    );
}

// ✅ 直接调用UnifiedAPI
const result = await UnifiedAPI.call(
    [{ role: 'user', content: prompt }],
    apiConfig
);

// 记录API调用后
if (_logger) {
    _logger.logAPICall(
        '需求分析Agent',
        'AI模型响应',
        null,
        { resultLength: result.length }
    );
}
```

#### 修改2：buildAnalysisPrompt方法签名（第235行）

```javascript
/**
 * 构建需求分析提示词（使用完整的prompt）
 */
buildAnalysisPrompt(rootInstance, projectData, mergedAnalysisContent, webSearchResults = '') {
    // ✅ 使用传入的rootInstance而不是window.app
    if (rootInstance && rootInstance.buildRequirementAnalysisPrompt) {
        console.log('✅ 使用app.js的完整prompt构建方法');
        const prompt = rootInstance.buildRequirementAnalysisPrompt(projectData);
        // ...
    }
}
```

## 🎯 优势

### 1. 不依赖全局变量
- ✅ 不再依赖`window.app`
- ✅ 使用明确的context传递

### 2. 直接使用UnifiedAPI
- ✅ 不需要rootInstance作为中介
- ✅ API调用更直接、清晰
- ✅ 更容易测试和mock

### 3. 更好的依赖注入
- ✅ rootInstance作为参数传递
- ✅ 依赖关系更明确
- ✅ 符合依赖注入原则

## ✨ 影响范围

- **修改文件**: 1个（`RequirementAnalysisAgent.js`）
- **修改方法**: 2个（`execute` 和 `buildAnalysisPrompt`）
- **破坏性**: 无（向后兼容）
- **测试状态**: 需要测试

## 🧪 测试验证

### 1. 刷新浏览器
访问 http://localhost:8080，按 `Ctrl+F5` 强制刷新

### 2. 运行需求分析Agent
在前端界面中：
1. 填写项目信息
2. 进入需求分析阶段
3. 观察控制台日志

### 3. 预期结果
```
✅ 使用app.js的完整prompt构建方法
🤖 [需求分析Agent] 状态变更: running → completed
```

### 4. 不应再出现
```
❌ Cannot access 'rootInstance' before initialization
```

## 📚 相关知识

### Context传递
在`app.js`的`executeStageWithAgent`方法中：
```javascript
const result = await agent.executeWithProgress(inputData, {
    rootInstance: this,  // ✅ 正确传递
    progressCallback: progressCallback
});
```

### UnifiedAPI
全局可用的API调用封装：
```javascript
const result = await UnifiedAPI.call(
    [{ role: 'user', content: prompt }],
    { provider, apiKey, baseUrl, model }
);
```

## 🔮 未来改进

### 统一API调用方式
建议所有Agent都使用这种方式：
```javascript
class YourAgent extends BaseAgent {
    async execute(inputData, context) {
        const rootInstance = context.rootInstance;
        const apiConfig = {
            provider: rootInstance.apiProvider,
            apiKey: rootInstance.apiKey,
            baseUrl: rootInstance.baseUrl,
            model: rootInstance.apiModel
        };

        const result = await UnifiedAPI.call(messages, apiConfig);
        return result;
    }
}
```

### 移除对rootInstance的依赖
长期来看，可以：
1. 将API配置直接传入context
2. 不再需要rootInstance中介

## 📊 修复统计

- **问题数量**: 2个
- **代码行数**: 约50行
- **修改文件**: 1个
- **向后兼容**: ✅ 是
- **破坏性**: ❌ 无

---

**修复时间**: 2026-01-29
**状态**: ✅ 完成
**测试**: ⏳ 待验证
