"""
需求分析Agent - 简化版
直接输出简单的JSON，避免编码问题
"""

import sys
import json

def analyze(project_data):
    """
    执行需求分析

    输入: project_data (dict)
    输出: dict with rawResult, report1, report2
    """
    name = project_data.get('name', '未命名项目')
    scenario_type = project_data.get('scenarioType', '智慧园区')

    # 构建报告
    report1 = f"""# 项目核心信息总结报告

## 模块一：项目背景与规模
- 项目名称：{name}
- 场景类型：{scenario_type}
- 预算范围：{project_data.get('budget', '未提供')}
- 交付时间：{project_data.get('timeline', '未提供')}

## 模块二：现有建设与系统使用情况
基于上传文档分析，待详细实现

## 模块三：痛点难点及关注点
待详细分析

## 模块四：软硬件投入情况
待详细分析

## 模块五：项目建设目标
总体目标：建设智慧{scenario_type}

## 模块六：方案解决对策核心要点
待详细设计

## 模块七：信息来源汇总表
数据来源：项目文档和AI知识库
"""

    raw_result = report1  # 暂时只有一份报告

    return {
        "rawResult": raw_result,
        "report1": report1,
        "report2": ""
    }

def main():
    """主函数"""
    if len(sys.argv) < 2:
        # 返回错误信息（纯ASCII）
        result = {
            "success": False,
            "error": "Missing project data parameter"
        }
        print(json.dumps(result))
        sys.exit(1)

    try:
        # 读取输入
        project_data = json.loads(sys.argv[1])

        # 执行分析
        result = analyze(project_data)

        # 输出结果
        print(json.dumps(result, ensure_ascii=True))

    except Exception as e:
        # 返回错误（纯ASCII）
        result = {
            "success": False,
            "error": str(e).encode('ascii', 'ignore').decode('ascii')
        }
        print(json.dumps(result))
        sys.exit(1)

if __name__ == "__main__":
    main()
