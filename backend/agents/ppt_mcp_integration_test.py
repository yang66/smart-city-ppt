"""
PPT生成Agent - 测试版本（不依赖MCP Server）
用于测试前端集成
"""

import sys
import json
import os
from datetime import datetime

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), '../../output/ppt-mcp')

def log(message):
    timestamp = datetime.now().strftime('%H:%M:%S')
    print(f"[{timestamp}] {message}", file=sys.stderr, flush=True)

def main():
    try:
        # 从stdin读取JSON数据
        input_data = sys.stdin.read()

        if not input_data:
            result = {'success': False, 'error': '未接收到项目数据'}
            print(json.dumps(result, ensure_ascii=False))
            sys.exit(1)

        # 解析JSON
        project_data = json.loads(input_data)
        project_name = project_data.get('name', '未知项目')

        log(f"[测试版] 开始处理项目: {project_name}")
        log(f"[测试版] 注意：这是测试版本，不会真正生成PPT文件")
        log(f"[测试版] MCP Server 正在安装中，请稍后...")

        # 确保输出目录存在
        os.makedirs(OUTPUT_DIR, exist_ok=True)

        # 模拟生成过程
        log("[测试版] Step 1/6: 创建演示文稿...")
        import time
        time.sleep(0.5)

        log("[测试版] Step 2/6: 应用专业设计主题...")
        time.sleep(0.5)

        log("[测试版] Step 3/6: 创建幻灯片...")
        time.sleep(0.5)

        log("[测试版] Step 4/6: 优化幻灯片文本...")
        time.sleep(0.5)

        log("[测试版] Step 5/6: 保存演示文稿...")
        time.sleep(0.5)

        # 生成安全的文件名
        safe_name = "".join(c for c in project_name if c.isalnum() or c in (' ', '-', '_')).strip()
        filename = f"{safe_name}_测试版_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pptx"
        output_path = os.path.join(OUTPUT_DIR, filename)

        log("[测试版] Step 6/6: 完成")

        # 返回成功结果
        result = {
            'success': True,
            'file_path': output_path,
            'filename': filename,
            'presentation_id': 'test_pres_001',
            'test_mode': True,
            'message': 'MCP Server 正在安装中，这是测试模式返回'
        }

        print(json.dumps(result, ensure_ascii=False, indent=2))

    except Exception as e:
        log(f"[测试版] ❌ 错误: {str(e)}")
        import traceback
        log(f"[测试版] 错误详情: {traceback.format_exc()}")
        result = {'success': False, 'error': str(e)}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()
