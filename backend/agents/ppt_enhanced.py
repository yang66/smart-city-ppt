"""
增强的PPT生成Agent - 支持模板、字体、图表、预览
"""

import sys
import json
import os
from datetime import datetime
from pptx import Presentation
from pptx.util import Pt, Inches
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor
import re
import io

# 设置UTF-8编码（Windows兼容性）
if sys.platform == 'win32':
    sys.stdin = io.TextIOWrapper(sys.stdin.buffer, encoding='utf-8')
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), '../../output/ppt-enhanced')

def log(message):
    timestamp = datetime.now().strftime('%H:%M:%S')
    print(f"[{timestamp}] {message}", file=sys.stderr, flush=True)

def clean_text(text):
    """清理文本，确保是有效的UTF-8字符串"""
    if not isinstance(text, str):
        text = str(text)
    cleaned = ''.join(char for char in text if ord(char) < 0xD800 or ord(char) > 0xDFFF)
    return cleaned

# ==================== 模板配置 ====================

PPT_TEMPLATES = {
    "modern_business": {
        "name": "现代商务",
        "description": "适合企业汇报、商业方案",
        "colors": {
            "primary": (0, 112, 192),
            "secondary": (255, 255, 255),
            "accent": (0, 176, 240),
            "text": (51, 51, 51),
            "background": (230, 240, 250)
        },
        "fonts": {
            "title": "Microsoft YaHei",
            "content": "Microsoft YaHei",
            "title_size": 44,
            "content_size": 18
        },
        "layouts": ["title", "content", "two_column", "chart"]
    },
    "technology": {
        "name": "科技风",
        "description": "适合科技、AI、数据主题",
        "colors": {
            "primary": (0, 120, 215),
            "secondary": (255, 255, 255),
            "accent": (255, 140, 0),
            "text": (51, 51, 51),
            "background": (245, 250, 255)
        },
        "fonts": {
            "title": "Microsoft YaHei",
            "content": "Microsoft YaHei",
            "title_size": 40,
            "content_size": 16
        },
        "layouts": ["title", "content", "chart", "data_table"]
    },
    "government": {
        "name": "政府红",
        "description": "适合政府项目、公共服务",
        "colors": {
            "primary": (198, 47, 47),
            "secondary": (255, 255, 255),
            "accent": (255, 152, 0),
            "text": (51, 51, 51),
            "background": (255, 248, 245)
        },
        "fonts": {
            "title": "SimHei",
            "content": "SimHei",
            "title_size": 44,
            "content_size": 18
        },
        "layouts": ["title", "content", "two_column"]
    },
    "minimal": {
        "name": "极简风",
        "description": "简洁现代，突出内容",
        "colors": {
            "primary": (0, 0, 0),
            "secondary": (255, 255, 255),
            "accent": (128, 128, 128),
            "text": (0, 0, 0),
            "background": (250, 250, 250)
        },
        "fonts": {
            "title": "Microsoft YaHei Light",
            "content": "Microsoft YaHei",
            "title_size": 48,
            "content_size": 16
        },
        "layouts": ["title", "content"]
    }
}

# 字体配置
FONT_OPTIONS = {
    "microsoft_yahei": {
        "name": "微软雅黑",
        "family": "Microsoft YaHei",
        "title_size": 44,
        "content_size": 18
    },
    "simhei": {
        "name": "黑体",
        "family": "SimHei",
        "title_size": 44,
        "content_size": 18
    },
    "kaiti": {
        "name": "楷体",
        "family": "KaiTi",
        "title_size": 44,
        "content_size": 18
    },
    "fangsong": {
        "name": "仿宋",
        "family": "FangSong",
        "title_size": 44,
        "content_size": 18
    }
}

def get_available_templates():
    """获取可用模板列表"""
    return [
        {
            'id': key,
            'name': value['name'],
            'description': value['description'],
            'colors': {
                'primary': _color_to_hex(value['colors']['primary']),
                'accent': _color_to_hex(value['colors']['accent'])
            }
        }
        for key, value in PPT_TEMPLATES.items()
    ]

def get_available_fonts():
    """获取可用字体列表"""
    return [
        {
            'id': key,
            'name': value['name']
        }
        for key, value in FONT_OPTIONS.items()
    ]

def _color_to_hex(rgb_tuple):
    """将RGB元组转换为十六进制"""
    r, g, b = rgb_tuple
    return f"#{r:02x}{g:02x}{b:02x}"

