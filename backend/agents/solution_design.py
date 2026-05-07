"""
方案设计Agent - 完整版（GLM-4.7优化）
功能：基于需求分析结果，生成5层架构设计和应用系统方案
优化：移除分组生成策略，利用GLM-4.7的200K上下文一次性生成完整方案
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
from context_manager import get_context_manager

# 导入提示词管理器
from prompt_manager import get_prompt_manager

# ==================== 配置区域 ====================

# AI API配置
raw_provider = os.getenv('AI_PROVIDER', 'glm')
# DeepSeek使用OpenAI兼容接口，自动映射
AI_CONFIG = {
    'provider': 'openai' if raw_provider == 'deepseek' else raw_provider,
    'api_key': os.getenv('AI_API_KEY', ''),
    'base_url': os.getenv('AI_BASE_URL', ''),
    'model': os.getenv('AI_MODEL', '')
}

# ==================== 日志函数 ====================

def log(message):
    """输出日志到stderr，避免污染JSON输出"""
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
    log(f"[AI API] Prompt长度: {len(prompt)} 字符")

    # 使用队列确保串行执行
    def api_task():
        if provider == 'glm':
            return call_glm_api(prompt, model, api_key, base_url)
        elif provider == 'glmAnthropic':
            return call_glm_anthropic_api(prompt, model, api_key, base_url)
        elif provider == 'claude':
            return call_claude_api(prompt, model, api_key, base_url)
        elif provider == 'openai':
            return call_openai_api(prompt, model, api_key, base_url)
        else:
            raise Exception(f"不支持的AI提供商: {provider}")

    # 通过队列执行任务（传递模型名称以实现动态QPS限制）
    return api_queue.enqueue(api_task, task_name=f"{provider.upper()} API调用", model=model)

def call_glm_api(prompt, model, api_key, base_url):
    """调用智谱GLM API"""
    if not api_key:
        raise Exception("API Key未配置")

    url = f"{base_url}/chat/completions"

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    # 根据模型设置max_tokens
    if 'glm-4.7' in model.lower() or 'glm47' in model.lower():
        max_tokens = 131072  # GLM-4.7: 128K输出
        log(f"[GLM API] 检测到 GLM-4.7 模型（200K上下文，128K输出），使用 max_tokens={max_tokens}")
    elif 'glm-4-plus' in model.lower() or 'glm-4-0520' in model.lower():
        max_tokens = 131072  # GLM-4-Plus: 128K输出
        log(f"[GLM API] 检测到 {model} 模型，使用 max_tokens={max_tokens}")
    elif 'glm-4-flash' in model.lower():
        max_tokens = 128000  # GLM-4-Flash: 128K输出
        log(f"[GLM API] 检测到 GLM-4-Flash 模型，使用 max_tokens={max_tokens}")
    else:
        max_tokens = 8192  # 默认8K
        log(f"[GLM API] 使用默认配置，max_tokens={max_tokens}")

    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": max_tokens,
        "temperature": 0.7
    }

    log(f"[GLM API] 发送请求到: {url}")
    log(f"[GLM API] 模型: {model}")

    start_time = time.time()

    try:
        # GLM-4.7 一次性生成大量内容需要更长时间，设置为300秒（5分钟）
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed_time = time.time() - start_time
        log(f"[GLM API] 响应时间: {elapsed_time:.2f}秒")
        log(f"[GLM API] 状态码: {response.status_code}")

        if response.status_code != 200:
            raise Exception(f"GLM API错误 (状态码 {response.status_code}): {response.text}")

        data = response.json()
        result = data['choices'][0]['message']['content']
        log(f"[GLM API] 返回内容长度: {len(result)} 字符")

        return result

    except requests.exceptions.Timeout:
        raise Exception(f"GLM API请求超时（300秒）")
    except Exception as e:
        raise Exception(f"GLM API请求失败: {str(e)}")

def call_glm_anthropic_api(prompt, model, api_key, base_url):
    """调用智谱GLM的Anthropic兼容API"""
    if not api_key:
        raise Exception("API Key未配置")

    url = f"{base_url}/v1/messages"

    headers = {
        "Content-Type": "application/json",
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01"
    }

    # 根据模型设置max_tokens
    if 'glm-4.7' in model.lower():
        max_tokens = 131072
        log(f"[GLM Anthropic API] 检测到 GLM-4.7 模型，使用 max_tokens={max_tokens}")
    else:
        max_tokens = 8192
        log(f"[GLM Anthropic API] 使用默认配置，max_tokens={max_tokens}")

    payload = {
        "model": model,
        "max_tokens": max_tokens,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    log(f"[GLM Anthropic API] 发送请求到: {url}")

    start_time = time.time()

    try:
        # GLM-4.7 一次性生成大量内容需要更长时间，设置为300秒（5分钟）
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed_time = time.time() - start_time
        log(f"[GLM Anthropic API] 响应时间: {elapsed_time:.2f}秒")
        log(f"[GLM Anthropic API] 状态码: {response.status_code}")

        if response.status_code != 200:
            raise Exception(f"GLM Anthropic API错误 (状态码 {response.status_code}): {response.text}")

        data = response.json()
        result = data['content'][0]['text']
        log(f"[GLM Anthropic API] 返回内容长度: {len(result)} 字符")

        return result

    except requests.exceptions.Timeout:
        raise Exception(f"GLM Anthropic API请求超时（300秒）")
    except Exception as e:
        raise Exception(f"GLM Anthropic API请求失败: {str(e)}")

def call_claude_api(prompt, model, api_key, base_url):
    """调用Anthropic Claude API"""
    if not api_key:
        raise Exception("API Key未配置")

    url = f"{base_url}/v1/messages"

    headers = {
        "Content-Type": "application/json",
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01"
    }

    payload = {
        "model": model,
        "max_tokens": 8192,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    log(f"[Claude API] 发送请求到: {url}")

    start_time = time.time()

    try:
        # GLM-4.7 一次性生成大量内容需要更长时间，设置为300秒（5分钟）
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed_time = time.time() - start_time
        log(f"[Claude API] 响应时间: {elapsed_time:.2f}秒")
        log(f"[Claude API] 状态码: {response.status_code}")

        if response.status_code != 200:
            raise Exception(f"Claude API错误 (状态码 {response.status_code}): {response.text}")

        data = response.json()
        result = data['content'][0]['text']
        log(f"[Claude API] 返回内容长度: {len(result)} 字符")

        return result

    except requests.exceptions.Timeout:
        raise Exception(f"Claude API请求超时（300秒）")
    except Exception as e:
        raise Exception(f"Claude API请求失败: {str(e)}")

def call_openai_api(prompt, model, api_key, base_url):
    """调用OpenAI兼容API（包括DeepSeek）"""
    if not api_key:
        raise Exception("API Key未配置")

    url = f"{base_url}/chat/completions"

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": 16384,
        "temperature": 0.7
    }

    log(f"[OpenAI API] 发送请求到: {url}")
    log(f"[OpenAI API] 模型: {model}")

    start_time = time.time()

    try:
        # GLM-4.7 一次性生成大量内容需要更长时间，设置为300秒（5分钟）
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed_time = time.time() - start_time
        log(f"[OpenAI API] 响应时间: {elapsed_time:.2f}秒")
        log(f"[OpenAI API] 状态码: {response.status_code}")

        if response.status_code != 200:
            raise Exception(f"OpenAI API错误 (状态码 {response.status_code}): {response.text}")

        data = response.json()
        result = data['choices'][0]['message']['content']
        log(f"[OpenAI API] 返回内容长度: {len(result)} 字符")

        return result

    except requests.exceptions.Timeout:
        raise Exception(f"OpenAI API请求超时（300秒）")
    except Exception as e:
        raise Exception(f"OpenAI API请求失败: {str(e)}")

# ==================== 提示词构建 ====================

def build_base_context(project_data):
    """构建基础上下文"""

    log("[上下文管理] 构建方案设计上下文")

    # 使用上下文管理器获取基础信息（传入模型名称以实现动态适配）
    model = AI_CONFIG.get('model', '')
    context_mgr = get_context_manager(model_name=model)
    context = context_mgr.build_context_for_agent('solution_design', project_data)

    # 构建完整的上下文数据字典，包含所有重要信息
    context_data = {
        'project_name': context.get('project_name', project_data.get('name', '智慧城市项目')),
        'scenario_type': context.get('scenario_type', project_data.get('scenarioType', '智慧园区')),
        'budget': context.get('budget', project_data.get('budget', '未提供')),
        'location': project_data.get('location', ''),
        'timeline': context.get('timeline', project_data.get('timeline', '')),
        'stakeholders': context.get('stakeholders', project_data.get('stakeholders', '')),
        'solution_strategy': context.get('solution_strategy', project_data.get('solutionStrategy', '')),
        # 使用完整的上下文管理器返回的摘要（已经根据模型能力优化）
        'requirement_summary': context.get('requirement_summary', ''),
        'web_search_results': project_data.get('webSearchResults', '')
    }

    # 记录关键数据长度
    if 'requirement_summary' in context:
        log(f"[上下文管理] 需求摘要长度: {len(context['requirement_summary'])} 字符")

    return context_data

def build_solution_design_prompt(project_data):
    """构建完整的方案设计提示词（一次性生成所有章节）"""

    log("[提示词管理] 构建完整方案设计提示词")

    # 获取提示词管理器
    prompt_manager = get_prompt_manager()

    # 构建基础上下文
    context_data = build_base_context(project_data)
    
    # 确保包含 mergedAnalysisContent
    if 'mergedAnalysisContent' in project_data:
        context_data['merged_analysis_content'] = project_data['mergedAnalysisContent']

    # 使用完整版提示词（不精简）
    base_prompt = prompt_manager.build_full_prompt(
        agent_name='solution_design',
        context_data=context_data,
        include_global_rules=True,
        compact=False  # GLM-4.7 不需要精简
    )

    # 明确指定输出格式的任务说明
    full_task = """

