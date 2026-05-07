"""
PPT样式提取工具
分析上传的PPT文件，提取颜色、字体、布局等信息
"""

import sys
import json
from pptx import Presentation
from pptx.util import Pt
from datetime import datetime
import os

def log(message):
    """输出日志"""
    timestamp = datetime.now().strftime('%H:%M:%S')
    print(f"[{timestamp}] {message}", file=sys.stderr, flush=True)

def extract_style_info(ppt_path):
    """提取PPT的样式信息"""
    try:
        prs = Presentation(ppt_path)

        result = {
            'success': True,
            'file_name': os.path.basename(ppt_path),
            'total_slides': len(prs.slides),
            'style': {
                'theme_colors': [],
                'fonts': {
                    'title_font': None,
                    'title_size': None,
                    'body_font': None,
                    'body_size': None
                },
                'layout': '标准布局',
                'slide_masters': []
            },
            'sample_slides': []
        }

        # 分析前3个幻灯片的样式
        sample_count = min(3, len(prs.slides))

        for i in range(sample_count):
            slide = prs.slides[i]
            slide_info = {
                'slide_number': i + 1,
                'title': '',
                'title_color': None,
                'title_font': None,
                'title_size': None,
                'body_colors': [],
                'body_fonts': []
            }

            # 提取标题样式
            if slide.shapes.title:
                title_shape = slide.shapes.title
                slide_info['title'] = title_shape.text

                if title_shape.text_frame and len(title_shape.text_frame.paragraphs) > 0:
                    para = title_shape.text_frame.paragraphs[0]
                    if para.font:
                        slide_info['title_font'] = para.font.name
                        slide_info['title_size'] = int(para.font.size.pt) if para.font.size else None

                        # 安全地获取颜色（处理NoneColor情况）
                        try:
                            if para.font.color and hasattr(para.font.color, 'rgb') and para.font.color.rgb:
                                rgb = para.font.color.rgb
                                slide_info['title_color'] = f"rgb({rgb.red}, {rgb.green}, {rgb.blue})"
                        except (AttributeError, TypeError):
                            slide_info['title_color'] = None

            # 提取正文样式（从文本框中）
            for shape in slide.shapes:
                if hasattr(shape, 'text_frame') and shape.text_frame and not shape == slide.shapes.title:
                    for paragraph in shape.text_frame.paragraphs[:2]:  # 只看前2段
                        if paragraph.text.strip():
                            if paragraph.font:
                                if paragraph.font.name:
                                    slide_info['body_fonts'].append(paragraph.font.name)
                                # 安全地获取颜色
                                try:
                                    if paragraph.font.color and hasattr(paragraph.font.color, 'rgb') and paragraph.font.color.rgb:
                                        rgb = paragraph.font.color.rgb
                                        slide_info['body_colors'].append(f"rgb({rgb.red}, {rgb.green}, {rgb.blue})")
                                except (AttributeError, TypeError):
                                    pass
                            break  # 只取第一个文本框

            result['sample_slides'].append(slide_info)

        # 汇总样式信息
        if result['sample_slides']:
            # 统计标题字体和大小
            title_fonts = [s['title_font'] for s in result['sample_slides'] if s['title_font']]
            title_sizes = [s['title_size'] for s in result['sample_slides'] if s['title_size']]

            if title_fonts:
                result['style']['fonts']['title_font'] = max(set(title_fonts), key=title_fonts.count)
            if title_sizes:
                result['style']['fonts']['title_size'] = sum(title_sizes) // len(title_sizes)

            # 统计正文字体
            all_body_fonts = []
            for s in result['sample_slides']:
                all_body_fonts.extend(s['body_fonts'])

            if all_body_fonts:
                result['style']['fonts']['body_font'] = max(set(all_body_fonts), key=all_body_fonts.count)
                result['style']['fonts']['body_size'] = 16  # 默认值

        # 提取主题色
        if prs.slide_masters:
            master = prs.slide_masters[0]
            if hasattr(master, 'theme'):
                theme = master.theme
                if hasattr(theme, 'color_scheme'):
                    color_scheme = theme.color_scheme
                    colors = []
                    for i in range(min(6, len(color_scheme.colors))):  # 取前6种主题色
                        try:
                            rgb = color_scheme.colors[i].rgb
                            colors.append(f"rgb({rgb.red}, {rgb.green}, {rgb.blue})")
                        except:
                            pass
                    result['style']['theme_colors'] = colors

        # 判断布局风格
        if result['style']['fonts']['title_font']:
            if '黑体' in result['style']['fonts']['title_font'] or 'SimHei' in result['style']['fonts']['title_font']:
                result['style']['layout'] = '政府/正式风格'
            elif '宋体' in result['style']['fonts']['title_font'] or 'Song' in result['style']['fonts']['title_font']:
                result['style']['layout'] = '传统风格'
            else:
                result['style']['layout'] = '商务风格'

        return result

    except Exception as e:
        log(f"❌ 提取样式失败: {str(e)}")
        import traceback
        log(traceback.format_exc())
        return {
            'success': False,
            'error': str(e)
        }

def main():
    """主函数"""
    # 从stdin读取文件路径
    import sys
    if hasattr(sys.stdin, 'buffer'):
        stdin_data = sys.stdin.buffer.read().decode('utf-8')
    else:
        stdin_data = sys.stdin.read()

    if not stdin_data:
        result = {'success': False, 'error': '没有接收到文件路径'}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

    try:
        data = json.loads(stdin_data)
        ppt_path = data.get('file_path')

        if not ppt_path or not os.path.exists(ppt_path):
            result = {'success': False, 'error': '文件不存在'}
            print(json.dumps(result, ensure_ascii=False))
            sys.exit(1)

        log(f"开始分析PPT: {os.path.basename(ppt_path)}")

        result = extract_style_info(ppt_path)

        if result['success']:
            log(f"✅ 分析完成: {result['total_slides']}页幻灯片")
            log(f"   字体: {result['style']['fonts']['title_font']}")
            log(f"   布局: {result['style']['layout']}")

        print(json.dumps(result, ensure_ascii=False, indent=2))

    except Exception as e:
        log(f"❌ 处理失败: {str(e)}")
        result = {'success': False, 'error': str(e)}
        print(json.dumps(result, ensure_ascii=False))
        sys.exit(1)

if __name__ == '__main__':
    main()