def _to_rgbcolor(rgb_tuple):
    """将RGB元组转换为RGBColor对象"""
    r, g, b = rgb_tuple
    return RGBColor(r, g, b)

# ==================== 图表检测 ====================

def detect_charts_in_content(slides):
    """检测内容中是否需要图表"""
    chart_hints = {
        'bar_chart': ['柱状图', '条形图', '对比', '增长', '数据对比', '排名'],
        'pie_chart': ['占比', '比例', '百分比', '分布', '饼图'],
        'line_chart': ['趋势', '变化', '增长曲线', '时间序列', '历史'],
        'table': ['表格', '数据表', '对比如下']
    }

    chart_suggestions = []

    for i, slide in enumerate(slides):
        slide_title = slide.get('title', '')
        slide_content = slide.get('content', [])
        content_text = ' '.join(slide_content)

        # 检测每个图表类型
        for chart_type, keywords in chart_hints.items():
            for keyword in keywords:
                if keyword in slide_title or keyword in content_text:
                    chart_suggestions.append({
                        'slide_index': i,
                        'slide_title': slide_title,
                        'chart_type': chart_type,
                        'hint': keyword
                    })
                    break

    return chart_suggestions

def create_chart(slide, chart_type, title, data):
    """在幻灯片上创建图表"""
    try:
        # 检测数据类型
        if isinstance(data, dict) and 'categories' in data and 'values' in data:
            categories = data['categories']
            values = data['values']

            # 计算图表位置
            left = Inches(1)
            top = Inches(2)
            width = Inches(8)
            height = Inches(4.5)

            if chart_type == 'bar_chart':
                chart_type_enum = 51  # 柱状图
            elif chart_type == 'pie_chart':
                chart_type_enum = 5  # 饼图
            elif chart_type == 'line_chart':
                chart_type_enum = 4  # 折线图
            else:
                chart_type_enum = 51

            # 添加图表
            chart = slide.shapes.add_chart(
                chart_type_enum,
                left, top, width, height
            )

            # 设置图表数据
            chart_data = chart.chart
            chart_data.has_title = True
            chart.chart_title.text_frame.text = title

            worksheet = chart_data.worksheet
            worksheet.delete_rows(1, worksheet.max_row)

            # 设置类别和值
            for col_idx, col_name in enumerate([title] + categories, start=1):
                worksheet.cell(1, col_idx + 1).value = col_name

            for row_idx, value in enumerate(values, start=2):
                worksheet.cell(row_idx, 1).value = categories[row_idx - 2]
                if isinstance(values[row_idx - 2], list):
                    for col_idx, val in enumerate(values[row_idx - 2], start=2):
                        worksheet.cell(row_idx, col_idx + 1).value = val
                else:
                    worksheet.cell(row_idx, 2).value = values[row_idx - 2]

            return True
    except Exception as e:
        log(f"[图表] 创建失败: {str(e)}")
        return False

# ==================== 模板应用 ====================

def apply_template_to_slide(slide, slide_data, template_config, slide_index):
    """将模板应用到幻灯片"""
    try:
        template = PPT_TEMPLATES.get(template_config.get('template_id', 'modern_business'))
        colors = template['colors']
        fonts = template['fonts']

        # 应用背景色
        try:
            slide.background.fill.solid()
            slide.background.fill.fore_color.rgb = _to_rgbcolor(colors['background'])
        except:
            pass

        # 设置标题样式
        if slide.shapes.title:
            title = slide.shapes.title
            title.text = clean_text(slide_data.get('title', ''))
            title.text_frame.paragraphs[0].font.size = Pt(fonts['title_size'])
            title.text_frame.paragraphs[0].font.bold = True
            title.text_frame.paragraphs[0].font.color.rgb = _to_rgbcolor(colors['primary'])
            title.text_frame.paragraphs[0].font.name = fonts['title']

        # 设置内容样式
        content = slide_data.get('content', [])
        if content and slide.placeholders:
            for placeholder in slide.placeholders:
                if placeholder.placeholder_format.idx != 14:  # 不是标题占位符
                    tf = placeholder.text_frame
                    tf.clear()

                    for j, point in enumerate(content):
                        if j == 0:
                            p = tf.paragraphs[0]
                        else:
                            p = tf.add_paragraph()

                        p.text = clean_text(str(point))
                        p.font.size = Pt(fonts['content_size'])
                        p.font.color.rgb = _to_rgbcolor(colors['text'])
                        p.font.name = fonts['content']
                        p.space_after = Pt(12)

        return True
    except Exception as e:
        log(f"[模板应用] 失败: {str(e)}")
        return False

