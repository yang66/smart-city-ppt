"""
方案设计Agent - 完整版
功能：基于需求分析结果，生成5层架构设计和应用系统方案
"""

import sys
import json
import os
import requests
import time
from datetime import datetime

# 导入API队列管理器
from api_queue import api_queue

# 导入上下文管理器
from context_manager import context_manager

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

    # 根据不同模型动态调整 max_tokens
    # glm-4-flash: 免费模型，最大输出 8K tokens
    # glm-4-plus / glm-4-0520: 付费模型，最大输出 32K tokens
    # glm-4.7: 最新模型，200K上下文，128K输出
    if model == 'glm-4-flash':
        max_tokens = 8192
        log(f"[GLM API] 检测到 glm-4-flash 模型，使用 max_tokens={max_tokens}")
    elif 'glm-4.7' in model or 'glm47' in model:
        max_tokens = 131072  # GLM-4.7 最大输出 128K tokens
        log(f"[GLM API] 检测到 GLM-4.7 模型（200K上下文，128K输出），使用 max_tokens={max_tokens}")
    elif 'glm-4-plus' in model or 'glm-4-0520' in model:
        max_tokens = 32768
        log(f"[GLM API] 检测到 {model} 模型，使用 max_tokens={max_tokens}")
    else:
        max_tokens = 16384  # 默认值
        log(f"[GLM API] 使用默认 max_tokens={max_tokens}")

    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": max_tokens
    }

    log(f"[GLM API] 发送请求...")

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        log(f"[GLM API] 响应时间: {elapsed:.2f}秒")

        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"GLM API错误: {error_msg}")

        data = response.json()
        result = data['choices'][0]['message']['content']
        log(f"[GLM API] 返回内容长度: {len(result)} 字符")

        # 检查完成原因
        choice = data.get('choices', [{}])[0]
        finish_reason = choice.get('finish_reason', 'unknown')
        log(f"[GLM API] finish_reason: {finish_reason}")
        if finish_reason == 'length':
            log("⚠️ [GLM API] 警告：输出因达到max_tokens限制而被截断！")

        # 检查token使用情况
        usage = data.get('usage', {})
        if usage:
            completion_tokens = usage.get('completion_tokens', 0)
            prompt_tokens = usage.get('prompt_tokens', 0)
            total_tokens = usage.get('total_tokens', 0)
            log(f"[GLM API] Token使用: prompt_tokens={prompt_tokens}, completion_tokens={completion_tokens}, total_tokens={total_tokens}")

        return result

    except requests.exceptions.Timeout:
        raise Exception("GLM API请求超时")
    except requests.exceptions.RequestException as e:
        raise Exception(f"GLM API请求失败: {str(e)}")

def call_glm_anthropic_api(prompt, model, api_key, base_url):
    """调用智谱GLM Anthropic兼容API（使用Anthropic格式）"""
    if not api_key:
        raise Exception("API Key未配置")

    url = f"{base_url}/v1/messages"

    headers = {
        "Content-Type": "application/json",
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01"
    }

    # 根据模型动态调整max_tokens和temperature
    # GLM-4.7 支持 200K 上下文和 128K 输出
    if 'glm-4.7' in model.lower() or 'glm47' in model.lower():
        max_tokens = 131072  # GLM-4.7 最大输出 128K tokens
        temperature = 0.1  # 使用极低温度确保生成最长的输出
        log(f"[GLM Anthropic API] 检测到 GLM-4.7 模型（200K上下文，128K输出），使用 max_tokens={max_tokens}, temperature={temperature}")
    else:
        max_tokens = 16384  # 默认 16K
        temperature = 0.7
        log(f"[GLM Anthropic API] 使用默认 max_tokens={max_tokens}, temperature={temperature}")

    payload = {
        "model": model,
        "max_tokens": max_tokens,
        "temperature": temperature,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    log(f"[GLM Anthropic API] 发送请求...")
    log(f"[GLM Anthropic API] URL: {url}")
    log(f"[GLM Anthropic API] 模型: {model}")

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        log(f"[GLM Anthropic API] 响应时间: {elapsed:.2f}秒")
        log(f"[GLM Anthropic API] 状态码: {response.status_code}")

        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"GLM Anthropic API错误 (状态码 {response.status_code}): {error_msg}")

        data = response.json()

        if 'content' not in data or len(data['content']) == 0:
            raise Exception("GLM Anthropic API返回空响应")

        result = data['content'][0]['text']
        log(f"[GLM Anthropic API] 返回内容长度: {len(result)} 字符")

        # 检查完成原因
        choice = data.get('stop_reason', 'unknown')
        log(f"[GLM Anthropic API] stop_reason: {choice}")
        if choice == 'length':
            log("⚠️ [GLM Anthropic API] 警告：输出因达到max_tokens限制而被截断！")

        return result

    except Exception as e:
        raise Exception(f"GLM Anthropic API请求失败: {str(e)}")

