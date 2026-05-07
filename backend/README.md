# 后端服务 - 快速开始

## 🚀 快速启动

### 1. 安装依赖

```bash
cd backend
npm install
```

### 2. 启动服务器

```bash
npm start
```

或使用开发模式（自动重启）：

```bash
npm run dev
```

### 3. 验证运行

访问：http://localhost:4000/health

应该看到：
```json
{
  "status": "ok",
  "service": "Smart City Backend API",
  "timestamp": "2026-01-30T..."
}
```

## 📡 API接口

### 需求分析

**POST** `/api/requirement-analysis`

**请求体**：
```json
{
  "name": "项目名称",
  "scenarioType": "智慧园区",
  "budget": "1000万",
  "timeline": "12个月",
  "stakeholders": "投资方、运营方",
  "files": [...]
}
```

**响应**：
```json
{
  "success": true,
  "result": {
    "rawResult": "完整的分析内容...",
    "report1": "第一份报告",
    "report2": "第二份报告"
  }
}
```

### 方案设计

**POST** `/api/solution-design`

（格式同上）

## 🔧 集成您的Python Agent

### 步骤1：准备Python脚本

将您原有的Python Agent放到 `backend/agents/` 目录：

```
backend/
├── server.js
├── agents/
│   ├── requirement_analysis.py  ← 您的脚本
│   ├── solution_design.py
│   └── ...
```

### 步骤2：修改Python脚本接收参数

确保Python脚本可以接收JSON输入：

```python
# requirement_analysis.py
import sys
import json

def main():
    # 从命令行参数读取项目数据
    project_data = json.loads(sys.argv[1])

    # 您的分析逻辑
    result = analyze(project_data)

    # 输出JSON结果
    print(json.dumps(result))

if __name__ == '__main__':
    main()
```

### 步骤3：修改server.js调用Python

找到 `runRequirementAnalysis` 函数，取消注释实际实现部分：

```javascript
const python = spawn('python', ['agents/requirement_analysis.py', JSON.stringify(projectData)]);

let output = '';
python.stdout.on('data', (data) => {
    output += data.toString();
});

python.stderr.on('data', (data) => {
    console.error('Python错误:', data.toString());
});

python.on('close', (code) => {
    if (code === 0) {
        try {
            resolve(JSON.parse(output));
        } catch (e) {
            resolve({ rawResult: output });
        }
    } else {
        reject(new Error('Python脚本执行失败'));
    }
});
```

## 📊 当前状态

- ✅ Node.js服务器搭建完成
- ✅ API接口定义完成
- ⏳ 使用模拟数据（MVP阶段）
- ⏳ 待集成您的Python Agent

## 🎯 下一步

1. **测试MVP**：确保前后端能通信
2. **集成Python Agent**：替换模拟数据
3. **优化输出格式**：统一数据结构
4. **添加错误处理**：完善异常处理
5. **性能优化**：缓存、队列等

## 🐛 调试技巧

查看后端日志：
```bash
# 终端1：启动后端
cd backend
npm start

# 终端2：查看前端
cd frontend
python -m http.server 8080
```

测试API：
```bash
curl -X POST http://localhost:4000/api/requirement-analysis \
  -H "Content-Type: application/json" \
  -d '{"name":"测试项目","scenarioType":"智慧园区"}'
```