# ==================== 预览生成 ====================

def create_preview(template_id, font_id):
    """创建模板预览"""
    try:
        prs = Presentation()
        template = PPT_TEMPLATES.get(template_id, PPT_TEMPLATES['modern_business'])
        fonts = FONT_OPTIONS.get(font_id, FONT_OPTIONS['microsoft_yahei'])

        # 创建标题页预览
        slide_layout = prs.slide_layouts[0]
        slide = prs.slides.add_slide(slide_layout)

        title = slide.shapes.title
        title.text = "预览标题"
        title.text_frame.paragraphs[0].font.size = Pt(fonts['title_size'])
        title.text_frame.paragraphs[0].font.bold = True
        title.text_frame.paragraphs[0].font.color.rgb = _to_rgbcolor(template['colors']['primary'])
        title.text_frame.paragraphs[0].font.name = fonts['family']

        # 创建内容页预览
        slide_layout2 = prs.slide_layouts[1]
        slide2 = prs.slides.add_slide(slide_layout2)

        slide2.shapes.title.text = "内容页示例"
        slide2.shapes.title.text_frame.paragraphs[0].font.size = Pt(fonts['title_size'] - 4)
        slide2.shapes.title.text_frame.paragraphs[0].font.color.rgb = _to_rgbcolor(template['colors']['primary'])
        slide2.shapes.title.text_frame.paragraphs[0].font.name = fonts['family']

        # 保存预览文件
        os.makedirs(OUTPUT_DIR, exist_ok=True)
        preview_file = os.path.join(OUTPUT_DIR, f"preview_{template_id}_{font_id}.pptx")
        prs.save(preview_file)

        return {
            'success': True,
            'preview_file': preview_file,
            'filename': f"preview_{template_id}_{font_id}.pptx"
        }
    except Exception as e:
        log(f"[预览] 创建失败: {str(e)}")
        return {
            'success': False,
            'error': str(e)
        }

# ==================== 主生成函数 ====================

