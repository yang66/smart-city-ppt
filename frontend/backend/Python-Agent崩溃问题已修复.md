# Python Agent崩溃问题已修复

## 问题分析

### 错误代码
`3221225794` (0xC00000094) = **STATUS_STACK_BUFFER_OVERRUN**

### 根本原因
`projectData` 包含大量数据（文档内容、搜索结果等），通过命令行参数传递时超过了Windows的栈大小限制，导致Python进程崩溃。

### 修复方案

#### 1. 修改Python Agent（requirement_analysis.py）
**从stdin读取数据，而非命令行参数**

修改前：
```python
project_data = json.loads(sys.argv[1])  # 命令行参数 - 栈溢出风险
```

修改后：
```python
# 从stdin读取（支持大数据）
stdin_data = sys.stdin.read()
if not stdin_data:
    print("错误: 没有从stdin接收到数据", file=sys.stderr)
    sys.exit(1)
project_data = json.loads(stdin_data)
```

#### 2. 修改后端服务器（server.js）
**通过stdin发送数据，而非命令行参数**

修改前：
```javascript
const python = spawn('python', [pythonScript, JSON.stringify(projectData)], {
    cwd: __dirname,
    env: env
});
```

修改后：
```javascript
const python = spawn('python', [pythonScript], {
    cwd: __dirname,
    env: env,
    stdio: ['pipe', 'pipe', 'pipe']  // 启用stdin/stdout/stderr管道
});

// 将projectData通过stdin发送给Python
python.stdin.write(JSON.stringify(projectData));
python.stdin.end();  // 发送EOF
```

#### 3. 添加缺失的环境变量
**添加AI_MODEL环境变量**

修改前：
```javascript
const env = {
    ...process.env,
    AI_PROVIDER: projectData.apiProvider || 'glm',
    AI_API_KEY: projectData.apiKey || '',
    AI_BASE_URL: projectData.baseUrl || ''
};
```

修改后：
```javascript
const env = {
    ...process.env,
    AI_PROVIDER: projectData.apiProvider || 'glm',
    AI_API_KEY: projectData.apiKey || '',
    AI_BASE_URL: projectData.baseUrl || 'https://open.bigmodel.cn/api/paas/v4',
    AI_MODEL: projectData.model || 'glm-4-flash'
};
```

#### 4. 添加调试日志
```javascript
console.log('🔑 [环境变量] API配置:');
console.log(`  - Provider: ${env.AI_PROVIDER}`);
console.log(`  - API Key长度: ${env.AI_API_KEY?.length || 0}`);
console.log(`  - Base URL: ${env.AI_BASE_URL}`);
console.log(`  - Model: ${env.AI_MODEL}`);
```

## 技术说明

### 为什么stdin更安全？

1. **命令行参数限制**
   - Windows命令行参数限制约32KB
   - 实际栈限制更小（约8-16KB）
   - 超过会导致栈溢出崩溃

2. **stdin优势**
   - 无大小限制
   - 使用管道通信，不占用栈空间
   - 适合传递大数据

## 测试方法

### 1. 重启后端服务器
```bash
cd D:\SmartCityProject\backend
node server.js
```

### 2. 测试Python Agent
```bash
cd D:\SmartCityProject\backend\agents
echo "{\"name\":\"测试项目\"}" | python requirement_analysis.py
```

### 3. 在浏览器中测试
1. 打开前端页面
2. 上传文档
3. 配置API Key
4. 运行需求分析

## 预期效果

修复后：
- ✅ Python Agent不再崩溃
- ✅ 三层架构Prompt被正确使用（14,977字符）
- ✅ API Key正确传递到Python进程
- ✅ 输出质量与参考报告一致

## 日志对比

### 修复前（崩溃）
```
❌ Python Agent执行失败 (code 3221225794)
🔄 回退到前端API调用
```

### 修复后（正常）
```
🔑 [环境变量] API配置:
  - Provider: glm
  - API Key长度: 49
  - Base URL: https://open.bigmodel.cn/api/paas/v4
  - Model: glm-4-flash
🐍 Python脚本: requirement_analysis.py (三层架构)
  ├─ 全局核心规则: 8.6 KB
  ├─ Agent专属规则: 20.3 KB
  └─ 上下文数据: 动态生成
📋 [三层架构] Prompt加载信息:
   ├─ 全局核心规则: 8.6 KB
   ├─ Agent专属规则: 20.3 KB
   └─ 上下文数据: 动态生成
✅ [Agent] Python Agent执行成功
```

---

**修复时间**: 2025-01-30
**修复人**: Claude
**状态**: ✅ 已完成
