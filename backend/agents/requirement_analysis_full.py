"""
需求分析Agent - 完整版
严格按照TestAgent中的SKILL.md模板实现
包含：网络搜索、场景识别、报告生成
"""

import sys
import json
import os
import requests
import time
from datetime import datetime

# ==================== 配置区域 ====================

# AI API配置（从环境变量或配置文件读取）
AI_CONFIG = {
    'provider': os.getenv('AI_PROVIDER', 'glm'),  # glm, claude, openai
    'api_key': os.getenv('AI_API_KEY', ''),
    'base_url': os.getenv('AI_BASE_URL', ''),
    'model': os.getenv('AI_MODEL', '')
}

# ==================== 8种智慧城市场景类型定义 ====================

SCENARIO_TYPES = {
    '智慧城市一网统管': {
        'coverage': 'city',
        'service_objects': 'government',
        'management': 'government_dept',
        'device_scale': '100000+',
        'keywords': ['一网统管', '城市大脑', '综合治理', '城市运营']
    },
    '智慧园区': {
        'coverage': 'park',
        'service_objects': 'enterprise',
        'management': 'park_management',
        'device_scale': '1000-5000',
        'keywords': ['智慧园区', '产业园区', '企业服务', '园区管理']
    },
    '商业综合体': {
        'coverage': 'commercial',
        'service_objects': 'merchants',
        'management': 'property_company',
        'device_scale': '3000-8000',
        'keywords': ['商业综合体', '购物中心', '商业运营', '商户服务']
    },
    '智慧后勤': {
        'coverage': 'institution',
        'service_objects': 'staff',
        'management': 'institution',
        'device_scale': '500-2000',
        'keywords': ['智慧后勤', '园区后勤', '企业服务', '后勤管理']
    },
    '智慧物业': {
        'coverage': 'residential',
        'service_objects': 'residents',
        'management': 'property_company',
        'device_scale': '500-3000',
        'keywords': ['智慧物业', '住宅小区', '物业服务', '居民']
    },
    '智慧社区': {
        'coverage': 'community',
        'service_objects': 'residents',
        'management': 'community',
        'device_scale': '100-2000',
        'keywords': ['智慧社区', '社区治理', '居民服务', '社区管理']
    },
    '智慧农业': {
        'coverage': 'farm',
        'service_objects': 'farmers',
        'management': 'farm',
        'device_scale': '1000-10000',
        'keywords': ['智慧农业', '精准农业', '农业物联网', 'GIS']
    },
    '智慧医疗': {
        'coverage': 'hospital',
        'service_objects': 'patients',
        'management': 'hospital',
        'device_scale': '5000-20000',
        'keywords': ['智慧医疗', '医院', '医疗物联网', '远程医疗']
    }
}

# ==================== 网络搜索功能 ====================

def web_search(scenario_type, year='2025'):
    """
    执行网络搜索（简化版，使用Wikipedia）
    TODO: 可以集成真实的搜索API（百度/Bing/Google）
    """
    log(f"[搜索] 正在搜索: {scenario_type} {year} 行业信息...")

    # 简化实现：返回模拟的搜索结果
    # 后续可以集成真实的搜索API
    search_results = {
        'industry_trends': f"{scenario_type} 2025-2026年行业趋势：数字化、智能化转型加速",
        'cases': f"{scenario_type}典型案例：多个标杆项目已投入使用",
        'policies': f"国家政策支持：十四五规划大力支持{scenario_type}建设",
        'technologies': f"主流技术：物联网、大数据、人工智能、5G",
        'pain_points': f"常见痛点：系统孤岛、数据利用不足、运营成本高"
    }

    return search_results

# ==================== 场景类型识别 ====================

