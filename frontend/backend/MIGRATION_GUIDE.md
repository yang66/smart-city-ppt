# Python Agent 迁移指南

## 🎯 目标

将您原有的Python Agent系统集成到Node.js后端，实现：
- ✅ 保持原有的高质量输出
- ✅ 通过Web界面调用
- ✅ 实时查看执行进度

## 📋 迁移步骤

### 第一步：整理现有代码

找到您原有的Python Agent文件，通常包括：
- `agent_orchestrator.py` - Agent编排器
- `requirement_analysis_agent.py` - 需求分析Agent
- `solution_design_agent.py` - 方案设计Agent
- 其他Agent和Skills

### 第二步：创建标准接口

每个Agent需要实现统一的输入输出格式：

**输入（JSON）**：
```python
{
    "name": "项目名称",
    "scenarioType": "智慧园区",
    "budget": "1000万",
    "timeline": "12个月",
    "stakeholders": "投资方、运营方",
    "files": [
        {
            "name": "文档1.pdf",
            "content": "文档内容...",
            "analysis": "文档分析结果..."
        }
    ],
    # ... 其他字段
}
```

**输出（JSON）**：
```python
{
    "rawResult": "完整的markdown输出",
    "report1": "第一份报告内容",
    "report2": "第二份报告内容（可选）",
    "metadata": {
        "executionTime": 12345,
        "agentName": "需求分析Agent",
        "status": "success"
    }
}
```

### 第三步：修改您的Agent

**原有结构可能像这样**：
```python
class RequirementAnalysisAgent:
    def __init__(self):
        pass

    def execute(self, project_data):
        # 您的分析逻辑
        result = self.analyze(project_data)
        return result
```

**需要包装成命令行工具**：
```python
import sys
import json

def main():
    # 从命令行读取输入
    project_data = json.loads(sys.argv[1])

    # 创建Agent实例
    agent = RequirementAnalysisAgent()

    # 执行分析
    result = agent.execute(project_data)

    # 输出JSON结果
    print(json.dumps(result, ensure_ascii=False))

if __name__ == "__main__":
    main()
```

### 第四步：测试Agent

在命令行测试：

```bash
# 创建测试数据
echo '{"name":"测试项目","scenarioType":"智慧园区"}' > test_input.json

# 测试Agent
python agents/requirement_analysis.py "$(cat test_input.json)"

# 应该输出JSON结果
```

### 第五步：集成到Node.js后端

修改 `server.js` 中的 `runRequirementAnalysis` 函数：

```javascript
async function runRequirementAnalysis(projectData) {
    const { spawn } = require('child_process');

    return new Promise((resolve, reject) => {
        // 调用Python脚本
        const python = spawn('python', [
            'agents/requirement_analysis.py',
            JSON.stringify(projectData)
        ]);

        let output = '';
        let errorOutput = '';

        // 收集标准输出
        python.stdout.on('data', (data) => {
            output += data.toString();
        });

        // 收集错误输出
        python.stderr.on('data', (data) => {
            errorOutput += data.toString();
            console.error('Python Agent:', data.toString());
        });

        // 处理完成
        python.on('close', (code) => {
            if (code === 0) {
                try {
                    const result = JSON.parse(output);
                    console.log('✅ Agent执行成功');
                    resolve(result);
                } catch (e) {
                    // 如果输出不是JSON，返回原始文本
                    console.log('⚠️ 输出不是JSON，返回原始文本');
                    resolve({ rawResult: output });
                }
            } else {
                reject(new Error(`Agent执行失败 (code ${code}): ${errorOutput}`));
            }
        });

        // 超时处理
        setTimeout(() => {
            python.kill();
            reject(new Error('Agent执行超时（2分钟）'));
        }, 120000);
    });
}
```

## 🔍 调试技巧

### 查看Python输出

在Python脚本中使用 `sys.stderr` 输出调试信息：

```python
print("正在处理文件...", file=sys.stderr)
print(f"分析完成，耗时: {elapsed_time}ms", file=sys.stderr)
```

这些会显示在Node.js控制台，不影响JSON输出。

### 错误处理

```python
try:
    result = analyze(project_data)
except Exception as e:
    error_result = {
        "success": False,
        "error": str(e),
        "traceback": traceback.format_exc()
    }
    print(json.dumps(error_result))
    sys.exit(1)
```

### 进度输出（可选）

如果要实现实时进度，可以使用临时文件：

```python
import json
import tempfile
import os

progress_file = tempfile.mktemp(prefix='agent_progress_')

def update_progress(step, message, progress):
    """更新进度文件"""
    with open(progress_file, 'w') as f:
        json.dump({
            "step": step,
            "message": message,
            "progress": progress,
            "timestamp": datetime.now().isoformat()
        }, f)

# 在分析过程中
update_progress("analyzing", "正在分析文档...", 30)

# 最终删除进度文件
os.unlink(progress_file)
```

Node.js可以通过轮询进度文件来更新前端。

## 📊 性能优化

### 1. 保持Python进程运行

如果启动时间较长，可以保持Python进程运行，使用消息队列通信：

```python
# agent_server.py - 长期运行的Python服务
import zmq

context = zmq.Context()
socket = context.socket(zmq.REP)
socket.bind("tcp://*:5555")

while True:
    # 接收请求
    project_data = socket.recv_json()

    # 处理请求
    result = analyze(project_data)

    # 返回结果
    socket.send_json(result)
```

```javascript
// Node.js客户端
const zmq = require('zeromq');

async function runAnalysis(projectData) {
    const sock = new zmq.Req();
    sock.connect('tcp://127.0.0.1:5555');

    await sock.send(projectData);
    const result = await sock.recv();

    return result;
}
```

### 2. 使用进程池

对于高并发场景，可以使用进程池：

```python
from multiprocessing import Pool

def analyze_wrapper(project_data):
    agent = RequirementAnalysisAgent()
    return agent.execute(project_data)

if __name__ == '__main__':
    pool = Pool(processes=4)
    results = pool.map(analyze_wrapper, project_data_list)
    print(json.dumps(results))
```

## ✅ 验证清单

- [ ] Python脚本可以独立运行
- [ ] 接收JSON参数
- [ ] 返回JSON结果
- [ ] 错误时返回错误信息
- [ ] Node.js能成功调用
- [ ] 前端能正确显示结果
- [ ] 输出质量与原版本一致

## 🆘 常见问题

### Q: Python依赖库怎么办？

A: 在backend目录创建 `requirements.txt`：
```bash
cd backend
pip freeze > requirements.txt
```

### Q: 如何传递大文件？

A: 不要通过命令行传递文件内容，而是：
1. 前端上传文件到后端（`/api/upload`）
2. 后端保存文件到临时目录
3. 将文件路径传给Python Agent
4. Python Agent读取文件处理

### Q: 执行时间太长怎么办？

A: 实现异步任务队列：
1. 前端提交请求后立即返回task_id
2. 后端在后台执行Agent
3. 前端轮询 `/api/task-status/{task_id}`
4. 完成后返回结果

## 📞 需要帮助？

如果遇到问题，请提供：
1. 错误信息
2. Python脚本代码片段
3. Node.js控制台输出
4. 期望的输出格式
