"""
需求分析Agent - 使用三层架构的Prompt管理

这个Agent使用新的三层架构：
1. 全局核心规则（系统提示词）- 所有Agent共享
2. Agent专属规则（Agent专属提示词）- 需求分析Agent独有
3. 动态上下文（项目数据、文档分析等）- 运行时注入

这确保了输出质量与V3提示词版本一致。
"""

import sys
import json
import os
import requests
import time
from pathlib import Path
from datetime import datetime
import io

# 注意：Windows控制台编码由Node.js父进程处理，不再重包装stdout/stderr
# if sys.platform == 'win32':
#     sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
#     sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

# 导入提示词管理器
from prompt_manager import get_prompt_manager

# 导入API队列管理器
from api_queue import api_queue

# ==================== AI API配置 ====================

# AI API配置（从环境变量读取）
raw_provider = os.getenv('AI_PROVIDER', 'glm')
# DeepSeek使用OpenAI兼容接口，自动映射
AI_CONFIG = {
    'provider': 'openai' if raw_provider == 'deepseek' else raw_provider,
    'api_key': os.getenv('AI_API_KEY', ''),
    'base_url': os.getenv('AI_BASE_URL', 'https://open.bigmodel.cn/api/paas/v4'),
    'model': os.getenv('AI_MODEL', '')
}


def build_prompt(project_data):
    """
    构建完整的分析Prompt（三层架构）

    Args:
        project_data: 项目数据字典

    Returns:
        str: 完整的Prompt
    """
    # 获取提示词管理器
    prompt_manager = get_prompt_manager()

    # 构建上下文数据
    context_data = {
        "project_name": project_data.get('name', '未命名项目'),
        "scenario_type": project_data.get('scenarioType', '未知'),
        "budget": project_data.get('budget', '未提供'),
        "timeline": project_data.get('timeline', '未提供'),
        "stakeholders": project_data.get('stakeholders', '未提供'),
        "solution_strategy": project_data.get('solutionStrategy', ''),
    }

    # 添加地理位置（如果有）
    if 'location' in project_data:
        context_data['location'] = project_data['location']

    # 添加文档分析结果
    if project_data.get('mergedAnalysisContent'):
        merged_content = project_data['mergedAnalysisContent']
        context_data['merged_analysis_content'] = merged_content
        print(f"[数据完整性] ✅ 收到 mergedAnalysisContent：{len(merged_content)} 字符", file=sys.stderr)
        print(f"[数据完整性] 📋 前200字符预览：{merged_content[:200]}...", file=sys.stderr)
    elif project_data.get('fileAnalyses'):
        context_data['file_analyses'] = project_data['fileAnalyses']
        print(f"[数据完整性] ⚠️ 未收到mergedAnalysisContent，使用fileAnalyses", file=sys.stderr)

    # 添加网络搜索结果（如果有）
    if project_data.get('webSearchResults'):
        context_data['web_search_results'] = project_data['webSearchResults']

    # 使用三层架构构建完整Prompt
    full_prompt = prompt_manager.build_full_prompt(
        agent_name="requirement_analysis",
        context_data=context_data,
        include_global_rules=True  # 包含全局核心规则
    )

    return full_prompt


def call_ai_api(prompt):
    """
    调用AI API（真实实现，使用队列确保串行执行）

    支持的AI提供商：
    - GLM (智谱AI)
    - Claude (Anthropic)
    - OpenAI (兼容接口)

    Args:
        prompt: 发送给AI的Prompt

    Returns:
        str: AI的响应
    """
    provider = AI_CONFIG['provider']
    api_key = AI_CONFIG['api_key']
    base_url = AI_CONFIG['base_url']
    model = AI_CONFIG['model']

    print(f"[AI API] 调用 {provider} 模型: {model}", file=sys.stderr)
    print(f"[AI API] Prompt长度: {len(prompt)} 字符", file=sys.stderr)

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

    # 通过队列执行任务
    return api_queue.enqueue(api_task, task_name=f"{provider.upper()} API调用")