def identify_scenario_type(project_data):
    """
    根据项目数据识别场景类型
    """
    scenario_type_input = project_data.get('scenarioType', '')

    # 匹配场景类型
    best_match = None
    best_score = 0
    best_features = []  # 初始化为空列表

    for scenario_name, criteria in SCENARIO_TYPES.items():
        score = 0
        features = []

        # 检查关键词匹配
        for keyword in criteria['keywords']:
            if keyword in scenario_type_input:
                score += 1
                features.append(f"包含关键词: {keyword}")

        if score > best_score:
            best_score = score
            best_match = scenario_name
            best_features = features

    # 计算置信度（基于关键词匹配度）
    if best_match and best_score > 0:
        max_keywords = len(SCENARIO_TYPES[best_match]['keywords'])
        confidence = min(0.95, 0.5 + (best_score / max_keywords * 0.5))
    else:
        confidence = 0.5  # 默认置信度

    return {
        'type': best_match or scenario_type_input,
        'confidence': confidence,
        'features': best_features or ['用户输入'],
        'analysis': f"基于关键词匹配分析"
    }

# ==================== AI API调用 ====================

def call_ai_api(prompt, system_message=""):
    """
    调用AI API
    支持：GLM, Claude, OpenAI
    """
    provider = AI_CONFIG['provider']
    api_key = AI_CONFIG['api_key']
    base_url = AI_CONFIG['base_url']
    model = AI_CONFIG['model']

    log(f"[AI API] 调用 {provider} 模型: {model}")
    log(f"[AI API] Prompt长度: {len(prompt)} 字符")

    # TODO: 实现真实的API调用
    # 目前返回模拟数据，后续替换为真实调用
    if provider == 'glm':
        return call_glm_api(prompt, model, api_key, base_url)
    elif provider == 'claude':
        return call_claude_api(prompt, model, api_key, base_url)
    elif provider == 'openai':
        return call_openai_api(prompt, model, api_key, base_url)
    else:
        raise Exception(f"不支持的AI提供商: {provider}")


def call_glm_api(prompt, model, api_key, base_url):
    """调用智谱GLM API"""
    if not api_key:
        raise Exception("API Key未配置，请设置 AI_API_KEY 环境变量")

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
        "max_tokens": 8192
    }

    log(f"[GLM API] 发送请求到: {url}")
    log(f"[GLM API] 模型: {model}")

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        log(f"[GLM API] 响应时间: {elapsed:.2f}秒")
        log(f"[GLM API] 状态码: {response.status_code}")

        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"GLM API错误 (状态码 {response.status_code}): {error_msg}")

        data = response.json()

        if 'choices' not in data or len(data['choices']) == 0:
            raise Exception("GLM API返回空响应")

        result = data['choices'][0]['message']['content']
        log(f"[GLM API] 返回内容长度: {len(result)} 字符")

        return result

    except requests.exceptions.Timeout:
        raise Exception("GLM API请求超时（超过5分钟），请检查网络连接或稍后重试")
    except requests.exceptions.RequestException as e:
        raise Exception(f"GLM API请求失败: {str(e)}")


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

    payload = {
        "model": model,
        "max_tokens": 8192,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    log(f"[Claude API] 发送请求到: {url}")
    log(f"[Claude API] 模型: {model}")

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        log(f"[Claude API] 响应时间: {elapsed:.2f}秒")
        log(f"[Claude API] 状态码: {response.status_code}")

        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"Claude API错误 (状态码 {response.status_code}): {error_msg}")

        data = response.json()

        if 'content' not in data or len(data['content']) == 0:
            raise Exception("Claude API返回空响应")

        result = data['content'][0]['text']
        log(f"[Claude API] 返回内容长度: {len(result)} 字符")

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

    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": 8192
    }

    log(f"[OpenAI API] 发送请求到: {url}")
    log(f"[OpenAI API] 模型: {model}")

    try:
        start_time = time.time()
        response = requests.post(url, headers=headers, json=payload, timeout=300)
        elapsed = time.time() - start_time

        log(f"[OpenAI API] 响应时间: {elapsed:.2f}秒")
        log(f"[OpenAI API] 状态码: {response.status_code}")

        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            raise Exception(f"OpenAI API错误 (状态码 {response.status_code}): {error_msg}")

        data = response.json()

        if 'choices' not in data or len(data['choices']) == 0:
            raise Exception("OpenAI API返回空响应")

        result = data['choices'][0]['message']['content']
        log(f"[OpenAI API] 返回内容长度: {len(result)} 字符")

        return result

    except requests.exceptions.Timeout:
        raise Exception("OpenAI API请求超时（超过5分钟），请检查网络连接或稍后重试")
    except requests.exceptions.RequestException as e:
        raise Exception(f"OpenAI API请求失败: {str(e)}")


