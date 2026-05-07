"""
PPT生成Agent - 基于实际内容动态生成
使用python-pptx，根据项目内容动态决定页数
"""

import sys
import json
import os
import re
from datetime import datetime

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), '../../output/ppt-mcp')

def log(message):
    timestamp = datetime.now().strftime('%H:%M:%S')
    print(f"[{timestamp}] {message}", file=sys.stderr, flush=True)

def parse_content_to_slides(content, project_name):
    """解析项目内容为幻灯片数据"""
    slides = []

    # 按照标题、段落、项目符号解析
    lines = content.split('\n')

    current_slide = None
    current_content = []

    for line in lines:
        line = line.strip()
        if not line:
            continue

        # 检测是否是标题（# 标记或数字开头的标题）
        if line.startswith('# ') or re.match(r'^[一二三四五六七八九十\d]+[、\.]\s*', line):
            # 保存当前幻灯片
            if current_slide and current_content:
                current_slide['content'] = current_content
                slides.append(current_slide)

            # 创建新幻灯片
            title = line.lstrip('#').strip()
            current_slide = {'title': title, 'content': []}
            current_content = []

        # 检测项目符号
        elif line.startswith('-') or line.startswith('•') or line.startswith('*'):
            bullet_text = line.lstrip('-•*').strip()
            if bullet_text and current_slide is not None:
                current_content.append(bullet_text)

        # 普通段落
        elif line and current_slide is not None:
            current_content.append(line)

    # 保存最后一个幻灯片
    if current_slide and current_content:
        current_slide['content'] = current_content
        slides.append(current_slide)

    # 如果没有解析到任何内容，返回默认标题页
    if not slides:
        slides = [{'title': project_name, 'content': ['项目概述']}]

    return slides

def create_slide_from_data(prs, slide_data, index):
    """根据数据创建一页幻灯片"""
    from pptx.util import Pt

    if index == 0:
        # 标题页
        slide = prs.slides.add_slide(prs.slide_layouts[0])
        title = slide.shapes.title
        subtitle = slide.placeholders[1] if len(slide.placeholders) > 1 else None

        title.text = slide_data['title']
        if subtitle and 'content' in slide_data and slide_data['content']:
            subtitle.text = slide_data['content'][0] if slide_data['content'] else ''

        # 设置字体
        title.text_frame.paragraphs[0].font.size = Pt(44)
        title.text_frame.paragraphs[0].font.bold = True

    else:
        # 内容页
        slide = prs.slides.add_slide(prs.slide_layouts[1])
        shapes = slide.shapes
        title_shape = shapes.title
        body_shape = shapes.placeholders[1]

        title_shape.text = slide_data['title']

        # 添加内容
        tf = body_shape.text_frame
        tf.clear()

        content = slide_data.get('content', [])
        if not content:
            content = [slide_data['title']]

        for i, point in enumerate(content):
            if i == 0:
                p = tf.paragraphs[0]
            else:
                p = tf.add_paragraph()
            p.text = point
            p.level = 0
            p.font.size = Pt(18)

def create_default_ppt(prs, project_name, scenario_type):
    """创建默认的8页PPT（当没有内容时）"""
    from pptx.util import Pt

    # 1. 标题页
    title_slide = prs.slides.add_slide(prs.slide_layouts[0])
    title_slide.shapes.title.text = project_name
    if len(title_slide.placeholders) > 1:
        title_slide.placeholders[1].text = f"{scenario_type}解决方案"
    title_slide.shapes.title.text_frame.paragraphs[0].font.size = Pt(44)
    title_slide.shapes.title.text_frame.paragraphs[0].font.bold = True

    # 其他7页...
    default_slides = [
        "项目背景",
        "解决方案概述",
        "核心功能",
        "技术优势",
        "实施计划",
        "预期效益",
        "谢谢"
    ]

    default_content = {
        "项目背景": ["城市化进程加速", "信息化需求日益增长", "智慧城市建设成为趋势", "技术创新带来新机遇"],
        "解决方案概述": ["物联网感知层：实时数据采集", "大数据分析平台：智能决策", "智能应用系统：多场景应用", "综合运营中心：统一管理"],
        "核心功能": ["智能监控：实时监测预警", "数据分析：多维洞察", "应急响应：快速处置", "便民服务：提升体验"],
        "技术优势": ["先进AI算法，智能预测", "高可靠性架构", "灵活扩展能力", "完善安全体系"],
        "实施计划": ["第一阶段：基础设施", "第二阶段：系统部署", "第三阶段：试运行优化", "第四阶段：正式运营"],
        "预期效益": ["提升管理效率30%+", "降低运营成本25%", "提高满意度20%", "数据驱动决策"],
        "谢谢": ["智慧城市，让生活更美好"]
    }

    for i, slide_title in enumerate(default_slides, 1):
        slide = prs.slides.add_slide(prs.slide_layouts[1])
        slide.shapes.title.text = slide_title

        tf = slide.placeholders[1].text_frame
        tf.clear()

        content = default_content.get(slide_title, [])
        for j, point in enumerate(content):
            if j == 0:
                p = tf.paragraphs[0]
            else:
                p = tf.add_paragraph()
            p.text = point
            p.level = 0
            p.font.size = Pt(18)

