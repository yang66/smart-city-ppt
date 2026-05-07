# 数据链日志系统使用指南

## 📋 系统概述

数据链日志系统会自动记录所有Agent执行过程中的详细信息，包括：
- Agent调用开始和结束
- 数据流转记录
- API调用详情
- 数据链快照
- 错误信息

## 🎯 访问方式

### 1. 日志查看器页面

在浏览器中访问：
```
http://localhost:8080/log-viewer.html
```

这个页面提供：
- 实时日志查看
- 日志过滤功能
- 统计信息展示
- 下载日志（JSON/MD格式）

### 2. 在主应用中访问日志

在浏览器控制台中执行：
```javascript
// 获取当前协调器的日志记录器
const orchestrator = window.orchestrator;
if (orchestrator && orchestrator.logger) {
    const logger = orchestrator.logger;

    // 查看日志数量
    console.log('日志总数:', logger.logs.length);

    // 下载JSON格式日志
    logger.downloadLog('json');

    // 下载Markdown格式日志
    logger.downloadLog('md');
}
```

## 📊 日志类型说明

### 1. AGENT_START - Agent开始执行
记录Agent开始执行时的信息：
```json
{
  "type": "AGENT_START",
  "timestamp": "2026-01-28T10:30:00.000Z",
  "agentName": "RequirementAnalysisAgent",
  "phase": "阶段3: 需求分析",
  "inputData": {...},
  "dataSize": 1234
}
```

### 2. AGENT_END - Agent执行结束
记录Agent完成执行时的信息：
```json
{
  "type": "AGENT_END",
  "timestamp": "2026-01-28T10:30:15.000Z",
  "agentName": "RequirementAnalysisAgent",
  "outputData": {...},
  "executionTime": 15000,
  "status": "success"
}
```

### 3. DATA_FLOW - 数据流转
记录Agent之间的数据传递：
```json
{
  "type": "DATA_FLOW",
  "timestamp": "2026-01-28T10:30:05.000Z",
  "from": "RequirementAnalysisAgent",
  "to": "dataChain",
  "dataKey": "report1",
  "dataType": "string",
  "dataSize": 45678
}
```

### 4. DATA_CHAIN_SNAPSHOT - 数据链快照
记录某个阶段完成时的数据链状态：
```json
{
  "type": "DATA_CHAIN_SNAPSHOT",
  "timestamp": "2026-01-28T10:30:10.000Z",
  "stage": "需求分析完成",
  "dataChainKeys": ["projectData", "requirementAnalysis", "report1", "report2"],
  "dataChainSummary": {...}
}
```

### 5. API_CALL - API调用
记录调用AI API的详细信息：
```json
{
  "type": "API_CALL",
  "timestamp": "2026-01-28T10:30:03.000Z",
  "agentName": "RequirementAnalysisAgent",
  "promptLength": 2345,
  "responseLength": 12345,
  "duration": 12000
}
```

### 6. ERROR - 错误信息
记录执行过程中的错误：
```json
{
  "type": "ERROR",
  "timestamp": "2026-01-28T10:30:20.000Z",
  "agentName": "DataCollectionAgent",
  "errorMessage": "文件读取失败",
  "errorStack": "..."
}
```

## 🔍 查看日志的三种方式

### 方式1: 浏览器控制台
```javascript
// 获取日志记录器
const logger = window.orchestrator.logger;

// 查看所有日志
console.log(logger.logs);

// 查看特定类型的日志
const agentCalls = logger.logs.filter(l => l.type === 'AGENT_START');
console.log('Agent调用:', agentCalls);

// 查看数据流转
const dataFlows = logger.logs.filter(l => l.type === 'DATA_FLOW');
console.log('数据流转:', dataFlows);
```

### 方式2: 日志查看器页面
访问 `http://localhost:8080/log-viewer.html`

功能：
- ✅ 实时显示日志
- ✅ 按类型过滤
- ✅ 展开查看详细信息
- ✅ 下载日志文件

### 方式3: 下载日志文件
在浏览器控制台执行：
```javascript
// 下载JSON格式
window.orchestrator.logger.downloadLog('json');

// 下载Markdown格式
window.orchestrator.logger.downloadLog('md');
```

## 📈 日志分析示例