def call_glm_api(prompt, model, api_key, base_url):
    """调用智谱GLM API（由队列控制请求间隔，无需内部重试）"""
    if not api_key:
        raise Exception("API Key未配置，请设置 AI_API_KEY 环境变量")

    url = f"{base_url}/chat/completions"

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    # 根据不同模型动态调整 max_tokens
    # glm-4-flash: 免费模型，最大输出 8K tokens
    # glm-4-plus / glm-4-0520: 付费模型，最大输出 32K tokens
    # glm-4.7: 最新模型，200K上下文，128K输出
    if model == 'glm-4-flash':
        max_tokens = 8192
        print(f"[GLM API] 检测到 glm-4-flash 模型，使用 max_tokens={max_tokens}", file=sys.stderr)
    elif 'glm-4.7' in model or 'glm47' in model:
        max_tokens = 131072  # GLM-4.7 最大输出 128K tokens
        print(f"[GLM API] 检测到 GLM-4.7 模型（200K上下文，128K输出），使用 max_tokens={max_tokens}", file=sys.stderr)
    elif 'glm-4-plus' in model or 'glm-4-0520' in model:
        max_tokens = 32768
        print(f"[GLM API] 检测到 {model} 模型，使用 max_tokens={max_tokens}", file=sys.stderr)
    else:
        max_tokens = 16384  # 默认值
        print(f"[GLM API] 使用默认 max_tokens={max_tokens}", file=sys.stderr)

    # 优化参数以提高输出质量
    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": max_tokens,
        "temperature": 0.7,  # 适中的创造性
        "top_p": 0.9,        # 核心采样
        "stream": False
    }

    print(f"[GLM API] 发送请求到: {url}", file=sys.stderr)
    print(f"[GLM API] 模型: {model}", file=sys.stderr)

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        print(f"[GLM API] 响应时间: {elapsed:.2f}秒", file=sys.stderr)
        print(f"[GLM API] 状态码: {response.status_code}", file=sys.stderr)

        # 处理错误
        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"GLM API错误 (状态码 {response.status_code}): {error_msg}")

        data = response.json()

        if 'choices' not in data or len(data['choices']) == 0:
            raise Exception("GLM API返回空响应")

        result = data['choices'][0]['message']['content']
        print(f"[GLM API] 返回内容长度: {len(result)} 字符", file=sys.stderr)

        return result

    except requests.exceptions.Timeout:
        raise Exception("GLM API请求超时（超过5分钟），请检查网络连接或稍后重试")
    except requests.exceptions.RequestException as e:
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
        print(f"[GLM Anthropic API] 检测到 GLM-4.7 模型（200K上下文，128K输出），使用 max_tokens={max_tokens}", file=sys.stderr)
    else:
        max_tokens = 16384  # 默认 16K
        print(f"[GLM Anthropic API] 使用默认 max_tokens={max_tokens}", file=sys.stderr)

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

    print(f"[GLM Anthropic API] 发送请求到: {url}", file=sys.stderr)
    print(f"[GLM Anthropic API] 模型: {model}", file=sys.stderr)

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        print(f"[GLM Anthropic API] 响应时间: {elapsed:.2f}秒", file=sys.stderr)
        print(f"[GLM Anthropic API] 状态码: {response.status_code}", file=sys.stderr)

        # 处理错误
        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"GLM Anthropic API错误 (状态码 {response.status_code}): {error_msg}")

        data = response.json()

        if 'content' not in data or len(data['content']) == 0:
            raise Exception("GLM Anthropic API返回空响应")

        result = data['content'][0]['text']
        print(f"[GLM Anthropic API] 返回内容长度: {len(result)} 字符", file=sys.stderr)

        return result

    except requests.exceptions.Timeout:
        raise Exception("GLM Anthropic API请求超时（超过5分钟），请检查网络连接或稍后重试")
    except requests.exceptions.RequestException as e:
        raise Exception(f"GLM Anthropic API请求失败: {str(e)}")


def call_claude_api(prompt, model, api_key, base_url):
    """调用Claude API (Anthropic)"""
    if not api_key:
        raise Exception("API Key未配置，请设置 AI_API_KEY 环境变量")

    url = f"{base_url}/v1/messages"

    headers = {
        "Content-Type": "application/json",
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01"
    }

    # 优化参数以提高输出质量
    payload = {
        "model": model,
        "max_tokens": 16384,  # 增加到16K以支持完整报告输出
        "temperature": 0.7,
        "top_p": 0.9,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    print(f"[Claude API] 发送请求到: {url}", file=sys.stderr)
    print(f"[Claude API] 模型: {model}", file=sys.stderr)

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        print(f"[Claude API] 响应时间: {elapsed:.2f}秒", file=sys.stderr)
        print(f"[Claude API] 状态码: {response.status_code}", file=sys.stderr)

        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"Claude API错误 (状态码 {response.status_code}): {error_msg}")

        data = response.json()

        if 'content' not in data or len(data['content']) == 0:
            raise Exception("Claude API返回空响应")

        result = data['content'][0]['text']
        print(f"[Claude API] 返回内容长度: {len(result)} 字符", file=sys.stderr)

        return result

    except requests.exceptions.Timeout:
        raise Exception("Claude API请求超时（超过5分钟），请检查网络连接或稍后重试")
    except requests.exceptions.RequestException as e:
        raise Exception(f"Claude API请求失败: {str(e)}")