def call_claude_api(prompt, model, api_key, base_url):
    """调用Claude API"""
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
        "max_tokens": 32768,  # 增加到32K以支持完整方案设计（确保所有章节都有内容）
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    log(f"[Claude API] 发送请求...")

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        log(f"[Claude API] 响应时间: {elapsed:.2f}秒")

        if response.status_code != 200:
            raise Exception(f"Claude API错误: {response.status_code}")

        data = response.json()
        result = data['content'][0]['text']
        log(f"[Claude API] 返回内容长度: {len(result)} 字符")

        return result

    except Exception as e:
        raise Exception(f"Claude API请求失败: {str(e)}")

def call_openai_api(prompt, model, api_key, base_url):
    """调用OpenAI兼容API"""
    if not api_key:
        raise Exception("API Key未配置")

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
        log(f"[OpenAI API] 检测到DeepSeek模型，使用max_tokens={max_tokens}")
    elif 'glm-4.7' in model.lower() or 'glm47' in model.lower():
        max_tokens = 131072  # GLM-4.7 最大输出 128K tokens
        log(f"[OpenAI API] 检测到 GLM-4.7 模型（200K上下文，128K输出），使用 max_tokens={max_tokens}")
    elif 'glm' in model.lower():
        max_tokens = 32768  # 其他GLM模型支持 32K
        log(f"[OpenAI API] 检测到GLM模型，使用max_tokens={max_tokens}")
    else:
        max_tokens = 16384  # 默认值
        log(f"[OpenAI API] 使用默认max_tokens={max_tokens}")

    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": max_tokens
    }

    log(f"[OpenAI API] 发送请求...")
    log(f"[OpenAI API] max_tokens: {max_tokens}")

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=300)

        if response.status_code != 200:
            # 打印详细的错误信息
            error_detail = ""
            try:
                error_json = response.json()
                error_detail = str(error_json)
            except:
                error_detail = response.text

            log(f"[OpenAI API] 错误详情: {error_detail}")
            raise Exception(f"OpenAI API错误: {response.status_code} - {error_detail}")

        data = response.json()
        result = data['choices'][0]['message']['content']
        log(f"[OpenAI API] 返回内容长度: {len(result)} 字符")

        return result

    except Exception as e:
        raise Exception(f"OpenAI API请求失败: {str(e)}")

# ==================== 章节分组配置 ====================

