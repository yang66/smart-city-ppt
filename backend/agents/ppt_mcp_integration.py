"""
PPT生成Agent - 直接使用python-pptx生成PPT（增强版）
支持：多种布局、背景样式、图片/图表占位符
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

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), '../../output/ppt-mcp')

def log(message):
    timestamp = datetime.now().strftime('%H:%M:%S')
    print(f"[{timestamp}] {message}", file=sys.stderr, flush=True)

# ==================== 智能页面分析和布局选择 ====================

def _analyze_page_type(slide_data, slide_index, total_slides):
    """分析页面类型：封面、目录、内容页"""
    title = slide_data.get('title', '').lower()
    content = slide_data.get('content', [])

    # 第一页通常是封面
    if slide_index == 0:
        return 'cover'

    # 检测目录页
    toc_keywords = ['目录', 'catalog', 'contents', '大纲', 'outline', '议程', 'agenda']
    if any(kw in title for kw in toc_keywords):
        return 'toc'

    # 检测结束页
    if slide_index == total_slides - 1:
        end_keywords = ['结束', '谢谢', 'thank', '结束页', '完结', 'finish']
        if any(kw in title for kw in end_keywords):
            return 'end'

    # 检测章节页（独立章节标题页）
    if len(content) <= 2 and _is_chapter_title(title):
        return 'chapter'

    # 默认为内容页
    return 'content'

def _is_chapter_title(title):
    """判断是否是章节标题"""
    chapter_indicators = ['第', '章', 'part', 'chapter', '篇', '节']
    return any(kw in title.lower() for kw in chapter_indicators)

def _detect_layout_preference(slide_data, page_type):
    """检测页面布局偏好：单栏、双栏、图片、图表等"""
    content = slide_data.get('content', [])
    title = slide_data.get('title', '')

    # 封面使用标题布局
    if page_type == 'cover':
        return 'title'

    # 目录页使用列表布局
    if page_type == 'toc':
        return 'toc'

    # 结束页使用标题布局
    if page_type == 'end':
        return 'title'

    # 章节页使用标题布局
    if page_type == 'chapter':
        return 'section_header'

    # 内容页分析
    if page_type == 'content':
        # 检测是否有图表相关内容
        chart_keywords = ['图表', '数据', 'chart', 'graph', '统计', '分析']
        if any(kw in title.lower() or any(kw in c.lower() for c in content) for kw in chart_keywords):
            return 'chart'

        # 检测是否有图片相关内容
        image_keywords = ['图', '图片', 'image', 'picture', '示意', '截图']
        if any(kw in title.lower() or any(kw in c.lower() for c in content) for kw in image_keywords):
            return 'image'

        # 检测内容是否适合双栏（有多个并列项）
        if len(content) >= 4 and _has_parallel_structure(content):
            return 'twocolumn'

        # 检测内容是否很多（适合多栏布局）
        if len(content) > 6:
            return 'twocolumn'

        # 默认单栏内容
        return 'content'

    return 'content'

def _has_parallel_structure(content):
    """检测内容是否具有并列结构"""
    if len(content) < 4:
        return False

    # 检查是否有编号/项目符号开头的并列项
    numbered_count = 0
    for item in content[:6]:  # 检查前6项
        item_stripped = item.strip()
        # 检查数字编号：1. 2. 3. 或 一、二、三、
        if item_stripped and (item_stripped[0].isdigit() or item_stripped[0] in '一二三四五六七八九十'):
            numbered_count += 1

    # 如果超过一半的内容是编号列表，认为是并列结构
    return numbered_count >= len(content) / 2

def clean_text(text):
    """清理文本，确保是有效的UTF-8字符串"""
    if not isinstance(text, str):
        text = str(text)
    cleaned = ''.join(char for char in text if ord(char) < 0xD800 or ord(char) > 0xDFFF)
    return cleaned

# ==================== 模板配色方案 ====================

def get_contrasting_text_color(bg_rgb):
    """
    根据背景色计算合适的文字颜色（黑色或白色）
    使用亮度公式确保足够的对比度
    """
    r, g, b = bg_rgb
    # 计算亮度（使用Rec. 709权重）
    brightness = (r * 299 + g * 587 + b * 114) / 1000

    # 如果背景色亮度 > 128，使用深色文字；否则使用浅色文字
    if brightness > 128:
        return (51, 51, 51)   # 深灰色 #333333
    else:
        return (255, 255, 255)  # 白色 #FFFFFF

def get_adaptive_color_scheme(color_scheme):
    """
    根据配色方案自动调整文字颜色，确保对比度
    返回调整后的配色方案
    """
    # 创建副本避免修改原始配色
    adaptive = color_scheme.copy()

    # 标题框文字颜色（在primary背景上）
    adaptive['title_text'] = get_contrasting_text_color(color_scheme['primary'])

    # 内容文字颜色（在浅色背景上，通常使用深色）
    adaptive['content_text'] = color_scheme.get('text', (51, 51, 51))

    # 副标题/强调文字颜色（在accent背景上）
    if 'accent' in color_scheme:
        adaptive['accent_text'] = get_contrasting_text_color(color_scheme['accent'])

    return adaptive

TEMPLATE_COLOR_SCHEMES = {
    'basic': {
        'primary': (68, 114, 196),
        'secondary': (255, 255, 255),
        'accent': (91, 155, 213),
        'text': (51, 51, 51),
        'background': (235, 240, 245)
    },
    'business': {
        'primary': (46, 80, 144),
        'secondary': (255, 255, 255),
        'accent': (112, 173, 71),
        'text': (51, 51, 51),
        'background': (255, 255, 255)
    },
    'modern': {
        'primary': (255, 111, 0),
        'secondary': (255, 255, 255),
        'accent': (255, 183, 77),
        'text': (51, 51, 51),
        'background': (255, 253, 240)
    },
    'professional': {
        'primary': (31, 78, 120),
        'secondary': (255, 255, 255),
        'accent': (197, 90, 17),
        'text': (51, 51, 51),
        'background': (245, 245, 245)
    },
    'elegant': {
        'primary': (112, 48, 160),
        'secondary': (255, 255, 255),
        'accent': (214, 127, 191),
        'text': (51, 51, 51),
        'background': (250, 240, 250)
    },
    'creative': {
        'primary': (231, 230, 230),
        'secondary': (255, 255, 255),
        'accent': (255, 0, 0),
        'text': (51, 51, 51),
        'background': (245, 245, 245)
    },
    'minimal': {
        'primary': (0, 0, 0),
        'secondary': (255, 255, 255),
        'accent': (127, 127, 127),
        'text': (51, 51, 51),
        'background': (255, 255, 255)
    },
    'tech': {
        'primary': (0, 120, 212),
        'secondary': (255, 255, 255),
        'accent': (0, 188, 242),
        'text': (51, 51, 51),
        'background': (240, 248, 255)
    },
    'education': {
        'primary': (0, 128, 128),
        'secondary': (255, 255, 255),
        'accent': (0, 183, 183),
        'text': (51, 51, 51),
        'background': (240, 255, 255)
    },
    'marketing': {
        'primary': (255, 0, 0),
        'secondary': (255, 255, 255),
        'accent': (255, 192, 0),
        'text': (51, 51, 51),
        'background': (255, 250, 240)
    }
}

def apply_professional_style(slide, slide_type, color_scheme="modern_blue"):
    """应用专业样式到幻灯片"""
    # 定义配色方案
    colors = {
        "modern_blue": {
            "primary": (0, 120, 215),      # 蓝色
            "secondary": (255, 255, 255),  # 白色
            "accent": (0, 176, 240),       # 浅蓝
            "text": (51, 51, 51),          # 深灰
            "background": (235, 240, 245)  # 浅灰蓝
        }
    }

    color = colors.get(color_scheme, colors["modern_blue"])

    # 设置背景色（如果幻灯片支持）
    try:
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = None  # 使用默认白色背景
    except:
        pass

def create_professional_ppt(project_data, ppt_content):
    """使用python-pptx直接创建专业PPT（增强版）"""
    try:
        project_name = project_data.get('name', '智慧城市项目')
        scenario_type = project_data.get('scenarioType', '智慧城市')
        template_id = project_data.get('template_id', 'basic')

        # 获取用户指定的布局和图片
        slide_layouts = project_data.get('slideLayouts', {})
        slide_images = project_data.get('slideImages', {})
        ppt_size = project_data.get('pptSize', '16:9')

        # PPT尺寸配置
        PPT_SIZES = {
            '16:9': {'width': 13.333, 'height': 7.5},   # 标准宽屏 (英寸)
            '4:3': {'width': 10, 'height': 7.5},      # 传统标准
            '16:10': {'width': 10, 'height': 6.25},    # 笔记本
            'A4': {'width': 11.69, 'height': 8.27},     # A4纸张
            '35mm': {'width': 11.25, 'height': 7.5}     # 35mm胶片
        }

        size_config = PPT_SIZES.get(ppt_size, PPT_SIZES['16:9'])

        # 辅助函数：根据幻灯片尺寸计算相对位置（使用比例而不是固定英寸）
        def scale_x(percentage):
            """返回X方向的绝对尺寸（英寸）"""
            return size_config['width'] * percentage

        def scale_y(percentage):
            """返回Y方向的绝对尺寸（英寸）"""
            return size_config['height'] * percentage

        log(f"[PPT] 使用PPT尺寸: {ppt_size} ({size_config['width']} x {size_config['height']} inches)")
        log(f"[PPT] 尺寸辅助函数已启用，使用相对比例计算位置")

        # 检查是否使用自定义模板
        use_custom_template = project_data.get('useCustomTemplate', False)
        custom_template_path = project_data.get('customTemplatePath', None)

        if use_custom_template and custom_template_path:
            log(f"[PPT] 使用自定义PPT模板: {custom_template_path}")
            # 使用自定义模板创建Presentation
            prs = Presentation(custom_template_path)
            log(f"[PPT] 模板加载成功，包含 {len(prs.slide_masters)} 个slide masters")
            log(f"[PPT] 模板包含 {len(prs.slides)} 个示例slides")
        else:
            # PPT尺寸配置
            PPT_SIZES = {
                '16:9': {'width': 13.333, 'height': 7.5},   # 标准宽屏 (英寸)
                '4:3': {'width': 10, 'height': 7.5},      # 传统标准
                '16:10': {'width': 10, 'height': 6.25},    # 笔记本
                'A4': {'width': 11.69, 'height': 8.27},     # A4纸张
                '35mm': {'width': 11.25, 'height': 7.5}     # 35mm胶片
            }

            size_config = PPT_SIZES.get(ppt_size, PPT_SIZES['16:9'])
            log(f"[PPT] 使用PPT尺寸: {ppt_size} ({size_config['width']} x {size_config['height']} inches)")

            # 调试日志
            log(f"[PPT] 调试: slideLayouts类型={type(slide_layouts)}, 内容={slide_layouts}")
            log(f"[PPT] 调试: slideImages类型={type(slide_images)}, 数量={len(slide_images)}")
            for idx, img in slide_images.items():
                log(f"[PPT] 调试: 图片[{idx}] name={img.get('name')}, isUploaded={img.get('isUploaded')}, url长度={len(img.get('url', ''))}")

            # 确保输出目录存在
            os.makedirs(OUTPUT_DIR, exist_ok=True)

            # 获取配色方案
            base_color_scheme = TEMPLATE_COLOR_SCHEMES.get(template_id, TEMPLATE_COLOR_SCHEMES['basic'])
            # 智能调整文字颜色确保对比度
            color_scheme = get_adaptive_color_scheme(base_color_scheme)
            log(f"[PPT] 使用模板: {template_id}（自动调整文字颜色）")

            # 2. 创建演示文稿（非自定义模板）
            log("[PPT] Step 2/3: 创建演示文稿...")
            prs = Presentation()

            # 应用用户选择的PPT尺寸
            prs.slide_width = Inches(size_config['width'])
            prs.slide_height = Inches(size_config['height'])

        # 1. 准备幻灯片内容
        log("[PPT] Step 1/3: 准备幻灯片内容...")

        slides = parse_ppt_content(ppt_content)

        if len(slides) == 0:
            slides = create_default_slides(project_name, scenario_type)

        log(f"[PPT] 准备创建 {len(slides)} 页幻灯片")

        # 调试：显示每页的标题
        for i, slide in enumerate(slides):
            log(f"[PPT]   幻灯片 {i}: {slide.get('title', '无标题')}")

        # 如果使用自定义模板，保留模板slides，稍后会替换内容
        if use_custom_template:
            log(f"[PPT] 模板包含 {len(prs.slides)} 个示例slides（将保留设计，只替换内容）")
            # 不清空slides，而是保留它们，只替换文本内容
            # 这样可以完整保留模板的背景、图案、设计元素

        # 智能分析页面类型和布局需求
        log("[PPT] 智能分析页面类型和布局需求...")
        for i, slide_data in enumerate(slides):
            page_type = _analyze_page_type(slide_data, i, len(slides))
            slide_data['_page_type'] = page_type
            slide_data['_layout_preference'] = _detect_layout_preference(slide_data, page_type)
            log(f"[PPT]   第{i+1}页: {slide_data.get('title', '无标题')} → 类型: {page_type}, 推荐: {slide_data['_layout_preference']}")

        for i, slide_data in enumerate(slides):
            slide_title = slide_data.get('title', '')
            slide_content = slide_data.get('content', [])
            slide_subtitle = slide_data.get('subtitle', '')

            # 优先使用智能分析的layout preference，其次使用用户指定的布局
            smart_layout = slide_data.get('_layout_preference', 'auto')
            user_layout = slide_layouts.get(str(i), slide_layouts.get(i, None))

            # 如果用户没有指定布局，使用智能分析的布局
            if user_layout is None or user_layout == 'auto':
                user_layout = smart_layout

            # 获取该页的图片（如果有）
            slide_image = slide_images.get(str(i), slide_images.get(i))

            log(f"[PPT]   创建第 {i+1}/{len(slides)} 页: {slide_title} (布局: {user_layout}, 类型: {slide_data.get('_page_type', 'unknown')})")

            # 如果使用自定义模板，复用或创建slides
            if use_custom_template:
                slide = _add_or_reuse_slide_with_template(prs, slide_title, slide_content, slide_subtitle, user_layout, slide_image, i, scenario_type, project_name, slide_data.get('_page_type', 'content'))
            else:
                # 获取幻灯片实际尺寸（所有布局都需要）
                slide_width = prs.slide_width
                slide_height = prs.slide_height

                # 使用内置模板的标准逻辑
                # 根据用户指定的布局或自动检测创建幻灯片
                if i == 0 and user_layout == 'auto':
                    # 第一页默认为标题页（除非用户指定了其他布局）
                    slide = prs.slides.add_slide(prs.slide_layouts[0])  # Title slide

                    # 设置幻灯片背景色
                    background = slide.background
                    background.fill.solid()
                    background.fill.fore_color.rgb = RGBColor(*color_scheme['primary'])

                    _apply_title_slide_style(slide, slide_title, slide_subtitle or f'{scenario_type}解决方案', project_name, color_scheme, slide_width, slide_height)

                elif user_layout == 'title':
                    # 用户指定为标题页
                    slide = prs.slides.add_slide(prs.slide_layouts[0])

                    # 设置幻灯片背景色
                    background = slide.background
                    background.fill.solid()
                    background.fill.fore_color.rgb = RGBColor(*color_scheme['primary'])

                    _apply_title_slide_style(slide, slide_title, slide_subtitle or '', project_name, color_scheme, slide_width, slide_height)

                elif user_layout == 'image' or (user_layout == 'auto' and len(slide_content) <= 3 and i % 3 == 2):
                    # 图片占位符布局
                    slide = prs.slides.add_slide(prs.slide_layouts[5])  # Blank layout

                    # 设置幻灯片背景色（浅色）
                    background = slide.background
                    background.fill.solid()
                    background.fill.fore_color.rgb = RGBColor(245, 248, 250)

                    _add_image_placeholder_slide(slide, slide_title, slide_content, color_scheme, slide_image, slide_width, slide_height)

                elif user_layout == 'chart' or (user_layout == 'auto' and any(keyword in slide_title for keyword in ['图表', '数据', '对比', '分析', '增长'])):
                    # 图表占位符布局
                    slide = prs.slides.add_slide(prs.slide_layouts[5])  # Blank layout

                    # 设置幻灯片背景色（浅色）
                    background = slide.background
                    background.fill.solid()
                    background.fill.fore_color.rgb = RGBColor(245, 248, 250)

                    _add_chart_placeholder_slide(slide, slide_title, slide_content, color_scheme, slide_width, slide_height)

                elif user_layout == 'twocolumn' or (user_layout == 'auto' and len(slide_content) >= 5):
                    # 双栏布局
                    slide = prs.slides.add_slide(prs.slide_layouts[5])  # Blank layout

                    # 设置幻灯片背景色（浅色）
                    background = slide.background
                    background.fill.solid()
                    background.fill.fore_color.rgb = RGBColor(245, 248, 250)

                    _add_two_column_slide(slide, slide_title, slide_content, color_scheme, slide_width, slide_height)

                else:
                    # 标准内容页
                    slide = prs.slides.add_slide(prs.slide_layouts[5])  # Blank layout

                    # 设置幻灯片背景色（浅色）
                    background = slide.background
                    background.fill.solid()
                    background.fill.fore_color.rgb = RGBColor(245, 248, 250)

                    # 传入幻灯片尺寸，让函数内部计算相对位置
                    _add_content_slide(slide, slide_title, slide_content, color_scheme, slide_width, slide_height)

        log(f"[PPT] ✅ 创建了 {len(slides)} 页幻灯片")

        # 3. 保存演示文稿
        log("[PPT] Step 3/3: 保存演示文稿...")

        # 生成安全的文件名
        safe_name = "".join(c for c in project_name if c.isalnum() or c in (' ', '-', '_')).strip()
        filename = f"{safe_name}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pptx"
        output_path = os.path.join(OUTPUT_DIR, filename)

        prs.save(output_path)

        log(f"[PPT] ✅ 演示文稿已保存: {filename}")
        log("[PPT] 完成")

        return {
            'success': True,
            'file_path': output_path,
            'filename': filename,
            'presentation_id': f'pres_{datetime.now().timestamp()}'
        }

    except Exception as e:
        log(f"[PPT] ❌ PPT生成失败: {str(e)}")
        import traceback
        log(f"[PPT] 错误详情: {traceback.format_exc()}")
        return {
            'success': False,
            'error': str(e)
        }

def _select_template_slide_index(prs, slide_index, page_type, user_layout):
    """智能选择要复用的模板slide索引"""
    template_slides = len(prs.slides)

    # 封面页：使用第一个slide
    if page_type == 'cover' or user_layout == 'title':
        return 0 if template_slides > 0 else None

    # 目录页：尝试找第二个slide，如果没有就用第一个
    if page_type == 'toc' or user_layout == 'toc':
        return 1 if template_slides > 1 else (0 if template_slides > 0 else None)

    # 章节页：使用特殊的section header布局（如果有）
    if page_type == 'chapter' or user_layout == 'section_header':
        # 优先使用前3个slides中的任何一个
        return min(2, template_slides - 1) if template_slides > 2 else None

    # 结束页：使用最后一个slide
    if page_type == 'end':
        return template_slides - 1 if template_slides > 0 else None

    # 内容页：按循环使用模板slides（跳过封面和可能的目录页）
    if page_type == 'content':
        # 从第2或第3个slide开始循环使用
        start_index = 2 if template_slides > 2 else 1
        # 循环使用，确保不超出范围
        return start_index + (slide_index % max(1, template_slides - start_index))

    # 默认：按slide_index顺序使用
    return slide_index if slide_index < template_slides else None

def _add_or_reuse_slide_with_template(prs, title, content, subtitle, user_layout, slide_image, slide_index, scenario_type, project_name, page_type='content'):
    """使用自定义模板添加slide，基于模板slide的layout创建新slide，保留模板设计"""
    from pptx.util import Pt
    from pptx.dml.color import RGBColor

    # 根据页面类型智能选择要复用的模板slide
    template_slide_index = _select_template_slide_index(prs, slide_index, page_type, user_layout)

    # 如果有合适的模板slide，基于它的layout创建新slide
    if template_slide_index is not None and template_slide_index < len(prs.slides):
        template_slide = prs.slides[template_slide_index]
        # 获取模板slide的layout
        template_layout = template_slide.slide_layout
        # 基于这个layout创建新的slide
        slide = prs.slides.add_slide(template_layout)
        log(f"[PPT]   基于模板第 {template_slide_index + 1} 页的layout创建新slide（类型: {page_type}）")

        # Placeholder类型常量（python-pptx）
        # 0=Title, 1=CenteredTitle, 2=Subtitle, 3=VerticalTitle, 7=Body
        TITLE_TYPES = [0, 1, 3]  # 包含所有标题类型
        BODY_TYPES = [7]  # Body/Content placeholder

        # 收集所有文本框shapes
        text_shapes = []
        title_shape = None

        # 调试：输出slide中所有shapes的信息
        log(f"[PPT]   调试：slide中共有 {len(slide.shapes)} 个shapes")
        for idx, shape in enumerate(slide.shapes):
            has_tf = hasattr(shape, "has_text_frame") and shape.has_text_frame
            is_ph = hasattr(shape, "is_placeholder") and shape.is_placeholder
            if is_ph:
                ph_type = shape.placeholder_format.type
                log(f"[PPT]     Shape {idx}: has_text_frame={has_tf}, is_placeholder={is_ph}, type={ph_type}")
            elif has_tf:
                log(f"[PPT]     Shape {idx}: has_text_frame={has_tf}, is_placeholder=False")

        for shape in slide.shapes:
            if hasattr(shape, "has_text_frame") and shape.has_text_frame:
                text_shapes.append(shape)
                # 检查是否是标题（通过placeholder类型判断）
                if hasattr(shape, "is_placeholder") and shape.is_placeholder:
                    placeholder_type = shape.placeholder_format.type
                    if placeholder_type in TITLE_TYPES:
                        title_shape = shape
                        log(f"[PPT]   找到标题placeholder (type={placeholder_type})")

        # 如果没有找到标题placeholder，尝试用slide.shapes.title
        if not title_shape and slide.shapes.title:
            title_shape = slide.shapes.title
            log(f"[PPT]   使用slide.shapes.title")

        # 替换或添加标题
        if title_shape:
            title_shape.text = clean_text(title)
            log(f"[PPT]   已替换标题: {title}")
        else:
            # 没有标题框，不添加（保留模板设计）
            log(f"[PPT]   模板无标题框，跳过标题替换")

        # 替换副标题（第一页）
        if slide_index == 0 and subtitle and len(text_shapes) > 1:
            # 找一个非标题的文本框来放副标题
            for shape in text_shapes:
                if shape != title_shape:
                    shape.text = clean_text(subtitle)
                    log(f"[PPT]   已替换副标题: {subtitle}")
                    break

        # 替换内容
        if content and len(content) > 0:
            content_added = False

            # 优先使用body placeholder填充内容
            for shape in slide.shapes:
                if hasattr(shape, "is_placeholder") and shape.is_placeholder:
                    placeholder_type = shape.placeholder_format.type
                    if placeholder_type in BODY_TYPES and hasattr(shape, "text_frame"):
                        # 清空并填充内容
                        text_frame = shape.text_frame
                        text_frame.clear()

                        for i, item in enumerate(content[:10]):  # 最多10条
                            if i > 0:
                                p = text_frame.add_paragraph()
                            else:
                                p = text_frame.paragraphs[0] if len(text_frame.paragraphs) > 0 else text_frame.add_paragraph()

                            p.text = clean_text(item)
                            p.level = 0
                            p.font.size = Pt(18)

                        log(f"[PPT]   已填充 {len(content)} 条内容到body placeholder (type={placeholder_type})")
                        content_added = True
                        break

            # 如果没有找到body placeholder，尝试使用任何非标题的placeholder
            if not content_added:
                for shape in slide.shapes:
                    if hasattr(shape, "is_placeholder") and shape.is_placeholder:
                        placeholder_type = shape.placeholder_format.type
                        if placeholder_type not in TITLE_TYPES and hasattr(shape, "text_frame"):
                            text_frame = shape.text_frame
                            text_frame.clear()

                            for i, item in enumerate(content[:10]):
                                if i > 0:
                                    p = text_frame.add_paragraph()
                                else:
                                    p = text_frame.paragraphs[0] if len(text_frame.paragraphs) > 0 else text_frame.add_paragraph()

                                p.text = clean_text(item)
                                p.level = 0
                                p.font.size = Pt(18)

                            log(f"[PPT]   已填充 {len(content)} 条内容到placeholder (type={placeholder_type})")
                            content_added = True
                            break

            # 如果还是没有，使用任何非标题的文本框
            if not content_added:
                for shape in text_shapes:
                    if shape != title_shape:
                        text_frame = shape.text_frame
                        text_frame.clear()

                        for i, item in enumerate(content[:10]):
                            if i > 0:
                                p = text_frame.add_paragraph()
                            else:
                                p = text_frame.paragraphs[0] if len(text_frame.paragraphs) > 0 else text_frame.add_paragraph()

                            p.text = clean_text(item)
                            p.level = 0
                            p.font.size = Pt(18)

                        log(f"[PPT]   已填充 {len(content)} 条内容到现有文本框")
                        content_added = True
                        break

            # 如果没有找到可用的文本框，添加新的
            if not content_added:
                log(f"[PPT]   模板无可用文本框，添加新内容文本框")
                from pptx.util import Inches
                slide_width = prs.slide_width.inches

                content_left = Inches(0.8)
                content_top = Inches(1.6)
                content_width = Inches(slide_width - 1.6)
                line_height = 0.5

                for i, item in enumerate(content[:10]):
                    content_box = slide.shapes.add_textbox(
                        content_left,
                        Inches(content_top + i * line_height),
                        content_width,
                        Inches(line_height * 0.9)
                    )
                    content_frame = content_box.text_frame
                    content_frame.word_wrap = True  # 启用自动换行
                    content_frame.text = clean_text(item)
                    content_frame.paragraphs[0].font.size = Pt(18)
                    content_frame.paragraphs[0].font.color.rgb = RGBColor(51, 51, 51)
                    content_frame.paragraphs[0].font.name = 'Microsoft YaHei'

                log(f"[PPT]   已添加 {len(content)} 条内容文本框")

        return slide

    # 如果slides不够，添加新的slide
    else:
        log(f"[PPT]   模板slides不够，添加新slide")
        return _add_slide_with_custom_template(prs, title, content, subtitle, user_layout, slide_image, slide_index, scenario_type, project_name)

def _add_slide_with_custom_template(prs, title, content, subtitle, user_layout, slide_image, slide_index, scenario_type, project_name):
    """使用自定义模板添加slide，智能选择合适的layout"""
    # 获取第一个slide master的所有layouts
    if len(prs.slide_masters) == 0:
        log(f"[PPT] 警告: 模板没有slide masters，使用默认")
        return prs.slides.add_slide(prs.slide_layouts[0])

    master = prs.slide_masters[0]
    layouts = master.slide_layouts
    log(f"[PPT]   模板有 {len(layouts)} 个layouts")

    # 定义layout类型关键词
    layout_keywords = {
        'title': ['title', '标题', 'cover', '封面'],
        'blank': ['blank', '空白', 'empty'],
        'content': ['content', '内容', 'text', 'text only', 'custom', '自定义'],
        'twocolumn': ['two', '双栏', 'comparison', '对比', 'two content'],
        'image': ['picture', 'picture with', 'image', '图片'],
        'chart': ['chart', '图表', 'data']
    }

    # 智能选择layout
    selected_layout = None
    layout_name = 'unknown'

    # 第一页优先使用title layout
    if slide_index == 0 and user_layout == 'auto':
        # 查找标题layout
        for layout in layouts:
            name_lower = layout.name.lower()
            if any(kw in name_lower for kw in layout_keywords['title']):
                selected_layout = layout
                layout_name = layout.name
                break

        # 如果找不到title layout，使用第一个layout
        if not selected_layout and len(layouts) > 0:
            selected_layout = layouts[0]
            layout_name = layouts[0].name

    # 用户指定的布局类型
    elif user_layout in ['title', 'image', 'chart', 'twocolumn']:
        keywords = layout_keywords.get(user_layout, [])
        for layout in layouts:
            name_lower = layout.name.lower()
            if any(kw in name_lower for kw in keywords):
                selected_layout = layout
                layout_name = layout.name
                break

        # 如果找不到匹配的，使用blank layout
        if not selected_layout:
            for layout in layouts:
                name_lower = layout.name.lower()
                if any(kw in name_lower for kw in layout_keywords['blank']):
                    selected_layout = layout
                    layout_name = layout.name
                    break

        # 如果还是找不到，使用第一个layout
        if not selected_layout and len(layouts) > 0:
            selected_layout = layouts[0]
            layout_name = layouts[0].name

    # auto模式（非第一页）
    else:
        # 智能选择：优先选择有placeholders的layout（保留模板设计）
        best_layout = None
        max_placeholders = 0

        for layout in layouts:
            # 统计placeholders数量
            placeholder_count = len(layout.placeholders) if hasattr(layout, 'placeholders') else 0
            name_lower = layout.name.lower()

            # 优先级1: 完全匹配关键词
            if any(kw in name_lower for kw in layout_keywords['content']):
                if placeholder_count > max_placeholders:
                    best_layout = layout
                    layout_name = layout.name
                    max_placeholders = placeholder_count
                    log(f"[PPT]   找到匹配的内容layout: {layout.name} ({placeholder_count} placeholders)")

            # 优先级2: 有placeholders的自定义layout
            elif placeholder_count > 0 and placeholder_count > max_placeholders:
                best_layout = layout
                layout_name = layout.name
                max_placeholders = placeholder_count
                log(f"[PPT]   找到有placeholders的layout: {layout.name} ({placeholder_count} placeholders)")

        if best_layout:
            selected_layout = best_layout
        else:
            # 如果都找不到，使用blank或第一个
            for layout in layouts:
                name_lower = layout.name.lower()
                if any(kw in name_lower for kw in layout_keywords['blank']):
                    selected_layout = layout
                    layout_name = layout.name
                    break

            if not selected_layout and len(layouts) > 0:
                selected_layout = layouts[0]
                layout_name = layouts[0].name

    log(f"[PPT]   使用layout: {layout_name}")

    # 使用选中的layout创建slide
    slide = prs.slides.add_slide(selected_layout)

    # 智能检测背景色并选择文本颜色
    def get_smart_text_color(slide):
        """检测slide背景色，返回合适的文本颜色"""
        try:
            from pptx.dml.color import RGBColor

            # 默认颜色 - 深色（用于浅色背景）
            DARK_TEXT = RGBColor(51, 51, 51)  # #333333
            LIGHT_TEXT = RGBColor(255, 255, 255)  # #FFFFFF

            # 尝试获取slide背景
            background = slide.background
            if hasattr(background, 'fill') and hasattr(background.fill, 'type'):
                # 如果有填充
                if background.fill.type == 1:  # MSO_FILL.SOLID
                    # 检测背景色亮度
                    if hasattr(background.fill, 'fore_color') and hasattr(background.fill.fore_color, 'rgb'):
                        bg_color = background.fill.fore_color.rgb
                        # 计算亮度
                        brightness = (bg_color[0] * 299 + bg_color[1] * 587 + bg_color[2] * 114) / 1000

                        # 如果背景深（亮度 < 128），用浅色文字
                        if brightness < 128:
                            log(f"[PPT]   检测到深色背景 (亮度: {brightness:.0f})，使用浅色文字")
                            return DARK_TEXT if brightness < 50 else LIGHT_TEXT, DARK_TEXT
                        else:
                            log(f"[PPT]   检测到浅色背景 (亮度: {brightness:.0f})，使用深色文字")
                            return DARK_TEXT, DARK_TEXT
        except Exception as e:
            log(f"[PPT]   背景色检测失败: {str(e)}，使用默认颜色")

        # 默认返回深色文字
        from pptx.dml.color import RGBColor
        return RGBColor(51, 51, 51), RGBColor(0, 51, 102)  # TEXT_COLOR, TITLE_COLOR

    # 填充内容 - 保留模板样式，只替换文本
    try:
        # 检查slide是否有任何文本框
        has_text_frames = False
        has_title = False

        if slide.shapes.title:
            has_title = True

        for shape in slide.shapes:
            if hasattr(shape, "has_text_frame") and shape.has_text_frame:
                has_text_frames = True
                break

        # 如果模板有placeholders，正常填充
        if has_title or has_text_frames:
            # 设置标题
            if slide.shapes.title:
                slide.shapes.title.text = clean_text(title)
                log(f"[PPT]   已设置标题: {title}")

            # 设置副标题（第一页）
            if slide_index == 0 and subtitle:
                # 查找subtitle placeholder
                for shape in slide.shapes:
                    if hasattr(shape, "is_placeholder") and shape.is_placeholder and shape.placeholder_format.idx == 1:
                        if shape.has_text_frame:
                            shape.text = clean_text(subtitle)
                            break

            # 设置内容（查找content placeholder）
            if content and len(content) > 0:
                for shape in slide.shapes:
                    if hasattr(shape, "has_text_frame") and shape.has_text_frame:
                        if shape != slide.shapes.title:  # 不是标题框
                            text_frame = shape.text_frame
                            text_frame.clear()

                            for i, item in enumerate(content):
                                if i > 0:
                                    p = text_frame.add_paragraph()
                                else:
                                    p = text_frame.paragraphs[0] if len(text_frame.paragraphs) > 0 else text_frame.add_paragraph()

                                p.text = clean_text(item)
                                p.level = 0

                            log(f"[PPT]   已填充 {len(content)} 条内容")
                            break

        # 如果模板是空白布局（无placeholders），手动添加文本框
        else:
            log(f"[PPT]   检测到空白布局，手动添加内容")
            from pptx.util import Inches, Pt
            from pptx.enum.text import PP_ALIGN
            from pptx.dml.color import RGBColor

            # 计算位置 - 根据slide尺寸
            slide_width = prs.slide_width.inches
            slide_height = prs.slide_height.inches

            # 智能检测背景色并选择文本颜色
            TEXT_COLOR, TITLE_COLOR = get_smart_text_color(slide)

            # 添加标题
            if slide_index == 0:
                # 封面页 - 标题居中
                title_left = Inches(1)
                title_top = Inches(2.5)
                title_width = Inches(slide_width - 2)
                title_height = Inches(1)

                title_box = slide.shapes.add_textbox(title_left, title_top, title_width, title_height)
                title_frame = title_box.text_frame
                title_frame.text = clean_text(title)
                title_frame.paragraphs[0].alignment = PP_ALIGN.CENTER
                title_frame.paragraphs[0].font.size = Pt(44)
                title_frame.paragraphs[0].font.bold = True
                title_frame.paragraphs[0].font.color.rgb = TITLE_COLOR
                log(f"[PPT]   已添加标题文本框: {title}")

                # 添加副标题
                if subtitle:
                    subtitle_top = Inches(3.8)
                    subtitle_box = slide.shapes.add_textbox(title_left, subtitle_top, title_width, Inches(0.6))
                    subtitle_frame = subtitle_box.text_frame
                    subtitle_frame.text = clean_text(subtitle)
                    subtitle_frame.paragraphs[0].alignment = PP_ALIGN.CENTER
                    subtitle_frame.paragraphs[0].font.size = Pt(24)
                    subtitle_frame.paragraphs[0].font.color.rgb = TEXT_COLOR
                    log(f"[PPT]   已添加副标题文本框")
            else:
                # 内容页
                # 标题在顶部
                title_left = Inches(0.5)
                title_top = Inches(0.5)
                title_width = Inches(slide_width - 1)
                title_height = Inches(0.8)

                title_box = slide.shapes.add_textbox(title_left, title_top, title_width, title_height)
                title_frame = title_box.text_frame
                title_frame.text = clean_text(title)
                title_frame.paragraphs[0].font.size = Pt(32)
                title_frame.paragraphs[0].font.bold = True
                title_frame.paragraphs[0].font.color.rgb = TITLE_COLOR
                log(f"[PPT]   已添加标题文本框: {title}")

                # 添加内容
                if content and len(content) > 0:
                    content_left = Inches(0.8)
                    content_top = Inches(1.6)
                    content_width = Inches(slide_width - 1.6)
                    line_height = 0.5

                    for i, item in enumerate(content):
                        content_box = slide.shapes.add_textbox(
                            content_left,
                            Inches(content_top.inches + i * line_height),
                            content_width,
                            Inches(line_height * 0.8)
                        )
                        content_frame = content_box.text_frame
                        content_frame.text = clean_text(item)
                        content_frame.paragraphs[0].font.size = Pt(18)
                        content_frame.paragraphs[0].font.color.rgb = TEXT_COLOR

                    log(f"[PPT]   已添加 {len(content)} 条内容文本框")

    except Exception as e:
        log(f"[PPT]   填充内容时出错: {str(e)}")
        import traceback
        log(f"[PPT]   错误堆栈: {traceback.format_exc()}")

    return slide

def _apply_title_slide_style(slide, title, subtitle, project_name, color_scheme, slide_width=None, slide_height=None):
    """应用标题页样式 - 使用相对比例"""
    from pptx.util import Inches

    # 如果未传入尺寸，获取幻灯片尺寸
    if slide_width is None or slide_height is None:
        from pptx.util import Inches
        slide_width = slide.shapes._spTree.parent.content_extents.width
        slide_height = slide.shapes._spTree.parent.content_extents.height

    # 辅助函数：将百分比转换为实际单位
    def pct_x(pct): return slide_width * pct
    def pct_y(pct): return slide_height * pct

    # 将EMU转换为英寸（1 inch = 914400 EMU）
    slide_height_inches = slide_height / 914400

    # 设置标题
    if slide.shapes.title:
        title_shape = slide.shapes.title
        title_shape.text = clean_text(title)
        # 根据幻灯片高度动态调整字体大小（转换为点：1 inch = 72 points）
        title_font_size = int(slide_height_inches * 72 * 0.08)  # 标题字体为高度的8%
        title_shape.text_frame.paragraphs[0].font.size = Pt(title_font_size)
        title_shape.text_frame.paragraphs[0].font.bold = True
        title_shape.text_frame.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['title_text'])

    # 添加副标题
    for shape in slide.shapes:
        if shape.has_text_frame and shape != slide.shapes.title:
            tf = shape.text_frame
            tf.text = clean_text(subtitle)
            # 副标题字体为高度的4.5%
            subtitle_font_size = int(slide_height_inches * 72 * 0.045)
            tf.paragraphs[0].font.size = Pt(subtitle_font_size)
            tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['content_text'])
            break

def _add_image_placeholder_slide(slide, title, content, color_scheme, slide_image=None, slide_width=None, slide_height=None):
    """添加带图片占位符的幻灯片 - 使用相对比例"""
    import base64
    import io
    from PIL import Image as PILImage

    # 如果未传入尺寸，使用默认16:9尺寸（单位：EMU）
    if slide_width is None or slide_height is None:
        from pptx.util import Inches
        slide_width = Inches(13.333)
        slide_height = Inches(7.5)

    # 辅助函数：将百分比转换为实际单位
    def pct_x(pct): return slide_width * pct
    def pct_y(pct): return slide_height * pct

    # 将EMU转换为英寸
    slide_height_inches = slide_height / 914400

    # 添加标题框 - 使用相对比例，增加边框留白
    left = pct_x(0.05)
    top = pct_y(0.05)
    width = pct_x(0.90)
    height = pct_y(0.13)

    title_box = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE,
        left, top, width, height
    )
    title_box.fill.solid()
    title_box.fill.fore_color.rgb = RGBColor(*color_scheme['primary'])
    title_box.line.color.rgb = RGBColor(*color_scheme['primary'])

    tf = title_box.text_frame
    tf.text = clean_text(title)
    tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.04))  # 动态字体大小
    tf.paragraphs[0].font.bold = True
    tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['title_text'])
    tf.word_wrap = True

    # 添加图片区域（左侧）- 使用相对比例，增加留白
    img_left = pct_x(0.05)
    img_top = pct_y(0.22)
    img_width = pct_x(0.45)
    img_height = pct_y(0.60)

    # 如果有图片数据，添加实际图片
    if slide_image and slide_image.get('url'):
        try:
            image_url = slide_image['url']
            is_uploaded = slide_image.get('isUploaded', False)

            if is_uploaded and image_url.startswith('data:image'):
                # 处理base64上传的图片
                header, encoded = image_url.split(',', 1)
                image_data = base64.b64decode(encoded)
                image_stream = io.BytesIO(image_data)
                img = PILImage.open(image_stream)

                # 计算合适的尺寸保持宽高比
                img_width_inches, img_height_inches = _calculate_image_size(img.size, img_width, img_height)

                slide.shapes.add_picture(image_stream, img_left, img_top, width=img_width_inches, height=img_height_inches)
                log(f"[PPT]     ✅ 已插入图片: {slide_image.get('name', '上传图片')}")

            elif image_url.startswith('http'):
                # URL图片，暂时使用占位符（可以后续添加下载功能）
                img_placeholder = slide.shapes.add_shape(
                    MSO_SHAPE.RECTANGLE,
                    img_left, img_top, img_width, img_height
                )
                img_placeholder.fill.solid()
                img_placeholder.fill.fore_color.rgb = RGBColor(240, 240, 240)
                img_placeholder.line.color.rgb = RGBColor(*color_scheme['accent'])
                img_placeholder.line.width = Pt(2)

                tf = img_placeholder.text_frame
                tf.text = f"📷 {slide_image.get('name', '图片')}\n(URL图片)"
                tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.025))
                tf.paragraphs[0].font.color.rgb = RGBColor(150, 150, 150)
                tf.paragraphs[0].alignment = PP_ALIGN.CENTER

        except Exception as e:
            log(f"[PPT]     ⚠️ 插入图片失败: {str(e)}")
            # 失败时使用占位符
            img_placeholder = slide.shapes.add_shape(
                MSO_SHAPE.RECTANGLE,
                img_left, img_top, img_width, img_height
            )
            img_placeholder.fill.solid()
            img_placeholder.fill.fore_color.rgb = RGBColor(240, 240, 240)
            img_placeholder.line.color.rgb = RGBColor(*color_scheme['accent'])
            img_placeholder.line.width = Pt(2)

            tf = img_placeholder.text_frame
            tf.text = "📷 图片占位符"
            tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.03))
            tf.paragraphs[0].font.color.rgb = RGBColor(150, 150, 150)
            tf.paragraphs[0].alignment = PP_ALIGN.CENTER
    else:
        # 没有图片，使用占位符
        img_placeholder = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE,
            img_left, img_top, img_width, img_height
        )
        img_placeholder.fill.solid()
        img_placeholder.fill.fore_color.rgb = RGBColor(240, 240, 240)
        img_placeholder.line.color.rgb = RGBColor(*color_scheme['accent'])
        img_placeholder.line.width = Pt(2)

        tf = img_placeholder.text_frame
        tf.text = "📷 图片占位符"
        tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.03))
        tf.paragraphs[0].font.color.rgb = RGBColor(150, 150, 150)
        tf.paragraphs[0].alignment = PP_ALIGN.CENTER

    # 添加内容（右侧）- 使用相对比例，增加留白
    content_left = pct_x(0.53)
    content_top = pct_y(0.22)
    content_width = pct_x(0.42)

    if content:
        # 根据内容数量动态调整行间距
        content_count = len(content)
        if content_count <= 2:
            line_spacing = 0.12
        elif content_count <= 4:
            line_spacing = 0.10
        else:
            line_spacing = 0.08

        for i, item in enumerate(content):
            item_top = content_top + pct_y(i * line_spacing)

            # 确保不超出底部留白
            if item_top + pct_y(0.06) > pct_y(0.90):
                log(f"[PPT]   警告：内容过多，第{i+1}项可能超出边界")
                break

            content_box = slide.shapes.add_textbox(content_left, item_top, content_width, pct_y(0.06))
            tf = content_box.text_frame
            tf.text = f"• {clean_text(str(item))}"
            tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.022))
            tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['content_text'])
            tf.word_wrap = True

def _calculate_image_size(img_size, max_width, max_height):
    """计算图片尺寸保持宽高比"""
    img_width_px, img_height_px = img_size
    aspect_ratio = img_width_px / img_height_px

    # 尝试以宽度为基准
    width = max_width
    height = width / aspect_ratio

    # 如果高度超过最大值，以高度为基准
    if height > max_height:
        height = max_height
        width = height * aspect_ratio

    return width, height

def _add_chart_placeholder_slide(slide, title, content, color_scheme, slide_width=None, slide_height=None):
    """添加带图表占位符的幻灯片 - 使用相对比例"""
    # 如果未传入尺寸，使用默认16:9尺寸（单位：EMU）
    if slide_width is None or slide_height is None:
        from pptx.util import Inches
        slide_width = Inches(13.333)
        slide_height = Inches(7.5)

    # 辅助函数：将百分比转换为实际单位
    def pct_x(pct): return slide_width * pct
    def pct_y(pct): return slide_height * pct

    # 将EMU转换为英寸
    slide_height_inches = slide_height / 914400

    # 添加标题框 - 使用相对比例，增加边框留白
    left = pct_x(0.05)
    top = pct_y(0.05)
    width = pct_x(0.90)
    height = pct_y(0.13)

    title_box = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE,
        left, top, width, height
    )
    title_box.fill.solid()
    title_box.fill.fore_color.rgb = RGBColor(*color_scheme['primary'])
    title_box.line.color.rgb = RGBColor(*color_scheme['primary'])

    tf = title_box.text_frame
    tf.text = clean_text(title)
    tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.04))  # 动态字体大小
    tf.paragraphs[0].font.bold = True
    tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['title_text'])
    tf.word_wrap = True

    # 添加图表占位符（左侧）- 使用相对比例，增加留白
    chart_left = pct_x(0.05)
    chart_top = pct_y(0.22)
    chart_width = pct_x(0.52)
    chart_height = pct_y(0.60)

    chart_placeholder = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        chart_left, chart_top, chart_width, chart_height
    )
    chart_placeholder.fill.solid()
    chart_placeholder.fill.fore_color.rgb = RGBColor(245, 250, 255)
    chart_placeholder.line.color.rgb = RGBColor(*color_scheme['accent'])
    chart_placeholder.line.width = Pt(3)

    # 添加占位符文本
    tf = chart_placeholder.text_frame
    tf.text = "📊 图表占位符\n（双击插入图表）"
    tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.035))
    tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['accent'])
    tf.paragraphs[0].alignment = PP_ALIGN.CENTER

    # 添加内容说明（右侧）- 使用相对比例，增加留白
    content_left = pct_x(0.60)
    content_top = pct_y(0.22)
    content_width = pct_x(0.35)

    if content:
        # 根据内容数量动态调整行间距
        content_count = len(content)
        if content_count <= 2:
            line_spacing = 0.12
        elif content_count <= 4:
            line_spacing = 0.10
        else:
            line_spacing = 0.08

        for i, item in enumerate(content):
            item_top = content_top + pct_y(i * line_spacing)

            # 确保不超出底部留白
            if item_top + pct_y(0.06) > pct_y(0.90):
                log(f"[PPT]   警告：内容过多，第{i+1}项可能超出边界")
                break

            content_box = slide.shapes.add_textbox(content_left, item_top, content_width, pct_y(0.06))
            tf = content_box.text_frame
            tf.text = f"• {clean_text(str(item))}"
            tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.022))
            tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['content_text'])
            tf.word_wrap = True

def _add_two_column_slide(slide, title, content, color_scheme, slide_width=None, slide_height=None):
    """添加双栏布局幻灯片 - 使用相对比例"""
    # 如果未传入尺寸，使用默认16:9尺寸（单位：EMU）
    if slide_width is None or slide_height is None:
        from pptx.util import Inches
        slide_width = Inches(13.333)
        slide_height = Inches(7.5)

    # 辅助函数：将百分比转换为实际单位
    def pct_x(pct): return slide_width * pct
    def pct_y(pct): return slide_height * pct

    # 将EMU转换为英寸
    slide_height_inches = slide_height / 914400

    # 添加标题框 - 使用相对比例，增加边框留白
    left = pct_x(0.05)
    top = pct_y(0.05)
    width = pct_x(0.90)
    height = pct_y(0.13)

    title_box = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE,
        left, top, width, height
    )
    title_box.fill.solid()
    title_box.fill.fore_color.rgb = RGBColor(*color_scheme['primary'])
    title_box.line.color.rgb = RGBColor(*color_scheme['primary'])

    tf = title_box.text_frame
    tf.text = clean_text(title)
    tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.04))  # 动态字体大小
    tf.paragraphs[0].font.bold = True
    tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['title_text'])
    tf.word_wrap = True

    # 分成两栏
    mid = len(content) // 2
    left_col = content[:mid] if mid > 0 else content[:1]
    right_col = content[mid:] if mid > 0 else content[1:]

    # 根据单栏内容数量动态调整行间距
    col_count = len(left_col)
    if col_count <= 2:
        line_spacing = 0.11
    elif col_count <= 4:
        line_spacing = 0.09
    else:
        line_spacing = 0.07

    # 根据内容数量调整字体大小
    if col_count <= 3:
        font_size = int(slide_height_inches * 72 * 0.023)
    else:
        font_size = int(slide_height_inches * 72 * 0.020)

    # 左栏 - 使用相对比例，增加留白
    col_left = pct_x(0.06)
    col_top = pct_y(0.22)
    col_width = pct_x(0.40)

    for i, item in enumerate(left_col):
        item_top = col_top + pct_y(i * line_spacing)

        # 确保不超出底部留白
        if item_top + pct_y(0.06) > pct_y(0.90):
            log(f"[PPT]   警告：左栏内容过多，第{i+1}项可能超出边界")
            break

        content_box = slide.shapes.add_textbox(col_left, item_top, col_width, pct_y(0.06))
        tf = content_box.text_frame
        tf.text = f"• {clean_text(str(item))}"
        tf.paragraphs[0].font.size = Pt(font_size)
        tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['content_text'])
        tf.word_wrap = True

    # 添加分隔线 - 使用相对比例
    line = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE,
        pct_x(0.49), pct_y(0.22), pct_x(0.02), pct_y(0.65)
    )
    line.fill.solid()
    line.fill.fore_color.rgb = RGBColor(*color_scheme['accent'])
    line.line.color.rgb = RGBColor(*color_scheme['accent'])

    # 右栏 - 使用相对比例，增加留白
    col_right = pct_x(0.53)
    col_width_right = pct_x(0.40)

    for i, item in enumerate(right_col):
        item_top = col_top + pct_y(i * line_spacing)

        # 确保不超出底部留白
        if item_top + pct_y(0.06) > pct_y(0.90):
            log(f"[PPT]   警告：右栏内容过多，第{i+1}项可能超出边界")
            break

        content_box = slide.shapes.add_textbox(col_right, item_top, col_width_right, pct_y(0.06))
        tf = content_box.text_frame
        tf.text = f"• {clean_text(str(item))}"
        tf.paragraphs[0].font.size = Pt(font_size)
        tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['content_text'])
        tf.word_wrap = True

def _add_content_slide(slide, title, content, color_scheme, slide_width, slide_height):
    """添加标准内容幻灯片 - 使用幻灯片实际尺寸计算位置"""
    # 辅助函数：将百分比转换为英寸
    def pct_x(pct): return slide_width * pct
    def pct_y(pct): return slide_height * pct

    # 将EMU转换为英寸
    slide_height_inches = slide_height / 914400

    # 使用相对比例计算位置，增加边框留白（左右各5%，上下各5%）
    left = pct_x(0.05)
    top = pct_y(0.05)
    width = pct_x(0.90)
    height = pct_y(0.13)

    # 添加标题框
    title_box = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE,
        left, top, width, height
    )
    title_box.fill.solid()
    title_box.fill.fore_color.rgb = RGBColor(*color_scheme['primary'])
    title_box.line.color.rgb = RGBColor(*color_scheme['primary'])

    tf = title_box.text_frame
    tf.text = clean_text(title)
    tf.paragraphs[0].font.size = Pt(int(slide_height_inches * 72 * 0.04))  # 动态字体大小
    tf.paragraphs[0].font.bold = True
    tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['title_text'])
    tf.word_wrap = True

    # 添加内容要点 - 使用相对比例，增加留白
    content_left = pct_x(0.06)
    content_top = pct_y(0.22)
    content_width = pct_x(0.88)

    if content:
        # 根据内容数量动态调整行间距
        content_count = len(content)
        if content_count <= 3:
            # 内容少，间距宽松
            line_spacing = 0.10
        elif content_count <= 5:
            # 内容中等，间距适中
            line_spacing = 0.08
        elif content_count <= 7:
            # 内容较多，间距紧凑
            line_spacing = 0.065
        else:
            # 内容很多，间距更紧凑
            line_spacing = 0.055

        # 计算最大可用高度（留出底部10%的留白）
        max_content_height = pct_y(0.68)  # 从22%开始，到90%结束

        for i, item in enumerate(content):
            item_top = content_top + pct_y(i * line_spacing)

            # 确保不超出底部留白
            if item_top + pct_y(0.07) > pct_y(0.90):
                log(f"[PPT]   警告：内容过多，第{i+1}项可能超出边界")
                break

            # 添加项目符号背景
            bullet_bg = slide.shapes.add_shape(
                MSO_SHAPE.ROUNDED_RECTANGLE,
                content_left, item_top, pct_x(0.025), pct_y(0.06)
            )
            bullet_bg.fill.solid()
            bullet_bg.fill.fore_color.rgb = RGBColor(*color_scheme['accent'])
            bullet_bg.line.color.rgb = RGBColor(*color_scheme['accent'])

            # 添加文本
            text_box = slide.shapes.add_textbox(
                content_left + pct_x(0.04), item_top, content_width - pct_x(0.065), pct_y(0.06)
            )
            tf = text_box.text_frame
            tf.text = clean_text(str(item))

            # 根据内容数量调整字体大小
            if content_count <= 4:
                font_size = int(slide_height_inches * 72 * 0.025)
            elif content_count <= 7:
                font_size = int(slide_height_inches * 72 * 0.022)
            else:
                font_size = int(slide_height_inches * 72 * 0.019)

            tf.paragraphs[0].font.size = Pt(font_size)
            tf.paragraphs[0].font.color.rgb = RGBColor(*color_scheme['content_text'])
            tf.word_wrap = True

def parse_ppt_content(ppt_content):
    """解析PPT内容为幻灯片数组 - 支持多种格式"""
    slides = []
    lines = ppt_content.split('\n')
    current_slide = None
    current_content = []

    for line in lines:
        line_stripped = line.strip()

        if not line_stripped:
            # 空行，可能表示一个段落结束
            continue

        # 检测是否是标题（多种格式）
        is_title = False
        title_text = ''

        # 格式1: ### 第X页：标题
        if line_stripped.startswith('### 第') and '页' in line_stripped:
            is_title = True
            if '：' in line_stripped:
                title_text = line_stripped.split('：', 1)[-1]
            else:
                title_text = line_stripped.replace('###', '').strip()

        # 格式2: # 标题
        elif line_stripped.startswith('# '):
            is_title = True
            title_text = line_stripped.lstrip('#').strip()

        # 格式3: ## 标题
        elif line_stripped.startswith('## '):
            is_title = True
            title_text = line_stripped.lstrip('#').strip()

        # 格式4: 数字编号（1. 2. 3.）
        elif line_stripped[0].isdigit() and (line_stripped[1] == '.' or line_stripped[1] == '、' or line_stripped[1:3] == '. '):
            is_title = True
            title_text = line_stripped.split('.', 1)[-1].split('、', 1)[-1].strip()

        # 格式5: 中文数字（一、二、三、）
        elif line_stripped[0] in '一二三四五六七八九十' and len(line_stripped) > 1 and line_stripped[1] in '、.':
            is_title = True
            title_text = line_stripped.split('、', 1)[-1].split('.', 1)[-1].strip()

        if is_title:
            # 保存当前幻灯片
            if current_slide and current_content:
                current_slide['content'] = current_content
                slides.append(current_slide)
            elif current_slide:
                # 标题页没有内容
                slides.append(current_slide)

            # 创建新幻灯片
            current_slide = {
                'title': title_text,
                'subtitle': '',
                'content': []
            }
            current_content = []

        elif current_slide:
            # 解析内容要点
            # 检测项目符号
            if line_stripped.startswith('-') or line_stripped.startswith('•') or line_stripped.startswith('*') or line_stripped.startswith('·'):
                bullet_text = line_stripped.lstrip('-•*·').strip()
                if bullet_text:
                    current_content.append(bullet_text)
            # 检测数字列表 (1. 2. 3.)
            elif line_stripped[0].isdigit() and line_stripped[1] in '.、':
                bullet_text = line_stripped.split('.', 1)[-1].split('、', 1)[-1].strip()
                if bullet_text:
                    current_content.append(bullet_text)
            # 普通段落，也作为内容
            else:
                current_content.append(line_stripped)

    # 保存最后一个幻灯片
    if current_slide:
        if current_content:
            current_slide['content'] = current_content
        slides.append(current_slide)

    return slides

def create_default_slides(project_name, scenario_type):
    """创建默认幻灯片内容"""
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
        },
        {
            'title': '核心功能',
            'content': [
                '智能监控：实时监测预警',
                '数据分析：多维度数据洞察',
                '应急响应：快速联动处置',
                '便民服务：提升市民体验'
            ]
        },
        {
            'title': '技术优势',
            'content': [
                '先进的AI算法，智能识别与预测',
                '高可靠性架构，保障系统稳定运行',
                '灵活的扩展能力，适应未来发展',
                '完善的安全体系，保护数据隐私'
            ]
        },
        {
            'title': '实施计划',
            'content': [
                '第一阶段：基础设施建设',
                '第二阶段：系统部署与集成',
                '第三阶段：试运行与优化',
                '第四阶段：正式运营与推广'
            ]
        },
        {
            'title': '预期效益',
            'content': [
                '提升管理效率30%以上',
                '降低运营成本25%',
                '提高市民满意度20%',
                '实现数据驱动决策'
            ]
        },
        {
            'title': '谢谢',
            'subtitle': '智慧城市，让生活更美好',
            'content': []
        }
    ]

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
        scenario_type = project_data.get('scenarioType', '智慧城市')

        log(f"[PPT生成] 开始处理项目: {project_name}")

        # 提取PPT内容（优先级从高到低）
        ppt_content = project_data.get('pptContent', '')
        detail_writing = project_data.get('detailWriting', '')
        detail_writing_docs = project_data.get('detailWritingDocuments', [])
        outline_generation = project_data.get('outlineGeneration', '')
        solution_design = project_data.get('solutionDesign', '')

        # 选择内容源
        main_content = ''
        content_source = ''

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

        log(f"[PPT生成] 内容来源: {content_source}")
        log(f"[PPT生成] 内容长度: {len(main_content)} 字符")

        # 开始生成PPT
        log("[PPT生成] 开始生成PPT...")
        result = create_professional_ppt(project_data, main_content)

        # 添加内容来源信息到结果中
        if result.get('success'):
            result['content_source'] = content_source
            result['content_length'] = len(main_content)

        print(json.dumps(result, ensure_ascii=False, indent=2))

    except Exception as e:
        log(f"[PPT生成] ❌ 错误: {str(e)}")
        import traceback
        log(f"[PPT生成] 错误详情: {traceback.format_exc()}")
        result = {'success': False, 'error': str(e)}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == "__main__":
    main()
