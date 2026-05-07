# 所有Agent统一修复计划

## 已完成的修复 ✅

### 1. requirement_analysis.py ✅
- [x] DeepSeek自动映射
- [x] 改用stdin传输数据
- [x] Unicode字符清理
- [x] server.js改用stdin

### 2. solution_design.py ✅
- [x] DeepSeek自动映射
- [x] 改用stdin传输数据
- [x] Unicode字符清理
- [x] server.js改用stdin

### 3. server.js ✅
- [x] 所有4个Agent调用都改用stdin
  - runSolutionDesign
  - runOutlineGeneration
  - runDetailWriting
  - runPPTGeneration

### 4. 其他Agent的DeepSeek映射 ✅
- [x] outline_generation.py
- [x] detail_writing.py
- [x] ppt_generation.py

---

## 待完成的修复 ⏳

### 需要为以下Agent添加stdin和Unicode清理：

#### 1. outline_generation.py
- [ ] 添加UTF-8编码设置
- [ ] 改用stdin读取数据
- [ ] 添加Unicode清理函数

#### 2. detail_writing.py
- [ ] 添加UTF-8编码设置
- [ ] 改用stdin读取数据
- [ ] 添加Unicode清理函数

#### 3. ppt_generation.py
- [ ] 添加UTF-8编码设置
- [ ] 改用stdin读取数据
- [ ] 添加Unicode清理函数

---

## 修复模板（通用）

### 修复内容

在每个Agent的main()函数开头添加：

```python
def main():
    """主函数"""
    # 设置UTF-8编码输出
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

    try:
        # 从stdin读取项目数据（避免命令行参数过长导致栈溢出）
        stdin_data = sys.stdin.read()
        if not stdin_data:
            result = {
                'success': False,
                'error': '没有从stdin接收到数据'
            }
            print(json.dumps(result, ensure_ascii=False))
            sys.exit(1)

        # 清理无效的Unicode代理对（surrogate pairs）
        import re
        stdin_data = re.sub(r'[\udc00-\udfff]', '', stdin_data)
        project_data = json.loads(stdin_data)

        # 清理所有字符串中的无效Unicode字符
        def clean_unicode(obj):
            if isinstance(obj, str):
                return obj.encode('utf-8', errors='ignore').decode('utf-8')
            elif isinstance(obj, dict):
                return {k: clean_unicode(v) for k, v in obj.items()}
            elif isinstance(obj, list):
                return [clean_unicode(item) for item in obj]
            return obj

        project_data = clean_unicode(project_data)

        # 继续原有逻辑...
```

---

## 状态

- **后端服务器**: 需要重启以应用所有修复
- **前端**: 无需修改
- **配置**: DeepSeek已配置并测试成功

---

## 下一步

1. 为剩余3个Agent应用stdin+Unicode修复
2. 重启后端服务器
3. 测试所有Agent

---

**创建时间**: 2025-01-30
**状态**: 部分完成