def get_chapter_groups():
    """返回章节分组配置 - 根据模型能力自适应分组

    - GLM-4.7: 1组（测试单次生成，看看是否能获得更详细的内容）
    - 其他模型: 4组，每组2个章节（兼容旧模型）
    """
    model = AI_CONFIG.get('model', '').lower()

    # GLM-4.7 使用单组模式（一次性生成所有章节）
    if 'glm-4.7' in model or 'glm47' in model:
        log(f"[章节分组] 检测到 GLM-4.7 模型，使用单组模式（一次性生成全部章节）")
        return [
            {
                "id": "group_full",
                "name": "完整方案设计",
                "chapters": [
                    "一、总体架构设计",
                    "二、万物互联引擎核心平台设计",
                    "三、核心应用系统设计",
                    "四、技术选型建议",
                    "五、投资结构分析",
                    "六、核心技术融合点总结",
                    "七、方案总结",
                    "八、附录（可选）"
                ]
            }
        ]
    else:
        # 其他模型使用4组模式（兼容旧模型）
        log(f"[章节分组] 使用标准4组模式（兼容旧模型）")
        return [
            {
                "id": "group1",
                "name": "基础架构篇",
                "chapters": [
                    "一、总体架构设计",
                    "二、万物互联引擎核心平台设计"
                ]
            },
            {
                "id": "group2",
                "name": "应用系统篇",
                "chapters": [
                    "三、核心应用系统设计",
                    "四、技术选型建议"
                ]
            },
            {
                "id": "group3",
                "name": "投资分析篇",
                "chapters": [
                    "五、投资结构分析",
                    "六、核心技术融合点总结"
                ]
            },
            {
                "id": "group4",
                "name": "总结篇",
                "chapters": [
                    "七、方案总结",
                    "八、附录（可选）"
                ]
            }
        ]

def format_chapter_requirements(chapters):
    """格式化章节要求为 prompt"""
    requirements = []
    for chapter in chapters:
        requirements.append(f"- {chapter}")
    return "\n".join(requirements)

# ==================== 提示词构建 ====================

def build_base_context(project_data):
    """构建基础上下文（用于所有分组）- 直接从project_data获取所有信息"""

    log("[上下文管理] 构建方案设计上下文（直接获取项目数据）")

    # ========== 数据跟踪：打印 build_base_context 输入 ==========
    log("[数据跟踪] build_base_context 接收的 project_data:")
    log(f"  - mergedAnalysisContent: {len(project_data.get('mergedAnalysisContent', ''))} 字符")
    log(f"  - requirementAnalysis (project_data内): {len(project_data.get('requirementAnalysis', ''))} 字符")
    # ========== 数据跟踪结束 ==========

    # 使用上下文管理器获取基础信息
    context = context_manager.build_context_for_agent('solution_design', project_data)

    # 构建完整的上下文数据字典，包含所有重要信息
    context_data = {
        'project_name': context.get('project_name', project_data.get('name', '智慧城市项目')),
        'scenario_type': context.get('scenario_type', project_data.get('scenarioType', '智慧园区')),
        'budget': context.get('budget', project_data.get('budget', '未提供')),
        'location': project_data.get('location', ''),
        'timeline': context.get('timeline', project_data.get('timeline', '')),
        'stakeholders': context.get('stakeholders', project_data.get('stakeholders', '')),
        'solution_strategy': context.get('solution_strategy', project_data.get('solutionStrategy', '')),
        # 重要：直接从project_data获取文档分析和需求分析，不经过context_manager的截断
        'merged_analysis_content': project_data.get('mergedAnalysisContent', ''),
        'requirement_summary': context.get('requirement_summary', ''),
        'web_search_results': project_data.get('webSearchResults', '')
    }

    # 记录关键数据长度
    log(f"[上下文管理] 文档分析长度: {len(context_data['merged_analysis_content'])} 字符")
    log(f"[上下文管理] 需求摘要长度: {len(context_data['requirement_summary'])} 字符")
    log(f"[上下文管理] 搜索结果长度: {len(context_data['web_search_results'])} 字符")

    return context_data

def build_solution_design_prompt(project_data):
    """构建方案设计提示词（使用三层提示词架构）- 已弃用，保留兼容性"""

    log("[提示词管理] 使用三层架构构建方案设计提示词")

    # 获取提示词管理器
    prompt_manager = get_prompt_manager()

    # 使用上下文管理器获取优化的上下文
    context_data = build_base_context(project_data)

    # 根据模型决定是否使用精简模式
    # glm-4-flash: 8K token限制，需要精简
    # glm-4-plus / glm-4-0520: 32K token限制，可以使用完整版
    model = AI_CONFIG.get('model', '')
    use_compact = model == 'glm-4-flash'
    if use_compact:
        log(f"[提示词管理] 检测到 {model} 模型，使用精简模式以节省token")

    log(f"[提示词管理] 构建完整的三层架构提示词")
    log(f"[提示词管理] 需求摘要长度: {len(context_data['requirement_summary'])} 字符")
    log(f"[提示词管理] 文档分析长度: {len(context_data['merged_analysis_content'])} 字符")

    # 使用prompt_manager构建完整的三层架构提示词
    full_prompt = prompt_manager.build_full_prompt(
        agent_name='solution_design',
        context_data=context_data,
        include_global_rules=True,  # 包含全局核心规则
        compact=use_compact  # 根据模型决定是否精简
    )

    log(f"[提示词管理] 完整Prompt长度: {len(full_prompt)} 字符")

    return full_prompt