def create_ppt_with_options(project_data, options):
    """使用选项创建PPT"""
    try:
        project_name = project_data.get('name', '智慧城市项目')
        template_id = options.get('template_id', 'modern_business')
        font_id = options.get('font_id', 'microsoft_yahei')
        enable_charts = options.get('enable_charts', True)

        log(f"[PPT生成] 项目: {project_name}")
        log(f"[PPT生成] 模板: {template_id}")
        log(f"[PPT生成] 字体: {font_id}")
        log(f"[PPT生成] 图表: {'启用' if enable_charts else '禁用'}")

        # 准备内容
        slides = parse_content(project_data)

        if len(slides) == 0:
            slides = create_default_slides(project_name, project_data.get('scenarioType', '智慧城市'))

        # 检测图表需求
        chart_suggestions = []
        if enable_charts:
            chart_suggestions = detect_charts_in_content(slides)
            log(f"[PPT生成] 检测到 {len(chart_suggestions)} 个图表需求")

        # 创建演示文稿
        prs = Presentation()
        template = PPT_TEMPLATES[template_id]
        fonts = FONT_OPTIONS[font_id]

        # 应用主题色
        # (python-pptx的主题应用较复杂，这里简化处理)

        # 创建幻灯片
        for i, slide_data in enumerate(slides):
            log(f"[PPT]   创建第 {i+1}/{len(slides)} 页: {slide_data.get('title', '')}")

            if i == 0:
                # 标题页
                slide_layout = prs.slide_layouts[0]
                slide = prs.slides.add_slide(slide_layout)

                # 标题
                title = slide.shapes.title
                title.text = clean_text(slide_data.get('title', project_name))
                title.text_frame.paragraphs[0].font.size = Pt(fonts['title_size'])
                title.text_frame.paragraphs[0].font.bold = True
                title.text_frame.paragraphs[0].font.color.rgb = _to_rgbcolor(template['colors']['primary'])
                title.text_frame.paragraphs[0].font.name = fonts['family']

                # 副标题
                if len(slide.placeholders) > 1:
                    subtitle = slide.placeholders[1]
                    subtitle.text = clean_text(
                        slide_data.get('subtitle', f"{project_data.get('scenarioType', '智慧城市')}解决方案")
                    )
                    subtitle.text_frame.paragraphs[0].font.size = Pt(fonts['title_size'] - 20)
                    subtitle.text_frame.paragraphs[0].font.color.rgb = _to_rgbcolor(template['colors']['accent'])
                    subtitle.text_frame.paragraphs[0].font.name = fonts['family']

            else:
                # 内容页
                slide_layout = prs.slide_layouts[1]
                slide = prs.slides.add_slide(slide_layout)

                # 标题
                title = slide.shapes.title
                title.text = clean_text(slide_data.get('title', ''))
                title.text_frame.paragraphs[0].font.size = Pt(fonts['title_size'] - 4)
                title.text_frame.paragraphs[0].font.bold = True
                title.text_frame.paragraphs[0].font.color.rgb = _to_rgbcolor(template['colors']['primary'])
                title.text_frame.paragraphs[0].font.name = fonts['family']

                # 内容
                content = slide_data.get('content', [])
                if content:
                    # 检查是否需要图表
                    slide_chart_suggestions = [c for c in chart_suggestions if c['slide_index'] == i]

                    if slide_chart_suggestions and len(content) >= 3:
                        # 创建图表页
                        log(f"[PPT]     添加图表: {slide_chart_suggestions[0]['chart_type']}")

                        # 添加内容文本
                        for placeholder in slide.placeholders:
                            if placeholder.placeholder_format.idx != 14:  # 不是标题
                                tf = placeholder.text_frame
                                tf.clear()
                                for j, point in enumerate(content[:3]):
                                    if j == 0:
                                        p = tf.paragraphs[0]
                                    else:
                                        p = tf.add_paragraph()
                                    p.text = clean_text(str(point))
                                    p.font.size = Pt(fonts['content_size'])
                                    p.font.color.rgb = _to_rgbcolor(template['colors']['text'])
                                    p.font.name = fonts['family']
                                    p.space_after = Pt(10)

                        # 添加图表（示例数据）
                        chart_data = {
                            'categories': content[:3],
                            'values': [100, 85, 90]
                        }
                        create_chart(slide, slide_chart_suggestions[0]['chart_type'],
                                   slide_data.get('title', '数据图表'), chart_data)
                    else:
                        # 普通内容页
                        for placeholder in slide.placeholders:
                            if placeholder.placeholder_format != 14:
                                tf = placeholder.text_frame
                                tf.clear()
                                for j, point in enumerate(content):
                                    if j == 0:
                                        p = tf.paragraphs[0]
                                    else:
                                        p = tf.add_paragraph()
                                    p.text = clean_text(str(point))
                                    p.font.size = Pt(fonts['content_size'])
                                    p.font.color.rgb = _to_rgbcolor(template['colors']['text'])
                                    p.font.name = fonts['family']
                                    p.space_after = Pt(12)

        # 保存文件
        os.makedirs(OUTPUT_DIR, exist_ok=True)
        # 生成安全的文件名（使用项目名称，中文编码已修复）
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        # 清理项目名称，移除不安全的文件名字符
        safe_name = "".join(c if c.isalnum() or c in (' ', '-', '_', '(', ')', '（', '）', '第', '章') else '_' for c in project_name).strip()
        # 移除连续的下划线
        safe_name = '_'.join(filter(None, safe_name.replace('_', ' ').split()))
        # 如果清理后为空，使用默认名称
        if not safe_name:
            safe_name = "ppt_output"
        filename = f"{safe_name}_{template_id}_{timestamp}.pptx"
        output_path = os.path.join(OUTPUT_DIR, filename)

        prs.save(output_path)

        log(f"[PPT] ✅ 已保存: {filename}")
        log(f"[PPT] ✅ 共 {len(slides)} 页")

        return {
            'success': True,
            'file_path': output_path,
            'filename': filename,
            'slide_count': len(slides),
            'template_used': template_id,
            'font_used': font_id,
            'charts_added': len(chart_suggestions)
        }

    except Exception as e:
        log(f"[PPT] ❌ 失败: {str(e)}")
        import traceback
        log(f"[PPT] 错误详情: {traceback.format_exc()}")
        return {
            'success': False,
            'error': str(e)
        }