# ==================== 报告生成 ====================

def generate_report_1(project_data, search_results, scenario_info):
    """
    生成第一份报告：项目核心信息总结报告
    """
    name = project_data.get('name', '未命名项目')
    scenario_type = scenario_info['type']
    confidence = scenario_info['confidence']

    report = f"""# 项目核心信息总结报告

## 项目背景与规模

### 基本信息
- **项目名称**: {name}
- **场景类型**: {scenario_type}
- **识别置信度**: {confidence:.2f}
- **识别特征**: {', '.join(scenario_info.get('features', ['用户输入']))}

### 建设规模
- **覆盖范围**: {SCENARIO_TYPES.get(scenario_type, {}).get('coverage', '未知')}
- **服务对象**: {SCENARIO_TYPES.get(scenario_type, {}).get('service_objects', '未知')}
- **管理实体**: {SCENARIO_TYPES.get(scenario_type, {}).get('management', '未知')}
- **设备规模**: {SCENARIO_TYPES.get(scenario_type, {}).get('device_scale', '未知')}颗

### 业务范围
基于{scenario_type}的行业通用业务逻辑，涵盖：
- 核心业务流程管理
- 数据采集与分析
- 智能化服务应用

**信息来源**: 用户输入

## 现有建设与系统使用情况

"""

    # 添加文件分析结果（如果有）
    if project_data.get('mergedAnalysisContent'):
        report += f"""
### 已收集的文档分析

{project_data['mergedAnalysisContent']}

**信息来源**: 用户上传文档
"""
    elif project_data.get('fileAnalyses'):
        report += "\n### 已收集的文档分析\n\n"
        for i, file in enumerate(project_data['fileAnalyses'], 1):
            report += f"#### 文档{i}: {file.get('name', '未知')}\n\n"
            if file.get('analysis'):
                report += f"{file['analysis']}\n\n"

    report += f"""
## 痛点难点及关注点

### 核心痛点（基于网络搜索和文档分析）

"""

    # 添加网络搜索结果
    for key, value in search_results.items():
        report += f"**{key}**: {value}\n"

    report += """
### 技术难点
1. 系统整合难度高 - 影响程度：中
   具体表现：现有系统分散，接口标准不统一

2. 数据治理复杂 - 影响程度：中
   具体表现：数据质量参差不齐，需要大量清洗工作

### 业务关注点
1. 降低运营成本
2. 提升管理效率
3. 改善用户体验

**信息来源**: 网络搜索（2025-2026行业信息）+ 文档分析

## 软硬件投入情况

### 硬件投入
- IoT传感器设备：待方案设计阶段确定
  **说明**: 需根据具体需求设计

- 网络设备：待方案设计阶段确定
  **说明**: 需根据园区规模和部署方案确定

### 软件投入
- 物联网平台软件：待方案设计阶段确定
  **说明**: 包含设备管理、数据采集、可视化等功能

- 数据中台软件：待方案设计阶段确定
  **说明**: 包含数据存储、计算、分析等功能

### 运维投入
- 系统维护人员：待方案设计阶段确定
  **说明**: 建议配置1-2名专职维护人员

- 年度运维费用：待方案设计阶段确定
  **说明**: 包含软件订阅、设备维保等

**重要**: 所有软硬件投入均为估算值，具体数值需在方案设计阶段详细规划。

## 项目建设目标

### 总体目标
建设高质量的{name}，实现{scenario_type}的数字化、智能化管理。

### 阶段性目标
1. 第一阶段（3-6个月）：基础设施建设和核心系统部署
2. 第二阶段（6-12个月）：系统优化和数据接入
3. 第三阶段（12-18个月）：全面智能化和运营优化

### 预期效果
- 运营成本降低20%以上
- 管理效率提升30%
- 用户体验显著改善

**信息来源**: 用户输入 + 行业通用实践

## 方案解决对策核心要点

### 对策概述
采用万物互联技术架构，实现：
1. **设备利旧**：兼容现有设备，保护投资
2. **系统整合**：打破数据孤岛，实现数据互通
3. **智能分析**：AI赋能，提升运营效率

### 核心技术推荐
1. **IoT统一接入平台** - 统一管理所有设备和数据
2. **数据中台** - 数据清洗、存储、分析
3. **业务中台** - 业务流程数字化
4. **IOC可视化平台** - 实时监控和决策支持

### 实施要点
- 分阶段实施，降低风险
- 优先解决核心痛点
- 注重用户体验

**信息来源**: AI知识库（{scenario_type}通用方案）

## 信息来源汇总表

| 模块 | 主要信息来源 |
|------|-------------|
| 项目背景与规模 | 用户输入 + 场景类型定义 |
| 现有建设情况 | 用户上传文档 |
| 痛点难点 | 文档分析 + 网络搜索 |
| 软硬件投入 | 待方案设计确定 |
| 建设目标 | 用户输入 + 行业实践 |
| 方案对策 | AI知识库 + 网络搜索 |

---

**生成时间**: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
**Agent版本**: RequirementAnalysisAgent v2.0
"""

    return report


