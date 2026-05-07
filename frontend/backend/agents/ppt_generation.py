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

# 导入API队列管理器
from api_queue import api_queue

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
    url = f"{AI_CONFIG['base_url']}/chat/completions"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {AI_CONFIG['api_key']}"
    }
    payload = {
        "model": AI_CONFIG['model'],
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

def build_ppt_prompt(project_data):
    """构建PPT生成提示词"""

    project_name = project_data.get('name', '智慧城市项目')
    scenario_type = project_data.get('scenarioType', '智慧园区')
    solution_design = project_data.get('solutionDesign', '')
    document_content = project_data.get('documentContent', '')

    prompt = f"""作为智慧城市方案演示专家，请生成PPT大纲和内容：

## 项目信息
- **项目名称**：{project_name}
- **场景类型**：{scenario_type}

{f'''
## 方案内容

{solution_design}
''' if solution_design else document_content or '请基于项目基本信息生成'}

## PPT要求

请生成一个完整的PPT大纲，建议20-30页，包括：

### 第1页：封面
- 项目名称
- 副标题（一句话总结核心价值）
- 汇报单位
- 日期

### 第2页：目录
- 主要章节列表（5-7个主要章节）

### 第3页：项目背景
- 建设背景（3-4个要点）
- 政策支持（2-3个要点）
- 行业趋势（2-3个要点）

### 第4页：现状分析
- 现状概述（3-4个要点）
- 存在问题（3-4个要点，配数据图表建议）
- 痛点分析（2-3个要点）

### 第5页：建设目标
- 总体目标（1-2个核心目标）
- 具体目标（3-5个量化目标）
- 预期效益（3-4个效益点）

### 第6页：总体设计
- 设计理念（2-3个要点）
- 设计原则（3-4个原则）
- 技术路线图（配图建议）

### 第7页：总体架构
- 五层架构图（配架构图建议）
- 架构说明（4-5个要点）
- 技术选型（3-4个核心技术）

### 第8页：基础设施层
- 网络架构（3-4个要点）
- 计算资源（2-3个要点）
- 存储方案（2-3个要点）
- 配架构图建议

### 第9页：数据层
- 数据采集（3-4个要点）
- 数据传输（2-3个要点）
- 数据存储（2-3个要点）
- 数据治理（2-3个要点）

### 第10页：平台层
- 物联网平台（3个功能点）
- AI平台（3个功能点）
- 大数据平台（3个功能点）

### 第11页：应用层-核心系统1
根据项目确定，如：
- 安防管理系统
- 功能清单（4-5个要点）
- 配界面截图建议

### 第12页：应用层-核心系统2
根据项目确定，如：
- 能源管理系统
- 功能清单（4-5个要点）
- 配界面截图建议

### 第13页：应用层-核心系统3
根据项目确定，如：
- 运营管理平台
- 功能清单（4-5个要点）
- 配界面截图建议

### 第14页：关键技术
- 核心技术1（3个要点）
- 核心技术2（3个要点）
- 核心技术3（3个要点）
- 配技术架构图建议

### 第15页：创新亮点
- 创新点1（2-3个要点）
- 创新点2（2-3个要点）
- 创新点3（2-3个要点）

### 第16页：实施方案
- 实施阶段（3个阶段）
- 时间计划（配甘特图建议）
- 里程碑（3-4个关键节点）

### 第17页：风险管控
- 主要风险（3-4个风险）
- 应对措施（每个风险1-2个应对措施）

### 第18页：成本估算
- 总投资（具体金额）
- 成本构成（3-4个构成部分）
- 配成本饼图建议

### 第19页：效益分析
- 经济效益（3-4个量化指标）
- 社会效益（2-3个要点）
- 投资回报（ROI数据）

### 第20页：成功案例
- 案例1（2-3个要点）
- 案例2（2-3个要点）
- 配案例图片建议

### 第21页：项目团队
- 组织架构（配组织架构图）
- 核心成员（3-5个关键角色）

### 第22页：运维保障
- 运维体系（2-3个要点）
- 监控告警（2-3个要点）
- 应急响应（2-3个要点）

### 第23页：培训计划
- 培训对象（3类对象）
- 培训内容（每类2-3个要点）
- 培训方式（2-3种方式）

### 第24页：项目总结
- 核心价值（3-4个要点）
- 竞争优势（2-3个要点）
- 实施承诺（2-3个承诺）

### 第25页：谢谢
- 感谢语
- 联系方式
- 二维码（公司官网、公众号）

## 输出要求

1. **用Markdown格式输出**，每页用 ### 第X页：标题 格式
2. **每页包含3-5个要点**，每个要点用 - 开头
3. **关键页面提供配图建议**，用 [配图建议：...] 标注
4. **内容精炼**，每页控制在50-80字
5. **重点突出**，核心价值、优势等内容要醒目
6. **逻辑清晰**，从背景→方案→实施→效益，层层递进

请开始生成PPT大纲。
"""

    return prompt

def main():
    if len(sys.argv) < 2:
        result = {'success': False, 'error': '缺少项目数据参数'}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

    try:
        project_data = json.loads(sys.argv[1])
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
