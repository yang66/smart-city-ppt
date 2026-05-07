"""
大纲生成Agent - 完整版
功能：基于方案设计结果，生成技术方案文档大纲
"""

import sys
import json
import os
import requests
import time
from datetime import datetime
import io

# 修复Windows控制台编码问题：强制stdout使用UTF-8
if sys.platform == 'win32':
    # 在Windows上强制使用UTF-8编码
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
    # 设置环境变量
    os.environ['PYTHONIOENCODING'] = 'utf-8'

# 导入API队列管理器
from api_queue import api_queue

# 导入上下文管理器
from context_manager import context_manager

# ==================== 配置区域 ====================

raw_provider = os.getenv('AI_PROVIDER', 'glm')
# DeepSeek使用OpenAI兼容接口，自动映射
AI_CONFIG = {
    'provider': 'openai' if raw_provider == 'deepseek' else raw_provider,
    'api_key': os.getenv('AI_API_KEY', ''),
    'base_url': os.getenv('AI_BASE_URL', ''),
    'model': os.getenv('AI_MODEL', '')
}

def log(message):
    """输出日志"""
    timestamp = datetime.now().strftime('%H:%M:%S')
    print(f"[{timestamp}] {message}", file=sys.stderr, flush=True)

# ==================== AI API调用 ====================

def call_ai_api(prompt):
    """调用AI API（使用队列确保串行执行）"""
    provider = AI_CONFIG['provider']
    api_key = AI_CONFIG['api_key']
    base_url = AI_CONFIG['base_url']
    model = AI_CONFIG['model']

    log(f"[AI API] 调用 {provider} 模型: {model}")

    # 使用队列确保串行执行
    def api_task():
        if provider == 'glm':
            return call_glm_api(prompt, model, api_key, base_url)
        elif provider == 'glmAnthropic':
            return call_glm_anthropic_api(prompt, model, api_key, base_url)
        elif provider == 'claude':
            return call_claude_api(prompt, model, api_key, base_url)
        else:
            return call_openai_api(prompt, model, api_key, base_url)

    # 通过队列执行任务
    return api_queue.enqueue(api_task, task_name=f"{provider.upper()} API调用")

def call_glm_api(prompt, model, api_key, base_url):
    """调用GLM API"""
    url = f"{base_url}/chat/completions"

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    payload = {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 16384  # 增加到16K
    }

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        if response.status_code != 200:
            raise Exception(f"GLM API错误: {response.status_code}")

        data = response.json()
        return data['choices'][0]['message']['content']
    except Exception as e:
        raise Exception(f"GLM API请求失败: {str(e)}")