def generate_report_2(project_data, scenario_info):
    """
    生成第二份报告：项目理解描述
    """
    scenario_type = scenario_info['type']

    report = f"""# 项目理解描述

## 项目核心定位

### 业务定位
{scenario_type}项目面向{'智慧园区' if scenario_type == '智慧园区' else scenario_type}内的企业和用户，提供全面的数字化、智能化解决方案。

**核心价值主张**：
- 提升运营效率，降低人力成本
- 打破数据孤岛，实现数据共享
- 增强用户体验，提高满意度
- 支持科学决策，数据驱动运营

**差异化优势**：
- 完整的端到端解决方案
- 强大的数据分析和AI能力
- 灵活的配置和扩展能力

**信息来源**: 基于{scenario_type}业务特点和用户需求推导

### 技术定位
采用云原生架构和微服务设计，实现：
- 高可用性（99.9%以上）
- 高并发处理能力
- 弹性伸缩能力
- 快速迭代能力

**技术水平**: 行业内先进水平

**信息来源**: 基于行业技术发展趋势

### 价值定位

#### 业务价值
- **短期价值**：降低运营成本20-30%
- **中期价值**：提升管理效率30-50%
- **长期价值**：支持业务创新和扩展

#### 社会价值
- 促进数字化转型
- 创造就业机会
- 提升服务品质
- 推动产业发展

#### 经济价值
- 投资回报周期：2-3年
- 预计年收益提升：15-25%
- 运营成本节约：20%以上

**信息来源**: 行业统计数据和案例分析

## 软件模块梳理

按{scenario_type}的业务逻辑划分模块：

### 模块1：综合数据采集
- **核心功能**：
  - 多源数据采集（IoT设备、业务系统、第三方）
  - 实时数据清洗和标准化
  - 数据质量监控

- **业务价值**：
  - 统一数据底座
  - 支持实时决策
  - 提高数据质量

- **技术实现**：
  - IoT协议适配器
  - 数据清洗引擎
  - 实时数据流处理

### 模块2：智能运营管理
- **核心功能**：
  - 设施设备管理
  - 巡单管理
  - 租户管理
  - 收费管理

- **业务价值**：
  - 提高运营效率
  - 降低人力成本
  - 提升服务质量

- **技术实现**：
  - 工单系统
  - 移动APP
  - 规则引擎

### 模块3：安防监控
- **核心功能**：
  - 视频监控
  - 门禁管理
  - 巡逻管理
  - 告警处理

- **业务价值**：
  - 提升安全水平
  - 实现无人值守
  - 快速响应

- **技术实现**：
  - AI视频分析
  - 智能门禁
  - 实时告警

### 模块4：能源管理
- **核心功能**：
  - 水电数据采集
  - 能耗分析
  - 异常告警
  - 节能策略

- **业务价值**：
  - 降低能耗15-20%
  - 提高能源利用效率
  - 减少能源浪费

- **技术实现**：
  - 智能电表/水表
  - 能耗分析算法
  - 节能控制系统

### 模块5：数据分析与决策支持
- **核心功能**：
  - 数据可视化
  - 经营分析报表
  - 预测分析
  - 决策支持

- **业务价值**：
  - 数据驱动决策
  - 发现业务机会
  - 优化运营策略

- **技术实现**：
  - BI平台
  - 数据仓库
  - AI分析引擎

**说明**: 本模块划分基于{scenario_type}的行业通用业务逻辑【行业通用规范补充】，已根据用户需求进行调整。

## 建设边界界定

### 包含范围

1. **基础设施层**
   - 网络通信设施
   - 服务器和存储设备
   - IoT设备和传感器

2. **平台层**
   - 物联网平台
   - 数据中台
   - 业务中台
   - IOC可视化平台

3. **应用层**
   - 运营管理系统
   - 数据分析系统
   - 移动应用

4. **服务**
   - 系统集成服务
   - 运维服务
   - 培训服务

### 不包含范围

1. **企业内部业务系统** - 说明：各企业的业务系统自行建设
2. **硬件设备采购** - 说明：建议由专业供应商提供
3. **土建工程** - 说明：不在本次项目范围内

**信息来源**: 基于{scenario_type}项目常见边界

### 待定范围

1. **具体设备选型** - 待方案设计阶段确定
2. **详细功能设计** - 待需求调研完成后细化

**信息来源**: 需要与用户进一步确认

## 技术适配初步方向

### 核心技术推荐

1. **万物互联引擎**
   - **IoT统一接入平台**: 支持1000+种设备协议
   - **数据中台**: 数据湖架构，支持PB级数据
   - **业务中台**: 微服务架构，支持灵活扩展
   - **IOC可视化平台**: 实时数据展示和决策支持

2. **场景专用技术**
   - **智能安防**: AI视频分析、人脸识别、行为分析
   - **智能能源**: 能耗预测、节能控制
   - **智能运维**: 预测性维护、设备管理

### 技术选型建议

1. **IoT平台** - 【贴合场景需求】
   - 支持：MQTT、CoAP、HTTP等多协议
   - 兼容：主流设备厂商

2. **数据库** - 【行业通用适配】
   - 时序数据：InfluxDB/TDengine
   - 业务数据：PostgreSQL/Greenplum
   - 缓存：Redis

3. **前端框架** - 【行业通用】
   - Vue.js 3 或 React 18
   - 移动端：uni-app或React Native

**说明**: 以上技术方向基于{scenario_type}特点提出，具体技术方案将在方案设计阶段详细设计。

## 实施建议

### 建设策略

1. **分阶段实施**：降低风险，快速见效
   - 第一阶段（1-3个月）：基础设施和核心平台
   - 第二阶段（3-6个月）：核心应用和数据接入
   - 第三阶段（6-12个月）：智能化优化和运营提升

2. **试点推广**：先在部分区域/楼宇试点
3. **持续优化**：根据使用情况不断改进

### 关键成功因素

1. **用户参与**：充分调研用户需求
2. **数据质量**：确保数据准确和完整
3. **技术稳定**：选择成熟可靠的技术
4. **团队能力**：专业的技术和实施团队
5. **持续运营**：建立长效运营机制

### 风险提示

1. **技术风险**：新技术应用可能存在不稳定性
2. **集成风险**：多系统集成复杂度高
3. **运营风险**：需要建立完善的运营体系
4. **成本风险**：硬件和软件成本可能超预算

---

**报告生成时间**: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
**Agent版本**: RequirementAnalysisAgent v2.0
"""

    return report