def build_group_prompt(project_data, group, group_number, previous_groups_summary=""):
    """构建分组特定的 prompt"""

    # 获取提示词管理器
    prompt_manager = get_prompt_manager()

    # 构建基础上下文（包含完整的项目信息，不做截断）
    context_data = build_base_context(project_data)

    # 使用完整版提示词（不使用精简模式）
    base_prompt = prompt_manager.build_full_prompt(
        agent_name='solution_design',
        context_data=context_data,
        include_global_rules=True,
        compact=False  # 使用完整版提示词
    )

    # 构建章节要求
    chapters_requirements = format_chapter_requirements(group['chapters'])

    # 构建前文摘要（如果有的话）
    previous_context = ""
    if previous_groups_summary:
        previous_context = f"""

## 前文摘要

以下是前面已生成章节的摘要，请保持内容的连贯性：

{previous_groups_summary}
"""

    # 根据分组添加特定的指导
    group_specific_guidance = get_group_guidance(group['id'], context_data)

    # 检查是否为 GLM-4.7
    model = AI_CONFIG.get('model', '').lower()
    is_glm47 = 'glm-4.7' in model or 'glm47' in model

    # 获取总组数
    total_groups = 2 if is_glm47 else 4

    # 构建分组特定任务说明
    group_task = f"""

## 当前任务

你是正在生成智慧园区项目方案设计的专家顾问。

**请完成以下章节的详细撰写**：

### 第 {group_number}/{total_groups} 组：{group['name']}

请详细撰写以下章节，确保每个章节内容充实、具体：

{chapters_requirements}

{group_specific_guidance}

**重要提醒**：

1. **严格遵守总-分结构 + 观�点前置原则**
   - 每章3-5个核心论点（≤50字）
   - 每个论点搭配1-3个支撑点（≤30字）
   - 先明确观点，再展开说明

2. **每个子系统必须详细展开**
   - 系统概述（3-5段）
   - 核心功能（3-5个，每个功能30-50字）
   - 技术方案（前端/后端/数据库）
   - 降本增效目标（**必须量化**：具体人数、具体金额）

3. **必须包含 Markdown 表格**
   - 投资结构表（类别|项目|数量|单价|小计|占比）
   - 成本对比表、技术选型表等

4. **必须标注【核心技术融合点】**
   - 每个系统至少1个核心技术融合点
   - 包含：集成位置、集成方式、核心价值（量化数据）

5. **避免简化表述**
   - ❌ 不要使用："等等"、"略"、"详见附件"
   - ✅ 宁可多写，不要漏写

6. **信息来源标注**
   - 【手工输入/资料专属】
   - 【行业通用规范】

现在开始撰写第 {group_number} 组内容，请直接输出Markdown格式的章节内容，不要添加任何前言或总结：

"""

    # 组合完整的分组 prompt
    full_prompt = base_prompt + previous_context + group_task

    log(f"[提示词管理] 分组 {group_number} Prompt长度: {len(full_prompt)} 字符")

    return full_prompt

