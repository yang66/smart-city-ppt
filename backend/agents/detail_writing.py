"""
细节撰写Agent - 完整版
功能：基于大纲，撰写技术方案文档细节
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

    log(f"[AI API] 调用 {provider} 模型: {model}")

    # GLM Anthropic兼容接口需要特殊处理
    if provider == 'glmAnthropic':
        return call_glm_anthropic_api(prompt, model, api_key, base_url)

    # 使用队列确保串行执行
    def api_task():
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

        try:
            response = requests.post(url, headers=headers, json=payload, timeout=300)
            if response.status_code != 200:
                raise Exception(f"API错误: {response.status_code}")
            return response.json()['choices'][0]['message']['content']
        except Exception as e:
            raise Exception(f"API请求失败: {str(e)}")

    # 通过队列执行任务
    return api_queue.enqueue(api_task, task_name=f"{provider.upper()} API调用")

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

    def api_task():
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

    # 通过队列执行任务
    return api_queue.enqueue(api_task, task_name="GLM Anthropic API调用")

def build_writing_prompt(project_data):
    """构建撰写提示词（使用上下文管理器优化）"""

    # 使用上下文管理器获取优化的上下文
    log("[上下文管理] 使用ContextManager构建细节撰写上下文")
    context = context_manager.build_context_for_agent('detail_writing', project_data)

    project_name = context.get('project_name', '智慧城市项目')
    current_section = project_data.get('currentSection', '')

    # 从上下文获取摘要
    solution_summary = context.get('solution_summary', '')
    outline_summary = context.get('outline_summary', '')

    log(f"[上下文管理] 方案摘要长度: {len(solution_summary)} 字符")
    log(f"[上下文管理] 大纲摘要长度: {len(outline_summary)} 字符")

    prompt = f"""作为智慧城市方案撰写专家，请撰写技术方案文档：

## 项目名称
{project_name}

{f'''
## 方案设计摘要

{solution_summary}
''' if solution_summary else ''}

{f'''
## 大纲摘要

{outline_summary}
''' if outline_summary else ''}

{f'''
## 当前撰写章节

{current_section}

请针对该章节进行详细撰写。
''' if current_section else '''
## 撰写要求

请根据大纲，撰写完整的技术方案文档。每个章节都要详细、专业、可落地。
'''}

## 撰写要求

1. **内容详实**：每个要点都要展开论述，提供具体的方案和实施细节
2. **逻辑清晰**：结构严谨，层次分明，前后呼应
3. **专业准确**：使用专业术语，确保技术准确性
4. **可操作性强**：方案要具体可行，避免空泛描述
5. **数据支撑**：尽可能提供数据、指标、标准等量化内容
6. **图文并茂**：用表格、列表等形式增强可读性

请开始撰写。
"""

    return prompt

def main():
    try:
        # 从stdin读取项目数据（避免命令行参数过长导致栈溢出）
        if len(sys.argv) > 1 and sys.argv[1] == '--use-argv':
            # 兼容旧方式：从命令行参数读取
            if len(sys.argv) < 3:
                log("Usage: python detail_writing.py --use-argv '<project_data_json>'")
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

        log(f"[细节撰写] 开始处理项目: {project_data.get('name', '未知')}")

        log(f"[撰写] Step 1/2: 构建撰写提示词...")
        prompt = build_writing_prompt(project_data)
        log(f"[撰写] Step 1/2: ✅ 提示词长度: {len(prompt)} 字符")

        log(f"[撰写] Step 2/2: 调用AI模型撰写...")
        ai_response = call_ai_api(prompt)
        log(f"[撰写] Step 2/2: ✅ AI响应完成")

        result = {
            'success': True,
            'content': ai_response,
            'section': project_data.get('currentSection', '全文'),
            'metadata': {
                'contentLength': len(ai_response),
                'timestamp': datetime.now().isoformat()
            }
        }

        print(json.dumps(result, ensure_ascii=False, indent=2))

    except Exception as e:
        log(f"[撰写] ❌ 错误: {str(e)}")
        result = {'success': False, 'error': str(e)}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()