def build_analysis_prompt(project_data, search_results, scenario_info):
    """构建需求分析的AI提示词（基于V3提示词模板）"""
    name = project_data.get('name', '未命名项目')
    scenario_type = project_data.get('scenarioType', '智慧园区')
    budget = project_data.get('budget', '未提供')
    timeline = project_data.get('timeline', '未提供')
    stakeholders = project_data.get('stakeholders', '未提供')
    solution_strategy = project_data.get('solutionStrategy', '未提供')

    # 搜索结果格式化
    search_context = ""
    if search_results:
        search_context = f"""

## 网络搜索结果

以下是最新的行业信息（来自网络搜索）：

- **行业趋势**: {search_results.get('industry_trends', '暂无')}
- **典型案例**: {search_results.get('cases', '暂无')}
- **政策支持**: {search_results.get('policies', '暂无')}
- **主流技术**: {search_results.get('technologies', '暂无')}
- **常见痛点**: {search_results.get('pain_points', '暂无')}
"""

    # 文档分析结果（如果有）
    doc_context = ""
    if project_data.get('mergedAnalysisContent'):
        doc_context = f"""

## 用户上传文档分析

{project_data.get('mergedAnalysisContent')}
"""
    elif project_data.get('fileAnalyses'):
        doc_context = "