def build_continuation_prompt(project_data, group, group_number, existing_content):
    """构建续写 prompt，当生成的内容不足时使用"""

    model = AI_CONFIG.get('model', '').lower()
    is_glm47 = 'glm-4.7' in model or 'glm47' in model

    # 分析现有内容，找出最后生成的章节标题
    lines = existing_content.split('\n')
    last_section = ""
    for line in reversed(lines):
        line = line.strip()
        if line and (line.startswith('#') or line.startswith('一、') or line.startswith('二、') or
                    line.startswith('三、') or line.startswith('四、') or line.startswith('五、') or
                    line.startswith('六、') or line.startswith('七、') or line.startswith('八、')):
            last_section = line
            break

    continuation_prompt = f"""
## 续写任务

你正在为智慧园区项目方案设计续写内容。前面已经生成了部分内容，但内容不够详细完整。

**当前进度**：
- 组别：第 {group_number} 组（{group['name']}）
- 已生成内容长度：{len(existing_content)} 字符
- 目标长度：至少 15000-20000 字符

**前面内容的最后一部分**：
{last_section}

**续写要求**：
1. ⚠️ **从上一个段落的结尾自然衔接，不要重复已有内容**
2. 继续撰写本组剩余章节的内容，确保每个章节都达到 1500-2000 字
3. 对于已开始的章节，请继续深入展开，添加更多具体的技术方案、案例和数据
4. **必须避免简化**：不要使用"详见下一章"、"等等"、"略"等简化表述
5. 确保所有 {len(group['chapters'])} 个章节都有完整、详细的内容

**本组需要撰写的章节**：
{chr(10).join(f"- {chapter}" for chapter in group['chapters'])}

请从上一个段落的结尾自然衔接，继续输出Markdown格式的章节内容：
"""

    log(f"[续写] 续写Prompt长度: {len(continuation_prompt)} 字符")

    return continuation_prompt

def get_group_guidance(group_id, context_data):
    """根据分组ID返回特定的指导内容"""

    project_name = context_data.get('project_name', '该项目')
    scenario_type = context_data.get('scenario_type', '智慧园区')
    budget = context_data.get('budget', '')

    guidance_map = {
        'group1': f"""
**基础架构篇专项要求**：

1. **五层架构完整性**（非常重要）：
   - 必须完整描述五层架构：感知层、网络层、平台层、应用层、展示层
   - 每层都要有具体的技术组件和功能说明
   - 参考agent_solution_design.md中的完整架构定义

2. **万物互联引擎平台**：
   - 详细描述IoT统一接入平台、轻量级数据中台、轻量级业务中台
   - 每个子平台都要有具体的功能模块和技术实现

3. **结合项目实际**：
   - 项目名称：{project_name}
   - 场景类型：{scenario_type}
   - 预算范围：{budget if budget else '未提供'}
   - 架构设计必须贴合该场景的特定需求
""",

        'group2': f"""
**应用系统篇专项要求**：

1. **核心应用系统**：
   - 根据场景类型"{scenario_type}"设计相应的核心应用系统
   - 每个系统包括：功能模块、业务流程、用户角色、核心算法
   - 必须有具体的降本增效目标（人力优化、效率提升的具体指标）

2. **技术选型建议**（重要）：
   - 轻量级技术栈：详细列出前端、后端、数据库、中间件的具体选型
   - 利旧现有设备策略：详细的设备利旧评估流程和方案
   - 购买服务模式设计：SaaS云服务、硬件租赁、混合模式的详细对比

3. **避免空泛**：
   - 每个技术选型都要说明【贴合场景需求】或【行业通用适配】
   - 不要只列清单，要说明为什么选择这个技术
""",

        'group3': f"""
**投资分析篇专项要求**：

1. **投资结构分析**：
   - 总体投资估算表：硬件、软件、实施、运维，每项都要有具体数量和单价
   - 总计必须在预算范围内：{budget if budget else '根据项目实际情况估算'}
   - 使用表格形式清晰展示

2. **降本效益测算**：
   - 人力成本节省：具体人数变化、具体金额
   - 运营费用节省：具体项目、具体金额
   - 效率提升价值：量化指标（如效率提升XX%、成本降低XX%）

3. **核心技术融合点**：
   - 总结8-12个核心技术融合点
   - 每个点都要说明：具体落地节点、与业务系统的集成逻辑、核心赋能价值、量化效果
""",

        'group4': f"""
**总结篇专项要求**：

1. **方案总结**：
   - 方案特点：轻量级、利旧化、降本增效、可落地（每个特点都要具体说明）
   - 实施路径：分三个阶段，每个阶段要有明确的时间节点和交付物
   - 预期效果：降本目标、效率目标、管理目标、投资回报（都要有具体数据）

2. **附录**：
   - 关键技术参数：具体的设备规格、性能指标
   - 数据规模估算：每日数据量、存储容量
   - 网络带宽估算：各层带宽需求

3. **前后呼应**：
   - 总结内容要与前面章节保持一致
   - 所有数据、指标都要有据可依
"""
    }

    return guidance_map.get(group_id, "")

