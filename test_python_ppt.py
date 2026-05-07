"""
测试PythonPPT引擎
"""

import sys
import os
import io

# 设置stdout编码为UTF-8
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

sys.path.append(os.path.join(os.path.dirname(__file__), 'backend', 'services', 'ppt', 'engines'))

from PythonPPTEngine import PythonPPTEngine

def test_engine():
    """测试PPT引擎"""
    print("[TEST] 测试PythonPPT引擎...")

    try:
        # 创建引擎实例
        engine = PythonPPTEngine()
        print("[OK] 引擎创建成功")

        # 准备测试内容
        test_content = {
            'title': '测试PPT',
            'slides': [
                {
                    'type': 'title',
                    'title': '智慧城市解决方案',
                    'subtitle': 'Python引擎生成测试',
                    'footer': 'SmartCity System'
                },
                {
                    'type': 'content',
                    'title': '核心功能',
                    'content': [
                        {
                            'type': 'bullet',
                            'points': ['智能化数据分析', '可视化展示', '自动化报告生成']
                        }
                    ]
                }
            ]
        }

        # 准备样式配置
        test_style = {
            'colors': {
                'primary': '#0070C0',
                'secondary': '#00B0F0'
            },
            'fonts': {
                'title': {
                    'name': 'Microsoft YaHei',
                    'size': 32,
                    'bold': True
                }
            }
        }

        print("[INFO] 开始生成PPT...")

        # 生成PPT
        result = engine.generate(test_content, test_style)

        print("[OK] PPT生成成功!")
        print(f"[INFO] 文件路径: {result['file_path']}")
        print(f"[INFO] 文件大小: {result['file_size']} bytes")

        # 尝试打开文件
        if os.path.exists(result['file_path']):
            print(f"[OK] 文件已创建: {result['file_path']}")
            os.startfile(result['file_path'])
        else:
            print("[ERROR] 文件未找到")

        return True

    except Exception as e:
        print(f"[ERROR] 测试失败: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_engine()
    sys.exit(0 if success else 1)