## 当前任务

请严格按照以下Markdown格式输出完整的智慧园区项目方案设计：

```markdown
# 智慧园区项目方案设计

## 一、总体架构设计

### 1.1 设计原则
（展开说明）

### 1.2 五层架构设计
（展开说明）

## 二、万物互联引擎核心平台设计

### 2.1 IoT统一接入平台
（展开说明）

### 2.2 轻量级数据中台
（展开说明）

### 2.3 轻量级业务中台
（展开说明）

## 三、核心应用系统设计

### 3.1 智慧安防系统
（展开说明）

### 3.2 智慧交通系统
（展开说明）

### 3.3 智慧能源管理系统
（展开说明）

### 3.4 智慧环境监测系统
（展开说明）

### 3.5 智慧公共服务系统
（展开说明）

## 四、技术选型建议

### 4.1 前端技术栈
（展开说明）

### 4.2 后端技术栈
（展开说明）

### 4.3 数据库选型
（展开说明）

## 五、投资结构分析

### 5.1 总投资估算
（展开说明）

### 5.2 各系统投资占比
（展开说明）

## 六、核心技术融合点总结

### 6.1 跨系统融合点
（展开说明）

### 6.2 数据融合方案
（展开说明）

## 七、方案总结
（展开说明）
```

**重要提示**：
1. 必须严格按照上述Markdown标题格式输出
2. 每个章节都要详细展开，不要省略
3. 确保章节标题完全匹配："## 一、总体架构设计"、"## 二、万物互联引擎核心平台设计"等

