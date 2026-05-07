"""
需求分析Agent - Python模板

这是您的Python Agent与Node.js后端集成的模板。
请将您原有的Agent逻辑移植到这里。
"""

import sys
import json

def analyze_requirement(project_data):
    """
    执行需求分析

    Args:
        project_data (dict): 项目数据，包含：
            - name: 项目名称
            - scenarioType: 场景类型
            - budget: 预算
            - timeline: 时间线
            - stakeholders: 干系人
            - files: 上传的文件列表

    Returns:
        dict: 分析结果，包含：
            - rawResult: 原始输出（markdown格式）
            - report1: 第一份报告
            - report2: 第二份报告
    """

    print(f"🔍 开始分析项目: {project_data.get('name')}", file=sys.stderr)

    # ============ 在这里集成您原有的Agent逻辑 ============
    #
    # 示例结构：
    #
    # 1. 处理上传的文件
    #    for file in project_data.get('files', []):
    #        analyze_file(file)
    #
    # 2. 调用您的Skills
    #    result = skill_analyze_scenario(project_data)
    #
    # 3. 调用AI模型（如果需要）
    #    ai_result = call_ai_model(prompt)
    #
    # 4. 生成报告
    #    report1 = generate_core_report(...)
    #    report2 = generate_understanding_report(...)
    #
    # ============================================================

    # 临时实现（请替换为您的实际逻辑）
    report1_content = f"""
# 项目核心信息总结报告

## 模块一：项目背景与规模
- 项目名称：{project_data.get('name')}
- 场景类型：{project_data.get('scenarioType')}
- 预算范围：{project_data.get('budget')}
- 交付时间：{project_data.get('timeline')}

## 模块二：现有建设与系统使用情况
待分析...

## 模块三：痛点难点及关注点
待分析...

## 模块四：软硬件投入情况
待分析...

## 模块五：项目建设目标
待分析...

## 模块六：方案解决对策核心要点
待分析...

## 模块七：信息来源汇总表
待分析...
    """

    report2_content = f"""
# 项目理解描述报告

## 章节一：项目核心定位
待分析...

## 章节二：软件模块梳理
待分析...

## 章节三：建设边界界定
待分析...

## 章节四：技术适配初步方向
待分析...

## 章节五：实施建议
待分析...
    """

    raw_result = f"{report1_content}\n\n===第二份报告：项目理解描述报告===\n\n{report2_content}"

    result = {
        "rawResult": raw_result,
        "report1": report1_content.strip(),
        "report2": report2_content.strip()
    }

    print(f"✅ 分析完成", file=sys.stderr)
    return result


def main():
    """
    主函数：从命令行参数读取数据并执行分析
    """
    if len(sys.argv) < 2:
        print("错误：缺少项目数据参数", file=sys.stderr)
        print("用法: python requirement_analysis.py '<project_data_json>'", file=sys.stderr)
        sys.exit(1)

    try:
        # 读取项目数据
        project_data_json = sys.argv[1]
        project_data = json.loads(project_data_json)

        # 执行分析
        result = analyze_requirement(project_data)

        # 输出结果（JSON格式，供Node.js读取）
        print(json.dumps(result, ensure_ascii=False))

    except json.JSONDecodeError as e:
        print(f"错误：JSON解析失败 - {e}", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"错误：{e}", file=sys.stderr)
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()