def create_ppt_with_pythonpptx(project_data):
    """使用python-pptx创建PPT"""
    try:
        from pptx import Presentation

        project_name = project_data.get('name', '智慧城市项目')
        scenario_type = project_data.get('scenarioType', '智慧城市')

        # 获取项目内容（优先级：pptContent > detailWritingDocuments > detailWriting > outlineGeneration > solutionDesign）
        ppt_content = project_data.get('pptContent', '')
        detail_writing = project_data.get('detailWriting', '')
        detail_writing_docs = project_data.get('detailWritingDocuments', [])
        outline_generation = project_data.get('outlineGeneration', '')
        solution_design = project_data.get('solutionDesign', '')

        # 选择内容源
        if ppt_content and ppt_content.strip():
            main_content = ppt_content
            content_source = 'PPT内容'
        # 处理 detailWritingDocuments 数组格式
        elif isinstance(detail_writing_docs, list) and len(detail_writing_docs) > 0:
            # 找到被选中的文档，或使用第一个文档
            selected_doc = None
            for doc in detail_writing_docs:
                if doc.get('selectedForPPT'):
                    selected_doc = doc
                    break

            if not selected_doc:
                selected_doc = detail_writing_docs[0]

            main_content = selected_doc.get('content', '')
            content_source = f"细节撰写文档: {selected_doc.get('name', '未命名')}"
            log(f"[PPT生成] 使用文档: {selected_doc.get('name', '未命名')}")
        elif detail_writing and detail_writing.strip():
            main_content = detail_writing
            content_source = '细节撰写'
        elif outline_generation and outline_generation.strip():
            main_content = outline_generation
            content_source = '大纲生成'
        elif solution_design and solution_design.strip():
            main_content = solution_design
            content_source = '方案设计'
        else:
            main_content = ''
            content_source = '默认模板'

        # 确保输出目录存在
        os.makedirs(OUTPUT_DIR, exist_ok=True)

        log(f"[PPT生成] 项目: {project_name}")
        log(f"[PPT生成] 内容来源: {content_source}")
        log(f"[PPT生成] 内容长度: {len(main_content)} 字符")

        # 创建演示文稿
        prs = Presentation()

        # 根据内容生成PPT
        if main_content and content_source != '默认模板':
            log(f"[PPT生成] 解析内容并生成PPT...")
            log(f"[PPT生成] 原始内容预览: {main_content[:200]}...")

            slides_data = parse_content_to_slides(main_content, project_name)
            log(f"[PPT生成] 解析到 {len(slides_data)} 页")

            # 显示每页的详细信息
            for i, slide in enumerate(slides_data):
                content_count = len(slide_data.get('content', []))
                log(f"[PPT生成]   第 {i+1} 页: '{slide_data['title']}' (内容点数: {content_count})")

            # 创建幻灯片
            for i, slide_data in enumerate(slides_data):
                create_slide_from_data(prs, slide_data, i)
                log(f"[PPT生成]   ✅ 第 {i+1} 页创建完成")
        else:
            log(f"[PPT生成] 使用默认模板（8页）...")
            create_default_ppt(prs, project_name, scenario_type)

        # 保存文件
        safe_name = "".join(c for c in project_name if c.isalnum() or c in (' ', '-', '_')).strip()
        filename = f"{safe_name}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pptx"
        output_path = os.path.join(OUTPUT_DIR, filename)

        log(f"[PPT生成] 保存文件: {filename}")
        prs.save(output_path)

        slide_count = len(prs.slides)
        log(f"[PPT生成] ✅ 成功！共 {slide_count} 页")

        return {
            'success': True,
            'file_path': output_path,
            'filename': filename,
            'presentation_id': f'pres_{datetime.now().timestamp()}',
            'slide_count': slide_count,
            'content_source': content_source,
            'direct_mode': True
        }

    except ImportError:
        log("[PPT生成] ❌ python-pptx 未安装")
        return {
            'success': False,
            'error': 'python-pptx 库未安装，请运行: pip install python-pptx'
        }
    except Exception as e:
        log(f"[PPT生成] ❌ 失败: {str(e)}")
        import traceback
        log(f"[PPT生成] 错误详情: {traceback.format_exc()}")
        return {
            'success': False,
            'error': str(e)
        }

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

        # 调试：输出完整的project_data结构
        log("="*60)
        log("[调试] 接收到项目数据")
        log(f"[调试] 项目名称: {project_data.get('name', '未知')}")
        log(f"[调试] 场景类型: {project_data.get('scenarioType', '未知')}")

        # 列出所有字段
        log(f"[调试] 所有字段: {list(project_data.keys())}")

        # 检查各个内容字段
        for key in ['pptContent', 'detailWriting', 'outlineGeneration', 'solutionDesign', 'detailWritingDocuments']:
            value = project_data.get(key, '')
            if isinstance(value, str):
                log(f"[调试] {key}: {len(value)} 字符 (前100字符: {value[:100]}...)")
            elif isinstance(value, list):
                log(f"[调试] {key}: 列表，包含 {len(value)} 个项目")
                if len(value) > 0 and isinstance(value[0], dict):
                    for i, item in enumerate(value[:2]):  # 只显示前2个
                        log(f"[调试]   - [{i}] {item.get('name', '未命名')}: {len(item.get('content', ''))} 字符")
            elif value is not None:
                log(f"[调试] {key}: {type(value).__name__}")
        log("="*60)

        # 生成PPT
        result = create_ppt_with_pythonpptx(project_data)

        print(json.dumps(result, ensure_ascii=False, indent=2))

    except Exception as e:
        log(f"[主程序] ❌ 错误: {str(e)}")
        result = {'success': False, 'error': str(e)}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()