def extract_group_summary(group_content):
    """从分组内容中提取摘要（用于传递给下一个分组）"""
    # 提取前 500 字符作为摘要
    if len(group_content) <= 500:
        return group_content
    return group_content[:500] + "..."

# ==================== 主函数 ====================

def main():
    """主函数"""
    # 设置UTF-8编码输出（Windows需要）
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

    try:
        log("[启动] Python脚本开始执行...")
        log("[启动] 正在从stdin读取数据...")

        # 从stdin读取项目数据（避免命令行参数过长导致栈溢出）
        # 读取二进制数据并用UTF-8解码
        if hasattr(sys.stdin, 'buffer'):
            stdin_data = sys.stdin.buffer.read().decode('utf-8')
        else:
            stdin_data = sys.stdin.read()

        log(f"[启动] stdin数据长度: {len(stdin_data)} 字符")

        if not stdin_data:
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

        # 获取章节分组配置
        chapter_groups = get_chapter_groups()
        total_groups = len(chapter_groups)

        log(f"[方案设计] 分章节生成模式：共 {total_groups} 组章节")

        # 循环生成每组章节
        all_group_content = []
        previous_summary = ""

        for i, group in enumerate(chapter_groups, 1):
            log(f"[设计] ======================================")
            log(f"[设计] 第 {i}/{total_groups} 组：{group['name']}")
            log(f"[设计] 包含章节：{', '.join(group['chapters'])}")
            log(f"[设计] ======================================")

            # Step 1: 构建分组提示词
            log(f"[设计] Step {i}.1/2: 构建第 {i} 组提示词...")
            group_prompt = build_group_prompt(project_data, group, i, previous_summary)
            log(f"[设计] Step {i}.1/2: ✅ 提示词长度: {len(group_prompt)} 字符")

            # Step 2: 调用AI生成当前组内容
            log(f"[设计] Step {i}.2/2: 调用AI模型生成第 {i} 组内容...")
            log(f"[设计]   预计需要20-30秒，请耐心等待...")

            group_response = call_ai_api(group_prompt)

            log(f"[设计] Step {i}.2/2: ✅ 第 {i} 组AI响应完成")
            log(f"[设计] 第 {i} 组响应长度: {len(group_response)} 字符")

            # ========== 续写机制已取消（性能优化）==========
            # 原因：续写增加约60秒额外时间，且未必能获得更好质量
            # 优化策略：专注于优化首次生成的质量（通过prompt优化、temperature调整等）
            #
            # 如需恢复续写，取消以下注释：
            # min_group_length = 10000
            # if len(group_response) < min_group_length:
            #     log(f"[设计] ⚠️ 第 {i} 组内容不足 {min_group_length} 字，尝试续写...")
            #     continuation_prompt = build_continuation_prompt(project_data, group, i, group_response)
            #     continuation = call_ai_api(continuation_prompt)
            #     group_response = group_response + "\n\n" + continuation
            #     log(f"[设计] ✅ 续写完成，第 {i} 组总长度: {len(group_response)} 字符")

            # 保存当前组内容
            all_group_content.append(group_response)

            # 提取摘要用于下一组（前500字符）
            previous_summary = extract_group_summary(group_response)
            log(f"[设计] 已提取摘要用于下一组: {len(previous_summary)} 字符")

        # 合并所有组内容
        log(f"[设计] ======================================")
        log(f"[设计] 合并所有章节内容...")
        ai_response = "\n\n".join(all_group_content)
        log(f"[设计] ✅ 合并完成，总长度: {len(ai_response)} 字符")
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
                'generationMode': 'chapter_groups',
                'groupsCount': total_groups,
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
