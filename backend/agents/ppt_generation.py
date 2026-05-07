"""
PPT生成Agent - 完整版
功能：基于方案内容，生成PPT大纲和内容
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

# 导入提示词管理器
from prompt_manager import get_prompt_manager

raw_provider = os.getenv('AI_PROVIDER', 'glm')
# DeepSeek使用OpenAI兼容接口，自动映射
AI_CONFIG = {
    'provider': 'openai' if raw_provider == 'deepseek' else raw_provider,
    'api_key': os.getenv('AI_API_KEY', ''),
    'base_url': os.getenv('AI_BASE_URL', ''),
    'model': os.getenv('AI_MODEL', '')
}

def log(message):
    timestamp = datetime.now().strftime('%H:%M:%S')
    print(f"[{timestamp}] {message}", file=sys.stderr, flush=True)

def call_ai_api(prompt):
    """调用AI API（使用队列确保串行执行）"""
    provider = AI_CONFIG['provider']
    api_key = AI_CONFIG['api_key']
    base_url = AI_CONFIG['base_url']
    model = AI_CONFIG['model']

    # GLM Anthropic兼容接口需要特殊处理
    if provider == 'glmAnthropic':
        return call_glm_anthropic_api(prompt, model, api_key, base_url)

    url = f"{base_url}/chat/completions"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }
    payload = {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 16384
    }

    # 使用队列确保串行执行
    def api_task():
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=300)
            if response.status_code != 200:
                raise Exception(f"API错误: {response.status_code}")
            return response.json()['choices'][0]['message']['content']
        except Exception as e:
            raise Exception(f"API请求失败: {str(e)}")

    # 通过队列执行任务
    return api_queue.enqueue(api_task, task_name="GLM API调用")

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
    if 'glm-4.7' in model.lower() or 'glm47' in model.lower():
        max_tokens = 131072
    else:
        max_tokens = 16384

    payload = {
        "model": model,
        "max_tokens": max_tokens,
        "temperature": 0.7,
        "top_p": 0.9,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    def api_task():
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=300)
            if response.status_code != 200:
                error_detail = response.text
                raise Exception(f"API错误: {response.status_code} - {error_detail}")

            result = response.json()
            return result['content'][0]['text']
        except Exception as e:
            raise Exception(f"GLM Anthropic API请求失败: {str(e)}")

    # 通过队列执行任务
    return api_queue.enqueue(api_task, task_name="GLM Anthropic API调用")

def build_ppt_prompt(project_data):
    """构建PPT生成提示词（使用prompt_manager读取agent_ppt_generation.md）"""

    log("[提示词管理] 构建PPT生成提示词")

    # 获取提示词管理器
    prompt_manager = get_prompt_manager()

    # 构建上下文数据（使用prompt_manager兼容的字段名）
    solution_design = project_data.get('solutionDesign', '')
    document_content = project_data.get('documentContent', '')

    # 优先使用 solutionDesign，如果没有则使用 documentContent
    final_solution_content = solution_design or document_content or ''

    context_data = {
        'project_name': project_data.get('name', '智慧城市项目'),
        'scenario_type': project_data.get('scenarioType', '智慧园区'),
        'merged_analysis_content': final_solution_content,  # 文档分析结果
        'solution_strategy': project_data.get('solutionStrategy', ''),  # 用户方案解决对策（如果有）
        'budget': project_data.get('budget', ''),
        'location': project_data.get('location', ''),
        'timeline': project_data.get('timeline', ''),
        'stakeholders': project_data.get('stakeholders', '')
    }

    # 使用prompt_manager构建完整提示词（包含agent_ppt_generation.md中的规则）
    base_prompt = prompt_manager.build_full_prompt(
        agent_name='ppt_generation',
        context_data=context_data,
        include_global_rules=True,
        compact=False  # GLM-4.7 不需要精简
    )

    # 添加详细的PPT格式要求和输出说明
    format_requirements = """

