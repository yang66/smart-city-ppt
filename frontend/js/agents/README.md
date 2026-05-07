# Agent系统实现说明

## 📁 文件结构

```
frontend/js/agents/
├── BaseAgent.js              # Agent基类
├── DataCollectionAgent.js    # 资料收集Agent
├── RequirementAnalysisAgent.js # 需求分析Agent
├── SolutionDesignAgent.js    # 方案设计Agent
├── OutlineGenerationAgent.js # 大纲生成Agent
├── DetailWritingAgent.js     # 细节撰写Agent
├── PPTGenerationAgent.js     # PPT生成Agent
├── AgentOrchestrator.js      # Agent协调器
├── DataChainVisualization.js # 数据链可视化组件
├── index.js                  # 系统入口
└── README.md                 # 本文档
```

## 🎯 核心功能

### 1. BaseAgent - Agent基类
- 定义Agent的基本接口和行为
- 提供状态管理（idle, running, completed, error）
- 实现输入验证、日志记录、进度回调
- 所有Agent必须继承此类并实现execute()方法

### 2. 6个专业Agent

#### DataCollectionAgent（资料收集Agent）
- **功能**：分析上传的PDF/Word/Excel/TXT文档
- **输入**：files数组
- **输出**：files[] + mergedAnalysisContent
- **关键方法**：
  - `extractFileContent()` - 提取文件内容
  - `analyzeContent()` - AI分析内容
  - `mergeAnalyses()` - 合并分析结果

#### RequirementAnalysisAgent（需求分析Agent）
- **功能**：执行4步分析流程，生成两份报告
- **输入**：projectData + mergedAnalysisContent
- **输出**：report1（7个模块）+ report2（5个章节）
- **4步流程**：
  1. 行业背景分析
  2. 场景类型验证
  3. 生成核心信息总结报告
  4. 生成项目理解描述报告

#### SolutionDesignAgent（方案设计Agent）
- **功能**：生成5层架构设计
- **输入**：requirementAnalysis + projectData
- **输出**：solutionDesign
- **包含**：
  - 总体架构（5层）
  - 万物互联引擎
  - 数据中台
  - 应用系统
  - 技术选型

#### OutlineGenerationAgent（大纲生成Agent）
- **功能**：生成6-8章方案大纲
- **输入**：projectData + requirementAnalysis + solutionDesign
- **输出**：outline
- **结构**：6-8章，每章3-5个小节

#### DetailWritingAgent（细节撰写Agent）
- **功能**：逐章撰写方案详细内容
- **输入**：outline + projectData
- **输出**：fullDocument
- **特点**：逐章生成，支持进度跟踪

#### PPTGenerationAgent（PPT生成Agent）
- **功能**：生成10-15页演示文稿内容
- **输入**：fullDocument + projectData
- **输出**：pptContent
- **结构**：15页标准PPT结构

### 3. AgentOrchestrator - Agent协调器
- **功能**：协调所有Agent按顺序执行
- **核心方法**：
  - `initializeAgents()` - 初始化所有Agent
  - `executeFullWorkflow()` - 执行完整8阶段流程
  - `executeStage()` - 执行单个阶段
  - `recordStage()` - 记录执行信息
- **数据流转**：维护dataChain，记录每个阶段的数据传递
- **执行链**：维护executionChain，记录执行历史

### 4. DataChainVisualization - 数据链可视化组件
- **功能**：展示Agent执行链和数据流转
- **展示内容**：
  - 阶段时间线（带状态图标）
  - 数据链详情表
  - 执行统计（总阶段、已完成、数据项）
- **Vue组件**：可直接在Vue应用中使用

## 🔄 数据流转

```
项目初始化（用户输入）
    ↓
资料收集Agent → mergedAnalysisContent
    ↓
需求分析Agent → report1 + report2 + requirementAnalysis
    ↓
方案设计Agent → solutionDesign
    ↓
大纲生成Agent → outline
    ↓
细节撰写Agent → fullDocument
    ↓
PPT生成Agent → pptContent
    ↓
最终输出
```

## 💡 使用方法

### 在Vue应用中初始化

```javascript
const { createApp } = Vue;

const app = createApp({
    data() {
        return {
            orchestrator: null
        };
    },
    mounted() {
        // 初始化Agent系统
        this.orchestrator = window.AgentSystem.initializeAgentSystem(this);
    },
    methods: {
        async executeWorkflow() {
            const result = await window.AgentSystem.executeAgentWorkflow(
                this.orchestrator,
                this.projectData,
                (progress) => {
                    console.log('进度更新:', progress);
                }
            );
        }
    }
});
```

### 添加数据链可视化

```html
<data-chain-visualization
    :orchestrator="orchestrator"
    :show-details="true"
></data-chain-visualization>
```

## 🎨 状态管理

每个Agent都有4种状态：
- **idle**：空闲状态
- **running**：正在执行
- **completed**：执行完成
- **error**：执行出错

状态变更时会自动记录日志。

## 📊 日志系统

所有Agent和协调器都使用统一的日志格式：

```
📋 [Agent名称] 时间戳 - 日志内容
✅ [Agent名称] 时间戳 - 成功消息
⚠️ [Agent名称] 时间戳 - 警告消息
❌ [Agent名称] 时间戳 - 错误消息
```

## 🔧 API调用

Agent通过rootInstance.callAI()调用AI API：

```javascript
const { rootInstance } = context;
const result = await rootInstance.callAI(prompt);
```

## 📈 进度回调

支持实时进度更新：

```javascript
progressCallback({
    step: 'analyzing',      // 当前步骤
    progress: 50,           // 进度百分比
    message: '正在分析...', // 主要消息
    detail: '提取文档内容'   // 详细消息
});
```

## 🚀 扩展性

### 添加新Agent

1. 创建新的Agent类，继承BaseAgent
2. 实现execute()方法
3. 在AgentOrchestrator中注册

```javascript
class NewAgent extends BaseAgent {
    constructor() {
        super('新Agent', '描述');
    }

    async execute(inputData, context = {}) {
        // 实现逻辑
    }
}

// 在协调器中注册
orchestrator.registerAgent('newAgent', new NewAgent());
```

## 📝 注意事项

1. **文件加载顺序**：确保按顺序加载所有Agent文件
2. **rootInstance依赖**：所有Agent需要rootInstance来调用AI
3. **数据验证**：使用validateInput()验证输入
4. **错误处理**：使用try-catch捕获并记录错误
5. **进度更新**：使用progressCallback提供实时反馈

## 🔍 调试技巧

1. **查看执行链**：`orchestrator.getExecutionChain()`
2. **查看数据链**：`orchestrator.getDataChain()`
3. **查看Agent状态**：`agent.getStatus()`
4. **查看日志**：所有日志都会输出到控制台

## ✅ 已完成

- ✅ BaseAgent基类和接口定义
- ✅ 6个智能Agent类实现
- ✅ AgentOrchestrator协调器
- ✅ 数据链可视化UI组件
- ✅ index.html脚本引用
- ✅ 服务器运行验证

## 🎯 下一步

前端已经集成了Agent系统，现在可以：

1. 在浏览器中访问 http://localhost:8080
2. 测试各个Agent的执行
3. 查看数据链可视化效果
4. 根据实际使用反馈优化

---

**创建时间**：2026-01-28
**版本**：v1.0
**作者**：Claude Sonnet 4.5
