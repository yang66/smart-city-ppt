#!/usr/bin/env python3
"""
通用AI生成脚本
功能：接收prompt，通过API队列调用AI模型，返回结果
用于：技术选型、资料收集分析等需要灵活prompt的场景
"""

import sys
import json
import os
import io
from api_queue import api_queue

# 修复Windows控制台编码问题：强制stdout使用UTF-8
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

# 支持的AI提供商
PROVIDERS = {
    'glm': {
        'base_url': 'https://open.bigmodel.cn/api/paas/v4',
        'endpoint': '/chat/completions'
    },
    'openai': {
        'base_url': 'https://api.openai.com/v1',
        'endpoint': '/chat/completions'
    },
    'claude': {
        'base_url': 'https://api.anthropic.com/v1',
        'endpoint': '/messages'
    }
}


def log(message):
    """输出日志到stderr"""
    print(message, file=sys.stderr, flush=True)


def load_config():
    """从环境变量加载API配置"""
    return {
        'provider': os.getenv('AI_PROVIDER', 'glm'),
        'api_key': os.getenv('AI_API_KEY', ''),
        'base_url': os.getenv('AI_BASE_URL', ''),
        'model': os.getenv('AI_MODEL', '')
    }


def build_request_data(provider, messages, model):
    """构建请求数据"""
    # 获取provider配置
    provider_config = PROVIDERS.get(provider, {})
    base_url = provider_config.get('base_url', '')

    # Claude和GLM Anthropic使用相同的格式
    if provider == 'claude' or provider == 'glmAnthropic':
        return {
            'url': f"{base_url}/messages",
            'headers': {
                'Content-Type': 'application/json',
                'x-api-key': os.getenv('AI_API_KEY', ''),
                'anthropic-version': '2023-06-01'
            },
            'body': {
                'model': model,
                'max_tokens': 8192,
                'messages': messages
            }
        }
    else:
        # OpenAI兼容格式（GLM、OpenAI、DeepSeek等）
        return {
            'url': f"{base_url}/chat/completions",
            'headers': {
                'Content-Type': 'application/json',
                'Authorization': f"Bearer {os.getenv('AI_API_KEY', '')}"
            },
            'body': {
                'model': model,
                'messages': messages,
                'max_tokens': 8192
            }
        }


def call_ai_api(prompt, config):
    """调用AI API"""
    import urllib.request
    import urllib.error

    provider = config['provider']
    model = config['model']

    log(f"[Generate] 调用AI API")
    log(f"  - Provider: {provider}")
    log(f"  - Model: {model}")
    log(f"  - Prompt长度: {len(prompt)} 字符")

    # 构建消息
    messages = [{'role': 'user', 'content': prompt}]

    # 构建请求数据
    request_data = build_request_data(provider, messages, model)

    try:
        # 如果环境变量中提供了完整的base_url，直接使用它
        env_base_url = os.getenv('AI_BASE_URL', '').rstrip('/')
        if env_base_url:
            # 环境变量提供了完整的基础URL，直接构建完整URL
            # 不需要再使用provider配置中的base_url
            provider = config['provider']
            if provider == 'claude' or provider == 'glmAnthropic':
                request_data['url'] = f"{env_base_url}/messages"
            else:
                request_data['url'] = f"{env_base_url}/chat/completions"

        log(f"  - URL: {request_data['url']}")

        # 通过队列调用API
        def api_task():
            req = urllib.request.Request(
                request_data['url'],
                data=json.dumps(request_data['body']).encode('utf-8'),
                headers=request_data['headers'],
                method='POST'
            )

            with urllib.request.urlopen(req, timeout=300) as response:
                response_data = json.loads(response.read().decode('utf-8'))

                # 解析响应
                if provider == 'claude' or provider == 'glmAnthropic':
                    return response_data['content'][0]['text']
                else:
                    return response_data['choices'][0]['message']['content']

        result = api_queue.enqueue(api_task, task_name="通用生成")

        log(f"[OK] [Generate] API调用成功")
        log(f"  - 结果长度: {len(result)} 字符")

        return result

    except urllib.error.HTTPError as e:
        error_msg = f"HTTP错误 {e.code}"
        try:
            error_data = json.loads(e.read().decode('utf-8'))
            error_msg += f": {error_data.get('error', {}).get('message', '未知错误')}"
        except:
            pass
        log(f"[ERROR] [Generate] {error_msg}")
        raise Exception(error_msg)
    except Exception as e:
        log(f"[ERROR] [Generate] API调用失败: {e}")
        raise


def main():
    """主函数"""
    log("[Generate] 通用生成脚本启动")

    # 从stdin读取输入数据
    try:
        input_data = json.loads(sys.stdin.read())
    except json.JSONDecodeError as e:
        # 只输出JSON到stdout
        print(json.dumps({
            'success': False,
            'error': f'输入数据JSON解析失败: {e}'
        }))
        sys.exit(0)  # 返回0，让服务器能够解析JSON响应

    # 提取prompt
    prompt = input_data.get('prompt', '')
    if not prompt:
        # 只输出JSON到stdout
        print(json.dumps({
            'success': False,
            'error': '缺少prompt参数'
        }))
        sys.exit(0)

    log(f"[Generate] Prompt已接收，长度: {len(prompt)} 字符")

    try:
        # 加载配置
        config = load_config()

        # 调用AI API
        result = call_ai_api(prompt, config)

        # 返回结果 - 只输出JSON到stdout
        print(json.dumps({
            'success': True,
            'result': result
        }, ensure_ascii=False))

        log("[Generate] 完成")

    except Exception as e:
        # 输出错误响应 - 只输出JSON到stdout
        print(json.dumps({
            'success': False,
            'error': str(e)
        }))
        sys.exit(0)  # 返回0，让服务器能够解析JSON响应


if __name__ == '__main__':
    main()
