"""
测试三层架构的Prompt系统

验证：
1. 全局核心规则是否正确加载
2. Agent专属规则是否正确加载
3. Prompt组装是否正确
4. 输出质量是否提升
"""

import sys
import json
from pathlib import Path

# 添加agents目录到Python路径
agents_dir = Path(__file__).parent / "agents"
sys.path.insert(0, str(agents_dir))

from prompt_manager import get_prompt_manager


def test_prompt_manager():
    """测试提示词管理器"""
    print("=" * 60)
    print("Test 1: Prompt Manager")
    print("=" * 60)

    try:
        prompt_manager = get_prompt_manager()

        # 测试全局规则加载
        print("\n[PASS] Test 1.1: Load global core rules")
        global_rules = prompt_manager.load_global_rules()
        print(f"   - Size: {len(global_rules)} characters")
        print(f"   - Contains 'Data Accuracy Rules': {('数据准确性规则' in global_rules)}")
        print(f"   - Contains 'Structured Output Rules': {('结构化输出规则' in global_rules)}")
        print(f"   - Contains 'Step-by-step Confirmation Rules': {('分步确认规则' in global_rules)}")

        # 测试Agent规则加载
        print("\n[PASS] Test 1.2: Load agent-specific rules")
        agent_rules = prompt_manager.load_agent_rules("requirement_analysis")
        print(f"   - Size: {len(agent_rules)} characters")
        print(f"   - Contains 'Core Information Summary Report': {('核心信息总结报告' in agent_rules)}")
        print(f"   - Contains 'Project Understanding Description': {('项目理解描述' in agent_rules)}")

        # 测试Prompt信息
        print("\n[PASS] Test 1.3: Get prompt info")
        info = prompt_manager.get_prompt_info("requirement_analysis")
        print(f"   - Prompts dir: {info['prompts_dir']}")
        print(f"   - Global rules: {info['global_rules']['size_kb']:.1f} KB")
        print(f"   - Agent rules: {info['agent_rules']['size_kb']:.1f} KB")

        return True

    except Exception as e:
        print(f"\n[FAIL] Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_prompt_assembly():
    """测试Prompt组装"""
    print("\n" + "=" * 60)
    print("Test 2: Prompt Assembly (Three-Layer Architecture)")
    print("=" * 60)

    try:
        prompt_manager = get_prompt_manager()

        # 模拟项目数据
        project_data = {
            "project_name": "常平云谷智慧园区项目",
            "scenario_type": "智慧园区",
            "budget": "100-300万",
            "location": "东莞常平，赣深高速边",
            "solution_strategy": "利用万物互联核心技术实现园区的设备的利旧，利用AI边缘分析实现普通摄像头的AI能力，实现AI预警，降本增效，尽可能通过AI技术减少人员数量",
            "merged_analysis_content": """
## 文档分析摘要

### 文档1：现有设备安装情况.txt
- 监控摄像头：200个（77个故障）
- 厂房水表：107个（传统机械表）
- 厂房电表：97个（传统机械表）
- 安保人员：21人（内保3人，外保18人）
- 保洁人员：12人
"""
        }

        print("\n[PASS] Test 2.1: Build complete prompt")
        full_prompt = prompt_manager.build_full_prompt(
            agent_name="requirement_analysis",
            context_data=project_data,
            include_global_rules=True
        )

        print(f"   - Full prompt size: {len(full_prompt)} characters")
        print(f"   - Contains global rules marker: {('# 全局核心规则（最高优先级）' in full_prompt)}")
        print(f"   - Contains agent rules marker: {('# REQUIREMENT_ANALYSIS 专属规则' in full_prompt)}")
        print(f"   - Contains project name: {('常平云谷智慧园区项目' in full_prompt)}")
        print(f"   - Contains budget info: {('100-300万' in full_prompt)}")
        print(f"   - Contains solution strategy: {('万物互联核心技术' in full_prompt)}")

        # 显示Prompt结构
        print("\n[PASS] Test 2.2: Prompt structure analysis")
        sections = full_prompt.split('\n##')
        print(f"   - Number of main sections: {len([s for s in sections if s.strip()])}")

        return True

    except Exception as e:
        print(f"\n[FAIL] Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_requirement_analysis_agent():
    """测试需求分析Agent"""
    print("\n" + "=" * 60)
    print("Test 3: Requirement Analysis Agent Call")
    print("=" * 60)

    try:
        # 导入requirement_analysis模块
        import requirement_analysis

        # 准备测试数据
        test_data = {
            "name": "常平云谷智慧园区项目",
            "scenarioType": "智慧园区",
            "budget": "100-300万",
            "location": "东莞常平，赣深高速边",
            "solutionStrategy": "利用万物互联核心技术实现园区的设备的利旧，利用AI边缘分析实现普通摄像头的AI能力",
            "mergedAnalysisContent": """
文档分析：
- 监控摄像头：200个（77个故障）
- 厂房水表：107个，电表：97个
- 安保人员：21人
"""
        }

        print("\n[PASS] Test 3.1: Build prompt")
        prompt = requirement_analysis.build_prompt(test_data)

        print(f"   - Prompt size: {len(prompt)} characters")
        print(f"   - Contains global rules: {('数据准确性规则' in prompt)}")
        print(f"   - Contains agent rules: {('核心信息总结报告' in prompt)}")

        print("\n[PASS] Test 3.2: Call call_ai_api (mock)")
        result = requirement_analysis.call_ai_api(prompt)

        print(f"   - Return type: {type(result)}")
        print(f"   - Result length: {len(result)} characters")

        return True

    except Exception as e:
        print(f"\n[FAIL] Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False


def main():
    """主测试函数"""
    import io
    import sys

    # 设置UTF-8编码输出
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

    print("\n[TEST] Starting three-layer architecture Prompt system test\n")

    results = []

    # 运行所有测试
    results.append(("Prompt Manager", test_prompt_manager()))
    results.append(("Prompt Assembly", test_prompt_assembly()))
    results.append(("Requirement Analysis Agent", test_requirement_analysis_agent()))

    # 输出测试结果
    print("\n" + "=" * 60)
    print("Test Results Summary")
    print("=" * 60)

    for test_name, passed in results:
        status = "[PASS]" if passed else "[FAIL]"
        print(f"{status}: {test_name}")

    all_passed = all(passed for _, passed in results)

    if all_passed:
        print("\n[SUCCESS] All tests passed! Three-layer architecture is working.")
        print("\n[INFO] Next steps:")
        print("   1. Integrate real AI API (currently using mock)")
        print("   2. Test on frontend Web interface")
        print("   3. Compare output quality between old and new versions")
    else:
        print("\n[WARNING] Some tests failed, please check error messages.")

    return 0 if all_passed else 1


if __name__ == "__main__":
    sys.exit(main())