### 分析Agent执行时间
```javascript
const logger = window.orchestrator.logger;

// 获取所有Agent开始和结束日志
const starts = logger.logs.filter(l => l.type === 'AGENT_START');
const ends = logger.logs.filter(l => l.type === 'AGENT_END');

// 计算每个Agent的执行时间
starts.forEach(start => {
    const end = ends.find(e => e.agentName === start.agentName && e.timestamp > start.timestamp);
    if (end) {
        console.log(`${start.agentName}: ${end.executionTime}ms`);
    }
});
```

### 追踪数据流转
```javascript
const logger = window.orchestrator.logger;

// 获取所有数据流转日志
const dataFlows = logger.logs.filter(l => l.type === 'DATA_FLOW');

// 按时间顺序显示
dataFlows.forEach(flow => {
    console.log(`${flow.from} → ${flow.to}: ${flow.dataKey} (${flow.dataSize} 字符)`);
});
```

### 查看错误
```javascript
const logger = window.orchestrator.logger;

// 获取所有错误
const errors = logger.logs.filter(l => l.type === 'ERROR');

errors.forEach(error => {
    console.error(`[${error.agentName}] ${error.errorMessage}`);
});
```

## 📁 日志文件格式

### JSON格式
完整的日志报告，包含：
- 会话信息（ID、时间、耗时）
- 执行摘要（总日志数、Agent调用数、数据流转数等）
- 时间线
- 详细日志

### Markdown格式
人类可读的报告格式，包含：
- 会话信息
- 执行摘要
- 时间线
- 详细日志（JSON格式）

## 💡 使用技巧

1. **实时监控**：在执行Agent工作流时，保持日志查看器页面打开
2. **定期下载**：重要的执行完成后，立即下载日志备份
3. **过滤查看**：使用过滤功能只查看感兴趣的日志类型
4. **对比分析**：下载多次执行的日志进行对比分析

## 🎨 自定义日志

如果需要自定义日志记录，可以继承DataChainLogger：

```javascript
class MyDataChainLogger extends DataChainLogger {
    logAgentStart(agentName, inputData, context) {
        // 添加自定义逻辑
        console.log(`自定义日志: ${agentName} 开始执行`);
        // 调用父类方法
        super.logAgentStart(agentName, inputData, context);
    }
}

// 使用自定义日志记录器
orchestrator.logger = new MyDataChainLogger();
```

## 📊 日志数据流示例

完整的工作流会产生类似下面的日志流：

```
1. AGENT_START (AgentOrchestrator)
2. DATA_FLOW (用户输入 → projectData)
3. DATA_CHAIN_SNAPSHOT (项目初始化完成)
4. AGENT_START (DataCollectionAgent)
5. AGENT_END (DataCollectionAgent)
6. DATA_FLOW (DataCollectionAgent → mergedAnalysisContent)
7. DATA_CHAIN_SNAPSHOT (资料收集完成)
8. AGENT_START (RequirementAnalysisAgent)
9. API_CALL (RequirementAnalysisAgent)
10. AGENT_END (RequirementAnalysisAgent)
11. DATA_FLOW (RequirementAnalysisAgent → report1)
12. DATA_FLOW (RequirementAnalysisAgent → report2)
13. DATA_CHAIN_SNAPSHOT (需求分析完成)
... (继续其他阶段)
```

## ⚠️ 注意事项

1. **日志大小**：日志会占用内存，长时间运行可能需要定期清理
2. **敏感信息**：日志可能包含API密钥等敏感信息，注意保管
3. **性能影响**：日志记录会轻微影响性能，可在生产环境禁用
4. **浏览器限制**：下载大文件时可能受到浏览器限制

## 🛠️ 故障排除

### 问题：日志查看器显示"暂无日志"
**解决**：
1. 确保已执行过Agent工作流
2. 检查浏览器控制台是否有错误
3. 刷新日志查看器页面

### 问题：下载的日志文件为空
**解决**：
1. 检查是否有执行日志
2. 确认logger已正确初始化
3. 查看浏览器控制台的错误信息

### 问题：日志不完整
**解决**：
1. 检查Agent是否正确集成日志记录器
2. 查看错误日志了解失败原因
3. 重新执行工作流

## 📞 技术支持

如有问题，请查看：
- 控制台日志输出
- Agent系统的README文档
- 浏览器的开发者工具

---

**版本**: v1.0
**创建时间**: 2026-01-28
**作者**: Claude Sonnet 4.5