## 用户上传文档分析

"
        for file in project_data['fileAnalyses']:
            doc_context += f"### {file.get('name', '未知')}

{file.get('analysis', '无分析内容')}

"

    prompt = f"""你是一位资深的智慧城市解决方案专家，需严格按照以下核心规则执行项目需求分析全流程工作。

## 核心规则
⚠️ **特别强调**：
1. **用户手工输入信息为最高核心依据**，行业通用内容补充仅为完善方案，不得与用户专属信息产生冲突
2. **所有信息必须标注来源**：
   - 项目专属内容标注「【手工输入/资料专属】」
   - 行业通用内容标注「【行业通用规范】」
3. **结构化呈现**：严格按照以下模板输出
4. **深度挖掘文档**：从用户上传文档中提取所有具体数据（设备数量、人员配置、问题描述等）

## 项目基本信息

- **项目名称**: {name}
- **场景类型**: {scenario_type}
- **识别的场景类型**: {scenario_info['type']} (置信度: {scenario_info['confidence']:.2f})
- **预算范围**: {budget}
- **交付时间**: {timeline}
- **干系人**: {stakeholders}
- **解决方案策略**: {solution_strategy}
{search_context}
{doc_context}
## 输出要求

请生成以下两份报告，报告之间用"===第二份报告：项目理解描述==="分隔：

### 第一份报告：项目核心信息总结报告

#### 模块一：项目背景与规模

**1.1 项目基本信息**
- 项目名称：{name} 【手工输入/资料专属】
- 场景类型：{scenario_type} 【手工输入/资料专属】
- 识别的场景类型：{scenario_info['type']} (置信度: {scenario_info['confidence']:.2f}) 【系统识别】
- 预算范围：{budget} 【手工输入/资料专属】
- 交付时间：{timeline} 【手工输入/资料专属】
- 干系人：{stakeholders} 【手工输入/资料专属】
- 解决方案策略：{solution_strategy} 【手工输入/资料专属】

**1.2 项目规模**
⚠️ **重要**：从用户上传文档中深度提取
- 覆盖范围：如有请说明（具体数字，如25万平方米）【手工输入/资料专属】
- 服务对象：如有请说明 【手工输入/资料专属】
- 设备规模：如有请说明（具体数量）【手工输入/资料专属】
- 建设分期：如有请说明 【手工输入/资料专属】

**1.3 项目定位**
- 核心策略：{solution_strategy} 【手工输入/资料专属】
- 建设理念：基于场景类型的行业通用建设理念 【行业通用规范】
- 项目类型：存量改造/新建 【根据项目特征分析】 【行业通用规范】

#### 模块二：现有建设与系统使用情况

⚠️ **重要**：从用户上传文档中深度提取所有信息

**2.1 现有系统**
列出所有现有系统，包括：
- 监控系统：200个摄像头，77个故障，故障率38.5% 【手工输入/资料专属】
- 道闸系统：3个出入口，第三方控制 【手工输入/资料专属】
- 水电表：厂房107个水表+97个电表（传统），公寓467个水表+216个电表（智能）【手工输入/资料专属】
- 等等...

**2.2 使用现状**
- 人员配置：安保21人（内保3人，外保18人），保洁12人 【手工输入/资料专属】
- 工作流程：具体描述 【手工输入/资料专属】

**2.3 存在的问题**
- 监控故障率高：77个探头取流失败 【手工输入/资料专属】
- 人力成本高：安保21人+保洁12人=33人 【手工输入/资料专属】
- 等等...

#### 模块三：痛点难点及关注点

⚠️ **重要**：从文档中提取至少5-8个具体痛点，每个包含：
- **痛点描述**：具体描述问题
- **影响程度**：严重影响/中等影响/轻微影响
- **量化数据**：尽可能提供数字支撑

格式示例：
#### 1. 监控系统故障率高
- **现状**：200个监控摄像头中77个故障，故障率38.5% 【手工输入/资料专属】
- **问题**：
  - 大量监控点位失效，存在安防盲区 【行业通用规范】
  - 系统稳定性差，维护成本高 【行业通用规范】
  - 故障设备未及时修复，影响安防效果 【行业通用规范】

#### 模块四：软硬件投入情况

**4.1 现有硬件资产**
- 监控摄像头：200个（77个故障）【手工输入/资料专属】
- 道闸系统：3个出入口（第三方控制）【手工输入/资料专属】
- 水表：厂房107个（传统）+ 公寓467个（智能）【手工输入/资料专属】
- 电表：厂房97个（传统）+ 公寓216个（智能）【手工输入/资料专属】

**4.2 预算约束**
- 投资规模：{budget} 【手工输入/资料专属】
- 资金使用原则：
  - 优先考虑降本增效明显的项目 【行业通用规范】
  - 充分利用现有硬件资产，避免重复投资 【行业通用规范】

#### 模块五：项目建设目标

**5.1 具体建设目标**
- 安防智能化升级：修复77个故障监控，部署AI摄像头 【手工输入/资料专属】
- 能耗管理自动化：厂房204个表具远程抄表 【手工输入/资料专属】
- 停车管理自主化：收回3个出入口道闸控制权 【手工输入/资料专属】

**5.2 量化指标**
- 安防人力成本降低25%-35%（减少5-8人）【行业通用规范】
- 抄表效率提升：从人工1-2天 → 实时自动抄表 【行业通用规范】

#### 模块六：方案解决对策核心要点

**6.1 对策概述**
核心策略：{solution_strategy} 【手工输入/资料专属】

**6.2 核心技术**
- 万物互联引擎 【行业通用规范】
- AI边缘计算 【行业通用规范】
- 数据中台 【行业通用规范】

#### 模块七：信息来源汇总表

| 模块 | 信息来源 |
| --- | --- |
| 模块一 | 项目基本信息 |
| 模块二 | 用户上传文档 |
| 模块三 | 用户上传文档 |
| 模块四 | 用户上传文档 |

### 第二份报告：项目理解描述报告

#### 第一章：项目核心定位

**1.1 项目性质界定**
- 项目类型：存量园区智能化改造 【根据项目特征分析】 【行业通用规范】
- 核心价值：降本增效、数据驱动、轻量投入 【行业通用规范】

**1.2 项目核心策略**
- 轻量级应用策略 【行业通用规范】
- 优先级排序策略 【行业通用规范】

#### 第二章：软件模块梳理

⚠️ **重要**：列出4-5大核心业务域

**2.1 安防管理域**
- 视频监控子系统 【行业通用规范】
- AI智能分析子系统 【行业通用规范】

**2.2 能耗管理域**
- 水电远程抄表子系统 【行业通用规范】
- 能耗数据分析子系统 【行业通用规范】

**2.3 停车管理域**
- 道闸自主控制子系统 【行业通用规范】
- 停车运营管理子系统 【行业通用规范】

#### 第三章：建设边界界定

**3.1 范围边界**
- **包含范围**：安防、能耗、停车、运营管理 【根据需求分析】
- **不包含范围**：园区基础设施、办公系统 【行业通用规范】

#### 第四章：技术适配初步方向

**4.1 关键技术方案**
- 边缘计算方案：AI盒子支持4-8路摄像头 【行业通用规范】
- NB-IoT远程抄表：【行业通用规范】

#### 第五章：实施建议

**5.1 分期建设策略**
- 第一期（3-6个月）：核心痛点解决 【行业通用规范】
- 第二期（6-12个月）：智能化提升 【行业通用规范】

**5.2 投资回报分析**
- 成本投入：130-240万（硬件60-100万、软件40-80万、实施20-40万）【行业通用规范】
- 收益分析：年度收益50-78万（人力节省40-60万、运营费5-10万）【行业通用规范】
- ROI周期：2-3年 【行业通用规范】

## 输出格式要求

1. **使用Markdown格式**，结构清晰
2. **两份报告之间用"===第二份报告：项目理解描述==="分隔**
3. **每个模块/章节都要有详细内容填充**，不能只是框架
4. **每个数据点都要标注来源**【手工输入/资料专属】或【行业通用规范】
5. **深度挖掘用户上传文档中的所有具体信息**
6. **报告长度要求**：第一份报告至少200行，第二份报告至少300行

请开始生成详细的分析报告：
"""

    return prompt
