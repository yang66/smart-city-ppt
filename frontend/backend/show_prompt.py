"""
查看完整Prompt内容（调试工具）

用于查看Agent实际使用的完整Prompt内容
"""

import sys
import json
from pathlib import Path

# 添加agents目录到Python路径
agents_dir = Path(__file__).parent / "agents"
sys.path.insert(0, str(agents_dir))

from prompt_manager import get_prompt_manager
from context_manager import context_manager


def show_prompt(agent_name, project_data=None):
    """显示指定Agent的完整Prompt"""

    print(f"\n{'='*80}")
    print(f"Agent: {agent_name}")
    print(f"{'='*80}\n")

    # 获取提示词管理器
    prompt_manager = get_prompt_manager()

    # 如果没有提供项目数据，使用默认测试数据
    if project_data is None:
        project_data = {
            "project_name": "常平云谷智慧园区项目",
            "scenario_type": "智慧园区",
            "budget": "100-300万",
            "location": "东莞常平，赣深高速边",
            "timeline": "3-6个月",
            "stakeholders": "园区运营方、租户、安保人员",
            "solution_strategy": "利用万物互联核心技术实现园区的设备的利旧，利用AI边缘分析实现普通摄像头的AI能力，实现AI预警，降本增效，尽可能通过AI技术减少人员数量",
            "merged_analysis_content": """
## 文档分析摘要

### 文档1：现有设备安装情况
- 监控摄像头：200个（77个故障，123个正常）
- 厂房水表：107个（传统机械表，需改造）
- 厂房电表：97个（传统机械表，需改造）
- 公寓水表：467个（已安装智能表）
- 公寓电表：216个（已安装智能表）
- 安保人员：21人（内保3人，外保18人）
- 保洁人员：12人
- 道闸系统：3个出入口（被第三方控制）

### 核心痛点
1. 77个监控摄像头故障，故障率38.5%
2. 204个厂房水电表需人工抄表
3. 安保人员过多，人力成本高
4. 道闸被第三方控制，每年需缴纳运营费
5. 缺乏统一的园区管理平台
""",
            "requirement_summary": """
## 核心需求
1. 修复77个故障监控摄像头
2. 实现204个厂房水电表远程抄表
3. 通过AI技术减少安保人员5-8人（从21人降至13-16人）
4. 收回3个出入口道闸控制权
5. 建设统一的智慧园区管理平台
6. 预算范围：100-300万
""",
            "web_search_results": ""
        }

    # 使用上下文管理器获取优化的上下文
    context = context_manager.build_context_for_agent(agent_name, project_data)

    # 构建上下文数据字典
    context_data = {
        'project_name': context.get('project_name', '智慧城市项目'),
        'scenario_type': context.get('scenario_type', '智慧园区'),
        'budget': context.get('budget', '未提供'),
        'location': context.get('location', ''),
        'timeline': context.get('timeline', ''),
        'stakeholders': context.get('stakeholders', ''),
        'solution_strategy': context.get('solution_strategy', ''),
        'merged_analysis_content': context.get('merged_analysis_content', ''),
        'requirement_summary': context.get('requirement_summary', '暂无需求分析信息'),
        'web_search_results': context.get('web_search_results', '')
    }

    # 构建完整Prompt
    full_prompt = prompt_manager.build_full_prompt(
        agent_name=agent_name,
        context_data=context_data,
        include_global_rules=True
    )

    # 显示Prompt统计信息
    print(f"📊 Prompt统计信息:")
    print(f"   - 总长度: {len(full_prompt):,} 字符")
    print(f"   - 总行数: {len(full_prompt.splitlines())} 行")
    print(f"\n")

    # 显示Prompt内容
    print(f"{'='*80}")
    print(f"完整Prompt内容:")
    print(f"{'='*80}\n")

    print(full_prompt)

    print(f"\n{'='*80}")
    print(f"Prompt内容结束")
    print(f"{'='*80}\n")


def main():
    """主函数"""
    import io

    # 设置UTF-8编码输出
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

    # 检查命令行参数
    if len(sys.argv) < 2:
        print("使用方法:")
        print("  python show_prompt.py <agent_name>")
        print("\n可用的Agent:")
        print("  - requirement_analysis   (需求分析)")
        print("  - solution_design        (方案设计)")
        print("  - outline_generation     (大纲生成)")
        print("  - detail_writing         (细节撰写)")
        print("  - ppt_generation         (PPT生成)")
        print("\n示例:")
        print("  python show_prompt.py solution_design")
        sys.exit(1)

    agent_name = sys.argv[1]

    # 支持的Agent列表
    supported_agents = [
        "requirement_analysis",
        "solution_design",
        "outline_generation",
        "detail_writing",
        "ppt_generation"
    ]

    if agent_name not in supported_agents:
        print(f"❌ 不支持的Agent: {agent_name}")
        print(f"   支持的Agent: {', '.join(supported_agents)}")
        sys.exit(1)

    # 显示Prompt
    show_prompt(agent_name)


if __name__ == "__main__":
    main()