现在开始撰写：
"""


    # 组合完整的 prompt
    full_prompt = base_prompt + full_task

    log(f"[提示词管理] 完整Prompt长度: {len(full_prompt)} 字符")

    return full_prompt

# ==================== 主函数 ====================

def main():
    """主函数"""

    try:
        log("=" * 60)
        log("[方案设计] Agent启动")
        log("=" * 60)

        # 从stdin读取projectData
        stdin_data = ""
        for line in sys.stdin:
            stdin_data += line

        if not stdin_data.strip():
            result = {
                'success': False,
                'error': '没有从stdin接收到数据'
            }
            print(json.dumps(result, ensure_ascii=False))
            sys.exit(1)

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

        # ========== 数据跟踪：打印 projectData 关键字段 ==========
        log("=" * 60)
        log("[数据跟踪] projectData 关键字段内容:")
        log("=" * 60)
        log(f"  name: {project_data.get('name', '未提供')}")
        log(f"  scenarioType: {project_data.get('scenarioType', '未提供')}")
        log(f"  budget: {project_data.get('budget', '未提供')}")
        log(f"  location: {project_data.get('location', '未提供')}")
        log(f"  timeline: {project_data.get('timeline', '未提供')}")
        log(f"  stakeholders: {project_data.get('stakeholders', '未提供')}")
        log(f"  apiProvider: {project_data.get('apiProvider', '未提供')}")
        log(f"  baseUrl: {project_data.get('baseUrl', '未提供')}")
        log(f"  model: {project_data.get('model', '未提供')}")

        # 打印 apiKey 长度（安全考虑不显示完整内容）
        api_key = project_data.get('apiKey', '')
        log(f"  apiKey: {'已配置' if api_key else '未配置'} (长度: {len(api_key) if api_key else 0})")

        # 打印 mergedAnalysisContent
        merged_content = project_data.get('mergedAnalysisContent', '')
        log(f"  mergedAnalysisContent: {len(merged_content)} 字符")
        if merged_content:
            preview = merged_content[:200]
            log(f"    前200字符预览: {preview}...")

        # 打印 requirementAnalysis
        requirement_analysis = project_data.get('requirementAnalysis', '')
        log(f"  requirementAnalysis: {len(requirement_analysis)} 字符")
        if requirement_analysis:
            preview = requirement_analysis[:200]
            log(f"    前200字符预览: {preview}...")

        # 打印 webSearchResults
        web_search = project_data.get('webSearchResults', '')
        log(f"  webSearchResults: {len(web_search)} 字符")
        if web_search:
            preview = web_search[:200]
            log(f"    前200字符预览: {preview}...")

        # 打印 solutionStrategy
        solution_strategy = project_data.get('solutionStrategy', '')
        log(f"  solutionStrategy: {len(solution_strategy)} 字符")
        if solution_strategy:
            preview = solution_strategy[:200]
            log(f"    前200字符预览: {preview}...")

        log("=" * 60)
        # ========== 数据跟踪结束 ==========

        log(f"[方案设计] 开始处理项目: {project_data.get('name', '未知')}")
        log(f"[方案设计] 使用一次性生成模式（利用GLM-4.7的大上下文能力）")

        # 构建完整的提示词
        log(f"[设计] Step 1/2: 构建完整方案设计提示词...")
        full_prompt = build_solution_design_prompt(project_data)
        log(f"[设计] Step 1/2: ✅ 提示词长度: {len(full_prompt)} 字符")

        # 调用AI生成完整方案
        log(f"[设计] Step 2/2: 调用AI模型生成完整方案...")
        log(f"[设计]   预计需要90-180秒，请耐心等待...")

        ai_response = call_ai_api(full_prompt)

        log(f"[设计] Step 2/2: ✅ AI响应完成")
        log(f"[设计] 响应总长度: {len(ai_response)} 字符")
        log(f"[设计] ======================================")

        log(f"[设计] AI响应前500字符: {ai_response[:500]}")
        log(f"[设计] AI响应后500字符: {ai_response[-500:]}")

        # 输出结果
        result = {
            'success': True,
            'solutionDesign': ai_response,
            'metadata': {
                'projectName': project_data.get('name'),
                'scenarioType': project_data.get('scenarioType'),
                'generationMode': 'single_pass',  # 一次性生成
                'responseLength': len(ai_response),
                'timestamp': datetime.now().isoformat()
            }
        }

        log(f"[设计] 准备输出JSON结果，总长度: {len(json.dumps(result, ensure_ascii=False, indent=2))} 字符")
        print(json.dumps(result, ensure_ascii=False, indent=2))
        log(f"[设计] ✅ JSON结果已输出到stdout")

    except Exception as e:
        log(f"[设计] ❌ 错误: {str(e)}")
        result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()