## PPT页面格式要求

请按照以下格式生成每一页PPT的内容：

```
第1页：[页面标题]
- 内容要点1
- 内容要点2
- 内容要点3

第2页：[页面标题]
- 内容要点1
- 内容要点2
...

第N页：[页面标题]
- 内容要点1
- 内容要点2
```

**重要说明**：
1. 每页必须以"第X页："开头（X是页码）
2. 页面标题要简洁有力，体现核心观点
3. 每页包含3-5个要点，以"- "开头
4. **特别重要**：如果某个页面建议使用图表展示或增加图片，请明确标注：
   - [建议图表：柱状图/饼图/折线图] 并提供合理的数据
   - [建议图片：xxx场景图/示意图]
   - 系统会根据这些建议生成相应的图表或图片占位符
5. 内容要精炼，避免冗长描述
6. 突出核心观点和数据

## 输出要求

请直接生成PPT页面内容，不需要额外的解释或总结。
"""

    # 组合完整的 prompt
    full_prompt = base_prompt + format_requirements

    log(f"[提示词管理] 完整Prompt长度: {len(full_prompt)} 字符")

    return full_prompt

def main():
    try:
        # 从stdin读取JSON数据（兼容命令行参数模式）
        if len(sys.argv) > 1 and sys.argv[1]:
            # 命令行参数模式（向后兼容）
            project_data = json.loads(sys.argv[1])
        else:
            # stdin模式（新方式）
            input_data = sys.stdin.read()
            if not input_data:
                result = {'success': False, 'error': '未接收到项目数据'}
                print(json.dumps(result, ensure_ascii=False))
                sys.exit(1)

            # 尝试解析JSON，如果失败则尝试清理特殊字符后重试
            try:
                project_data = json.loads(input_data)
            except json.JSONDecodeError as e:
                log(f"[PPT] JSON解析失败，尝试清理特殊字符...")
                log(f"[PPT] 错误位置: {e.pos}, 错误信息: {e.msg}")
                # 清理常见的有问题的字符模式
                import re

                # 方法1: 移除控制字符（除了换行、制表符、回车）
                cleaned_data = re.sub(r'[\x00-\x08\x0B-\x0C\x0E-\x1F]', '', input_data)

                # 方法2: 修复未转义的换行符在JSON字符串中
                # 首先尝试简单的双引号修复
                try:
                    # 使用更宽松的JSON解析器
                    import json5
                    project_data = json5.loads(cleaned_data)
                    log(f"[PPT] ✅ 使用json5解析成功")
                except ImportError:
                    # 如果json5不可用，尝试更激进的清理
                    # 替换未转义的换行符
                    cleaned_data = cleaned_data.replace('\n', '\\n').replace('\r', '\\r')
                    # 修复可能的未转义引号（简单启发式）
                    # 注意：这是最后手段，可能破坏某些合法内容
                    project_data = json.loads(cleaned_data)
                    log(f"[PPT] ✅ 清理后解析成功")

        log(f"[PPT生成] 开始处理项目: {project_data.get('name', '未知')}")

        log(f"[PPT] Step 1/2: 构建PPT生成提示词...")
        prompt = build_ppt_prompt(project_data)
        log(f"[PPT] Step 1/2: ✅ 提示词长度: {len(prompt)} 字符")

        log(f"[PPT] Step 2/2: 调用AI模型生成...")
        ai_response = call_ai_api(prompt)
        log(f"[PPT] Step 2/2: ✅ AI响应完成")

        result = {
            'success': True,
            'pptContent': ai_response,
            'metadata': {
                'projectName': project_data.get('name'),
                'contentLength': len(ai_response),
                'timestamp': datetime.now().isoformat()
            }
        }

        print(json.dumps(result, ensure_ascii=False, indent=2))

    except Exception as e:
        log(f"[PPT] ❌ 错误: {str(e)}")
        result = {'success': False, 'error': str(e)}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()