def call_openai_api(prompt, model, api_key, base_url):
    """调用OpenAI兼容API (OpenAI/DeepSeek等)"""
    if not api_key:
        raise Exception("API Key未配置，请设置 AI_API_KEY 环境变量")

    url = f"{base_url}/chat/completions"

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    # 根据模型动态调整max_tokens
    # DeepSeek-chat通常限制在8K或16K
    # GLM-4.7 支持 200K 上下文和 128K 输出
    # 其他 GLM 模型支持 32K 输出
    if 'deepseek' in model.lower():
        max_tokens = 8192  # DeepSeek保守值
        print(f"[OpenAI API] 检测到DeepSeek模型，使用max_tokens={max_tokens}", file=sys.stderr)
    elif 'glm-4.7' in model.lower() or 'glm47' in model.lower():
        max_tokens = 131072  # GLM-4.7 最大输出 128K tokens
        print(f"[OpenAI API] 检测到 GLM-4.7 模型（200K上下文，128K输出），使用 max_tokens={max_tokens}", file=sys.stderr)
    elif 'glm' in model.lower():
        max_tokens = 32768  # 其他GLM模型支持 32K
        print(f"[OpenAI API] 检测到GLM模型，使用max_tokens={max_tokens}", file=sys.stderr)
    else:
        max_tokens = 16384  # 默认值
        print(f"[OpenAI API] 使用默认max_tokens={max_tokens}", file=sys.stderr)

    # 优化参数以提高输出质量
    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": max_tokens,
        "temperature": 0.7,
        "top_p": 0.9
    }

    print(f"[OpenAI API] 发送请求到: {url}", file=sys.stderr)
    print(f"[OpenAI API] 模型: {model}", file=sys.stderr)

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        print(f"[OpenAI API] 响应时间: {elapsed:.2f}秒", file=sys.stderr)
        print(f"[OpenAI API] 状态码: {response.status_code}", file=sys.stderr)

        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"OpenAI API错误 (状态码 {response.status_code}): {error_msg}")

        data = response.json()

        if 'choices' not in data or len(data['choices']) == 0:
            raise Exception("OpenAI API返回空响应")

        result = data['choices'][0]['message']['content']
        print(f"[OpenAI API] 返回内容长度: {len(result)} 字符", file=sys.stderr)

        return result

    except requests.exceptions.Timeout:
        raise Exception("OpenAI API请求超时（超过5分钟），请检查网络连接或稍后重试")
    except requests.exceptions.RequestException as e:
        raise Exception(f"OpenAI API请求失败: {str(e)}")


def parse_reports(raw_result):
    """
    解析AI返回的两份报告

    Args:
        raw_result: AI的原始输出

    Returns:
        dict: 包含report1和report2的字典
    """
    report1 = ""
    report2 = ""

    # 查找第二份报告的分隔符
    separator_patterns = [
        '===第二份报告：',
        '```第二份报告',
        '# 项目理解描述报告'
    ]

    for sep in separator_patterns:
        if sep in raw_result:
            parts = raw_result.split(sep, 1)
            report1 = parts[0].strip()
            report2 = parts[1].strip() if len(parts) > 1 else ""

            # 移除可能的标题前缀
            if report2.startswith('项目理解描述报告'):
                report2 = report2[len('项目理解描述报告'):].strip()
            elif report2.startswith('# 项目理解描述报告'):
                report2 = report2[len('# 项目理解描述报告'):].strip()

            break

    # 如果没找到分隔符，全部作为第一份报告
    if not report1:
        report1 = raw_result

    return {
        "rawResult": raw_result,
        "report1": report1,
        "report2": report2
    }