def parse_content(project_data):
    """解析项目内容"""
    # 优先使用pptContent，然后是detailWriting等
    ppt_content = project_data.get('pptContent', '')

    if not ppt_content:
        detail_writing = project_data.get('detailWriting', '')
        if detail_writing:
            ppt_content = detail_writing
        else:
            outline = project_data.get('outlineGeneration', '')
            if outline:
                ppt_content = outline
            else:
                ppt_content = ''

    if not ppt_content:
        return []

    # 解析内容（复用之前的逻辑）
    slides = []
    lines = ppt_content.split('\n')
    current_slide = None
    current_content = []

    for line in lines:
        line_stripped = line.strip()

        if not line_stripped:
            continue

        # 检测标题
        is_title = False
        title_text = ''

        if line_stripped.startswith('### 第') and '页' in line_stripped:
            is_title = True
            if '：' in line_stripped:
                title_text = line_stripped.split('：', 1)[-1]
            else:
                title_text = line_stripped.replace('###', '').strip()
        elif line_stripped.startswith('# '):
            is_title = True
            title_text = line_stripped.lstrip('#').strip()
        elif line_stripped.startswith('## '):
            is_title = True
            title_text = line_stripped.lstrip('#').strip()
        elif line_stripped[0].isdigit() and (line_stripped[1] == '.' or line_stripped[1] == '、'):
            is_title = True
            title_text = line_stripped.split('.', 1)[-1].split('、', 1)[-1].strip()
        elif line_stripped[0] in '一二三四五六七八九十' and len(line_stripped) > 1 and line_stripped[1] in '、.':
            is_title = True
            title_text = line_stripped.split('、', 1)[-1].split('.', 1)[-1].strip()

        if is_title:
            if current_slide and current_content:
                current_slide['content'] = current_content
                slides.append(current_slide)
            elif current_slide:
                slides.append(current_slide)

            current_slide = {'title': title_text, 'subtitle': '', 'content': []}
            current_content = []

        elif current_slide:
            if line_stripped.startswith(('-', '•', '*', '·')):
                bullet_text = line_stripped.lstrip('-•*·').strip()
                if bullet_text:
                    current_content.append(bullet_text)
            else:
                current_content.append(line_stripped)

    # 保存最后一个幻灯片
    if current_slide:
        if current_content:
            current_slide['content'] = current_content
        slides.append(current_slide)

    return slides

def create_default_slides(project_name, scenario_type):
    """创建默认幻灯片"""
    return [
        {
            'title': project_name,
            'subtitle': f'{scenario_type}解决方案',
            'content': []
        },
        {
            'title': '项目背景',
            'content': [
                '城市化进程加速，信息化需求日益增长',
                '智慧城市建设成为国家战略重点',
                '传统管理模式面临诸多挑战',
                '技术创新为城市管理带来新机遇'
            ]
        },
        {
            'title': '解决方案概述',
            'content': [
                '物联网感知层：全面实时数据采集',
                '大数据分析平台：智能决策支持',
                '智能应用系统：多场景业务应用',
                '综合运营中心：统一管理调度'
            ]
        }
    ]

# ==================== API函数 ====================

def main():
    """主函数 - 处理不同类型的请求"""
    if len(sys.argv) < 2:
        result = {'success': False, 'error': '缺少参数'}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

    try:
        action = sys.argv[1]

        if action == 'list_templates':
            # 列出可用模板
            result = {
                'success': True,
                'templates': get_available_templates()
            }
        elif action == 'list_fonts':
            # 列出可用字体
            result = {
                'success': True,
                'fonts': get_available_fonts()
            }
        elif action == 'create_preview':
            # 创建预览
            template_id = sys.argv[2] if len(sys.argv) > 2 else 'modern_business'
            font_id = sys.argv[3] if len(sys.argv) > 3 else 'microsoft_yahei'
            result = create_preview(template_id, font_id)
        elif action == 'generate':
            # 生成完整PPT
            input_data = sys.stdin.read()
            project_data = json.loads(input_data)
            options = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
            result = create_ppt_with_options(project_data, options)
        else:
            result = {'success': False, 'error': f'未知操作: {action}'}

        print(json.dumps(result, ensure_ascii=False, indent=2))

    except Exception as e:
        log(f"[主程序] ❌ 错误: {str(e)}")
        result = {'success': False, 'error': str(e)}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()