def call_glm_anthropic_api(prompt, model, api_key, base_url):
    """调用智谱GLM Anthropic兼容API（使用Anthropic格式）"""
    if not api_key:
        raise Exception("API Key未配置，请设置 AI_API_KEY 环境变量")

    url = f"{base_url}/v1/messages"

    headers = {
        "Content-Type": "application/json",
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01"
    }

    # 根据模型动态调整max_tokens
    # GLM-4.7 支持 200K 上下文和 128K 输出
    if 'glm-4.7' in model.lower() or 'glm47' in model.lower():
        max_tokens = 131072  # GLM-4.7 最大输出 128K tokens
        log(f"[GLM Anthropic API] 检测到 GLM-4.7 模型（200K上下文，128K输出），使用 max_tokens={max_tokens}")
    else:
        max_tokens = 16384  # 默认 16K
        log(f"[GLM Anthropic API] 使用默认 max_tokens={max_tokens}")

    # 优化参数以提高输出质量
    payload = {
        "model": model,
        "max_tokens": max_tokens,
        "temperature": 0.7,
        "top_p": 0.9,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        if response.status_code != 200:
            error_detail = response.text
            log(f"[GLM Anthropic API] 错误详情: {error_detail}")
            raise Exception(f"API错误: {response.status_code} - {error_detail}")

        result = response.json()
        return result['content'][0]['text']
    except Exception as e:
        raise Exception(f"GLM Anthropic API请求失败: {str(e)}")

def call_claude_api(prompt, model, api_key, base_url):
    """调用Claude API"""
    url = f"{base_url}/v1/messages"

    headers = {
        "Content-Type": "application/json",
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01"
    }

    payload = {
        "model": model,
        "max_tokens": 16384,  # 增加到16K
        "messages": [{"role": "user", "content": prompt}]
    }

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        if response.status_code != 200:
            raise Exception(f"Claude API错误: {response.status_code}")

        data = response.json()
        return data['content'][0]['text']
    except Exception as e:
        raise Exception(f"Claude API请求失败: {str(e)}")

def call_openai_api(prompt, model, api_key, base_url):
    """调用OpenAI API"""
    url = f"{base_url}/chat/completions"

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    payload = {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 16384  # 增加到16K
    }

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        if response.status_code != 200:
            raise Exception(f"OpenAI API错误: {response.status_code}")

        data = response.json()
        return data['choices'][0]['message']['content']
    except Exception as e:
        raise Exception(f"OpenAI API请求失败: {str(e)}")

# ==================== 提示词构建 ====================

def build_outline_prompt(project_data):
    """构建大纲生成提示词（使用上下文管理器优化）"""

    # 使用上下文管理器获取优化的上下文
    log("[上下文管理] 使用ContextManager构建大纲生成上下文")
    context = context_manager.build_context_for_agent('outline_generation', project_data)

    project_name = context.get('project_name', '智慧城市项目')
    scenario_type = context.get('scenario_type', '智慧园区')

    # 从上下文获取设计摘要
    design_summary = context.get('design_summary', '')

    log(f"[上下文管理] 设计摘要长度: {len(design_summary)} 字符")

    prompt = f"""作为智慧城市方案撰写专家，请基于以下信息生成详细的技术方案文档大纲：

## 项目信息
- **项目名称**：{project_name}
- **场景类型**：{scenario_type}

{f'''
## 方案设计摘要

{design_summary}
''' if design_summary else ''}

## 大纲生成要求

请生成一个完整的技术方案文档大纲，结构如下：

### 第一部分：文档概述（第1章）
1.1 编写目的
1.2 适用范围
1.3 术语定义
1.4 参考文档

### 第二部分：项目背景（第2章）
2.1 建设背景
  - 行业发展趋势
  - 政策支持情况
  - 技术发展现状

2.2 建设目标
  - 总体目标
  - 具体目标（量化）
  - 预期效益

2.3 建设意义
  - 业务价值
  - 经济价值
  - 社会价值

### 第三部分：需求分析（第3章）
3.1 业务需求分析
  - 现状分析
  - 问题分析
  - 需求描述

3.2 功能需求分析
  - 功能清单
  - 功能优先级
  - 功能详细说明

3.3 非功能需求分析
  - 性能需求
  - 安全需求
  - 可靠性需求
  - 可扩展性需求

3.4 用户需求分析
  - 用户角色
  - 用户场景
  - 用户痛点

### 第四部分：总体架构设计（第4章）
4.1 设计原则
  - 先进性
  - 可靠性
  - 安全性
  - 可扩展性
  - 易用性

4.2 总体架构
  - 五层架构设计
  - 架构说明
  - 技术选型

4.3 技术架构
  - 前端技术架构
  - 后端技术架构
  - 数据架构
  - 部署架构

4.4 集成架构
  - 系统间集成
  - 第三方系统集成
  - 数据交换

### 第五部分：详细设计（第5章）
5.1 子系统1设计（根据项目确定）
  5.1.1 系统概述
  5.1.2 功能设计
  5.1.3 接口设计
  5.1.4 数据设计

5.2 子系统2设计
  （同上结构）

5.3 子系统3设计
  （同上结构）

5.4 数据库设计
  - 概念设计
  - 逻辑设计
  - 物理设计
  - 数据字典

5.5 接口设计
  - 内部接口
  - 外部接口
  - API规范

### 第六部分：安全设计（第6章）
6.1 安全架构
  - 网络安全
  - 应用安全
  - 数据安全
  - 终端安全

6.2 安全机制
  - 认证授权
  - 访问控制
  - 数据加密
  - 审计日志

6.3 安全运维
  - 安全监控
  - 应急响应
  - 漏洞管理

### 第七部分：实施方案（第7章）
7.1 实施计划
  - 项目阶段划分
  - 时间计划
  - 里程碑节点

7.2 实施组织
  - 项目组织架构
  - 角色职责
  - 协作机制

7.3 实施方法
  - 开发方法
  - 测试方法
  - 部署方法
  - 上线策略

7.4 风险管理
  - 风险识别
  - 风险评估
  - 风险应对

### 第八部分：运维保障（第8章）
8.1 运维体系
  - 运维组织
  - 运维流程
  - 运维工具

8.2 监控告警
  - 监控指标
  - 告警策略
  - 告警处理

8.3 备份恢复
  - 备份策略
  - 恢复策略
  - 演练计划

8.4 应急预案
  - 应急场景
  - 应急流程
  - 应急资源

### 第九部分：培训与转移（第9章）
9.1 培训计划
  - 培训对象
  - 培训内容
  - 培训方式

9.2 知识转移
  - 文档交付
  - 系统交接
  - 技术支持

### 第十部分：附录（第10章）
10.1 名词解释
10.2 参考文档
10.3 相关标准

## 输出要求

1. **用Markdown格式输出**，使用# ## ###表示层级
2. **大纲详细到3级标题**，部分章节到4级
3. **结构清晰**，层次分明，逻辑连贯
4. **针对性强**，根据项目特点调整章节内容
5. **可操作性强**，每个章节都有明确的内容要求

请开始生成大纲。
"""

    return prompt

# ==================== 主函数 ====================

def main():
    """主函数"""
    try:
        # 从stdin读取项目数据（避免命令行参数过长导致栈溢出）
        if len(sys.argv) > 1 and sys.argv[1] == '--use-argv':
            # 兼容旧方式：从命令行参数读取
            if len(sys.argv) < 3:
                log("Usage: python outline_generation.py --use-argv '<project_data_json>'")
                sys.exit(1)
            project_data = json.loads(sys.argv[2])
        else:
            # 新方式：从stdin读取（支持大数据）
            if hasattr(sys.stdin, 'buffer'):
                stdin_data = sys.stdin.buffer.read().decode('utf-8')
            else:
                stdin_data = sys.stdin.read()

            if not stdin_data:
                log("错误: 没有从stdin接收到数据")
                sys.exit(1)

            project_data = json.loads(stdin_data)

        log(f"[大纲生成] 开始处理项目: {project_data.get('name', '未知')}")

        # Step 1: 构建提示词
        log(f"[大纲] Step 1/2: 构建大纲生成提示词...")
        prompt = build_outline_prompt(project_data)
        log(f"[大纲] Step 1/2: ✅ 提示词长度: {len(prompt)} 字符")

        # Step 2: 调用AI生成大纲
        log(f"[大纲] Step 2/2: 调用AI模型生成大纲...")
        ai_response = call_ai_api(prompt)
        log(f"[大纲] Step 2/2: ✅ AI响应完成")

        result = {
            'success': True,
            'outline': ai_response,
            'metadata': {
                'projectName': project_data.get('name'),
                'outlineLength': len(ai_response),
                'timestamp': datetime.now().isoformat()
            }
        }

        print(json.dumps(result, ensure_ascii=False, indent=2))

    except Exception as e:
        log(f"[大纲] ❌ 错误: {str(e)}")
        result = {'success': False, 'error': str(e)}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()