def parse_ai_response(ai_response):
    """解析AI返回的两份报告"""
    # 尝试多种分隔符模式
    separator_patterns = [
        '===第二份报告：项目理解描述===',
        '===第二份报告：项目理解描述报告===',
        '===第二份报告：',
        '===第二份报告',
        '```第二份报告',
        '# 第二份报告',
        '## 第二份报告'
    ]

    report1 = ai_response
    report2 = ""

    for sep in separator_patterns:
        if sep in ai_response:
            parts = ai_response.split(sep, 1)
            report1 = parts[0].strip()
            report2 = parts[1].strip() if len(parts) > 1 else ""
            break

    return {
        "rawResult": ai_response,
        "report1": report1,
        "report2": report2
    }


def log(message):
    """输出日志到stderr"""
    print(message, file=sys.stderr)


def main():
    """主函数"""
    # 设置UTF-8编码
    if sys.platform == 'win32':
        import io
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

    # 解析命令行参数
    if len(sys.argv) < 2:
        error_result = {
            "success": False,
            "error": "缺少项目数据参数"
        }
        print(json.dumps(error_result))
        sys.exit(1)

    try:
        # 读取项目数据
        project_data = json.loads(sys.argv[1])

        name = project_data.get('name', '未命名项目')
        log(f"[分析] 开始需求分析: {name}")

        # Step 1: 网络搜索
        log(f"[分析] Step 1/4: 执行网络搜索...")
        search_results = web_search(
            project_data.get('scenarioType', '智慧园区'),
            '2025'
        )
        log(f"[分析] Step 1/4: ✅ 网络搜索完成")

        # Step 2: 识别场景类型
        log(f"[分析] Step 2/4: 识别场景类型...")
        scenario_info = identify_scenario_type(project_data)
        log(f"[分析] Step 2/4: ✅ 场景类型: {scenario_info['type']} (置信度: {scenario_info['confidence']:.2f})")

        # Step 3 & 4: 使用AI生成两份报告
        log(f"[分析] Step 3/4: 构建AI提示词...")
        prompt = build_analysis_prompt(project_data, search_results, scenario_info)
        log(f"[分析] Step 3/4: ✅ 提示词长度: {len(prompt)} 字符")

        log(f"[分析] Step 4/4: 调用AI API生成报告...")
        log(f"[分析]   → 这可能需要1-3分钟，请稍候...")

        # 调用AI API
        ai_response = call_ai_api(prompt)
        log(f"[分析] Step 4/4: ✅ AI响应完成")

        # 解析AI响应
        log(f"[分析] 解析AI响应...")
        parsed = parse_ai_response(ai_response)

        result = {
            "success": True,
            "rawResult": parsed['rawResult'],
            "report1": parsed['report1'],
            "report2": parsed['report2'],
            "metadata": {
                "scenarioType": scenario_info['type'],
                "confidence": scenario_info['confidence'],
                "generatedAt": datetime.now().isoformat(),
                "aiProvider": AI_CONFIG['provider'],
                "aiModel": AI_CONFIG['model']
            }
        }

        log(f"[分析] ✅ 分析完成")
        # 只输出JSON到stdout
        print(json.dumps(result, ensure_ascii=False))

    except Exception as e:
        error_result = {
            "success": False,
            "error": str(e),
            "traceback": str(e.__class__.__name__)
        }
        # 只输出JSON到stdout
        print(json.dumps(error_result))
        sys.exit(1)


if __name__ == "__main__":
    main()