def main():
    """
    主函数
    """
    # 注意：Windows控制台编码由Node.js父进程处理，不再重包装stdout/stderr
    # # 设置UTF-8编码输出（Windows兼容）
    # import sys
    # import io
    # import codecs
    #
    # # 在Windows上确保使用UTF-8
    # if sys.platform == 'win32':
    #     # 尝试设置控制台代码页为UTF-8
    #     try:
    #         import locale
    #         import ctypes
    #         ctypes.windll.kernel32.SetConsoleCP(65001)
    #         ctypes.windll.kernel32.SetConsoleOutputCP(65001)
    #     except:
    #         pass
    #
    # # 重新配置stdout和stderr使用UTF-8
    # sys.stdout = io.TextIOWrapper(
    #     sys.stdout.buffer,
    #     encoding='utf-8',
    #     errors='replace',
    #     line_buffering=True
    # )
    # sys.stderr = io.TextIOWrapper(
    #     sys.stderr.buffer,
    #     encoding='utf-8',
    #     errors='replace',
    #     line_buffering=True
    # )

    try:
        # 从stdin读取项目数据（避免命令行参数过长导致栈溢出）
        if len(sys.argv) > 1 and sys.argv[1] == '--use-argv':
            # 兼容旧方式：从命令行参数读取
            if len(sys.argv) < 3:
                print("Usage: python requirement_analysis.py --use-argv '<project_data_json>'", file=sys.stderr)
                sys.exit(1)
            project_data = json.loads(sys.argv[2])
        else:
            # 新方式：从stdin读取（支持大数据）
            # 读取二进制数据并用UTF-8解码
            # 设置stdin为UTF-8编码
            if hasattr(sys.stdin, 'buffer'):
                stdin_data = sys.stdin.buffer.read().decode('utf-8')
            else:
                stdin_data = sys.stdin.read()

            if not stdin_data:
                print("错误: 没有从stdin接收到数据", file=sys.stderr)
                sys.exit(1)

            project_data = json.loads(stdin_data)

        # 清理所有字符串中的无效Unicode字符
        def clean_unicode(obj):
            if isinstance(obj, str):
                # 移除代理对和其他无效字符
                return obj.encode('utf-8', errors='ignore').decode('utf-8')
            elif isinstance(obj, dict):
                return {k: clean_unicode(v) for k, v in obj.items()}
            elif isinstance(obj, list):
                return [clean_unicode(item) for item in obj]
            return obj

        project_data = clean_unicode(project_data)

        print(f"🔍 [需求分析Agent] 开始分析", file=sys.stderr)
        print(f"   项目名称: {project_data.get('name')}", file=sys.stderr)
        print(f"   场景类型: {project_data.get('scenarioType')}", file=sys.stderr)

        # 显示使用的Prompt架构信息
        prompt_manager = get_prompt_manager()
        prompt_info = prompt_manager.get_prompt_info("requirement_analysis")

        print(f"📋 [三层架构] Prompt加载信息:", file=sys.stderr)
        print(f"   ├─ 全局核心规则: {prompt_info['global_rules']['size_kb']:.1f} KB",
              file=sys.stderr)
        print(f"   ├─ Agent专属规则: {prompt_info['agent_rules']['size_kb']:.1f} KB",
              file=sys.stderr)
        print(f"   └─ 上下文数据: 动态生成", file=sys.stderr)

        # 构建Prompt（三层架构）
        prompt = build_prompt(project_data)

        print(f"📝 [Prompt构建] 完整Prompt大小: {len(prompt)} 字符", file=sys.stderr)

        # 调用AI
        raw_result = call_ai_api(prompt)

        # 解析报告
        parsed = parse_reports(raw_result)

        # 添加成功标志
        parsed["success"] = True
        parsed["promptInfo"] = {
            "global_rules_size_kb": round(prompt_info['global_rules']['size_kb'], 1),
            "agent_rules_size_kb": round(prompt_info['agent_rules']['size_kb'], 1),
            "total_prompt_size": len(prompt)
        }

        # 输出结果
        print(json.dumps(parsed, ensure_ascii=False))

        print(f"✅ [需求分析Agent] 分析完成", file=sys.stderr)

    except Exception as e:
        import traceback
        error_result = {
            "success": False,
            "error": str(e),
            "traceback": traceback.format_exc(),
            "rawResult": f"错误: {str(e)}"
        }
        print(json.dumps(error_result, ensure_ascii=False))
        sys.exit(1)


if __name__ == "__main__":
    main()
