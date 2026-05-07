"""
PPT案例分析器（Python版本）
使用python-pptx库分析PPT文件，提取样式和布局信息
"""

from pptx import Presentation
import sys
import json
import argparse
from xml.etree import ElementTree as ET
from collections import defaultdict


class PythonCaseAnalyzer:
    """Python PPT案例分析器"""

    def __init__(self):
        self.name = "Python PPT案例分析器"
        self.version = "1.0.0"

    def analyze(self, ppt_path):
        """
        分析PPT文件

        Args:
            ppt_path (str): PPT文件路径

        Returns:
            dict: 分析结果
        """
        print(f"🔍 [{self.name}] 开始分析PPT: {ppt_path}")

        try:
            # 加载PPT
            prs = Presentation(ppt_path)

            analysis = {
                'basic_info': self._extract_basic_info(prs, ppt_path),
                'colors': self._extract_color_scheme(prs),
                'fonts': self._extract_font_scheme(prs),
                'layouts': self._extract_layouts(prs),
                'slides': self._analyze_slides(prs),
                'metadata': {
                    'analyzer_version': self.version,
                    'analyzed_at': None  # 将在返回前设置
                }
            }

            analysis['metadata']['analyzed_at'] = self._get_timestamp()

            print(f"✅ [{self.name}] 分析完成")
            return analysis

        except Exception as e:
            print(f"❌ [{self.name}] 分析失败: {str(e)}")
            raise

    def _extract_basic_info(self, prs, file_path):
        """提取基本信息"""
        import os

        return {
            'file_name': os.path.basename(file_path),
            'file_size': os.path.getsize(file_path) if os.path.exists(file_path) else 0,
            'slide_count': len(prs.slides),
            'presentation_width': prs.slide_width.inches,
            'presentation_height': prs.slide_height.inches
        }

    def _extract_color_scheme(self, prs):
        """提取配色方案"""
        colors = {}

        try:
            # 从幻灯片母版中提取颜色
            if prs.slide_masters:
                master = prs.slide_masters[0]

                # 尝试从主题中提取颜色
                # python-pptx的限制：无法直接访问主题颜色
                # 我们从幻灯片背景和形状中推断

                # 提取背景色
                if hasattr(master, 'background') and master.background.fill.type:
                    try:
                        if master.background.fill.fore_color:
                            bg_color = self._rgb_to_hex(master.background.fill.fore_color.rgb)
                            colors['background1'] = bg_color
                    except:
                        colors['background1'] = '#FFFFFF'

                # 从形状中提取常用颜色
                shape_colors = self._extract_colors_from_shapes(master.shapes)
                if shape_colors:
                    # 使用最常见的颜色作为主色调
                    colors['accent1'] = shape_colors[0]
                    if len(shape_colors) > 1:
                        colors['accent2'] = shape_colors[1]
                    if len(shape_colors) > 2:
                        colors['accent3'] = shape_colors[2]

        except Exception as e:
            print(f"⚠️ [{self.name}] 提取颜色方案失败: {str(e)}")

        # 如果没有提取到颜色，使用默认方案
        if not colors:
            colors = self._get_default_color_scheme()

        return colors

    def _extract_colors_from_shapes(self, shapes):
        """从形状中提取颜色"""
        color_counts = defaultdict(int)

        for shape in shapes:
            try:
                if hasattr(shape, 'fill') and shape.fill.type == 1:  # Solid fill
                    rgb = shape.fill.fore_color.rgb
                    hex_color = self._rgb_to_hex(rgb)
                    color_counts[hex_color] += 1
            except:
                continue

        # 按使用频率排序
        sorted_colors = sorted(color_counts.items(), key=lambda x: x[1], reverse=True)
        return [color for color, count in sorted_colors if color != '#FFFFFF']

    def _extract_font_scheme(self, prs):
        """提取字体方案"""
        fonts = {}

        try:
            if prs.slide_masters:
                master = prs.slide_masters[0]

                # 从形状中提取字体
                font_names = set()

                for shape in master.shapes:
                    if hasattr(shape, 'text_frame'):
                        for paragraph in shape.text_frame.paragraphs:
                            if paragraph.font.name:
                                font_names.add(paragraph.font.name)

                # 将字体分类
                font_list = list(font_names)
                if font_list:
                    # 第一个字体通常用于标题
                    fonts['major'] = font_list[0]
                    fonts['minor'] = font_list[1] if len(font_list) > 1 else font_list[0]
                    fonts['body'] = font_list[0]

                # 检查中文字体
                for font_name in font_list:
                    if 'yahei' in font_name.lower() or '微软雅黑' in font_name:
                        fonts['major'] = font_name
                        fonts['minor'] = font_name
                        fonts['body'] = font_name
                        break

        except Exception as e:
            print(f"⚠️ [{self.name}] 提取字体方案失败: {str(e)}")

        # 如果没有提取到字体，使用默认方案
        if not fonts:
            fonts = self._get_default_font_scheme()

        return fonts

    def _extract_layouts(self, prs):
        """提取版式信息"""
        layouts = []

        try:
            if prs.slide_masters:
                master = prs.slide_masters[0]

                # 遍历所有版式
                for i, layout in enumerate(master.slide_layouts):
                    layout_info = {
                        'id': f'layout-{i}',
                        'name': layout.name if hasattr(layout, 'name') else f'版式 {i + 1}',
                        'index': i
                    }

                    # 分析版式类型
                    layout_type = self._determine_layout_type(layout)
                    layout_info['type'] = layout_type

                    layouts.append(layout_info)

        except Exception as e:
            print(f"⚠️ [{self.name}] 提取版式失败: {str(e)}")

        # 如果没有提取到版式，使用默认版式
        if not layouts:
            layouts = self._get_default_layouts()

        return layouts

    def _determine_layout_type(self, layout):
        """确定版式类型"""
        try:
            shape_count = 0
            has_chart = False
            has_image = False
            text_box_count = 0

            for shape in layout.shapes:
                shape_count += 1

                if hasattr(shape, 'shape_type'):
                    if shape.shape_type == 3:  # Chart
                        has_chart = True
                    elif shape.shape_type == 13:  # Picture
                        has_image = True

                if hasattr(shape, 'text_frame') and shape.has_text_frame:
                    if len(shape.text.strip()) > 0:
                        text_box_count += 1

            # 根据特征判断类型
            if has_chart:
                return 'chart'
            elif has_image:
                return 'image'
            elif text_box_count > 2:
                return 'two-column'
            elif text_box_count == 1:
                return 'title'
            else:
                return 'content'

        except:
            return 'content'

    def _analyze_slides(self, prs):
        """分析所有幻灯片"""
        slides = []

        for i, slide in enumerate(prs.slides):
            slide_info = {
                'number': i + 1,
                'slide_id': slide.slide_id,
                'title': self._extract_slide_title(slide),
                'has_content': self._slide_has_content(slide),
                'shape_count': len(slide.shapes),
                'type': self._determine_slide_type(slide)
            }

            slides.append(slide_info)

        return slides

    def _extract_slide_title(self, slide):
        """提取幻灯片标题"""
        try:
            # 尝试从第一个文本框获取标题
            for shape in slide.shapes:
                if hasattr(shape, 'text_frame') and shape.has_text_frame:
                    text = shape.text.strip()
                    if text and len(text) < 100:  # 标题通常较短
                        return text
        except:
            pass

        return f"幻灯片 {len(slide.slides)}"

    def _slide_has_content(self, slide):
        """检查幻灯片是否有内容"""
        try:
            for shape in slide.shapes:
                if hasattr(shape, 'text_frame') and shape.has_text_frame:
                    if len(shape.text.strip()) > 0:
                        return True
                if hasattr(shape, 'shape_type') and shape.shape_type in [3, 13]:  # Chart or Picture
                    return True
        except:
            pass

        return False

    def _determine_slide_type(self, slide):
        """确定幻灯片类型"""
        try:
            has_chart = False
            has_image = False
            text_box_count = 0

            for shape in slide.shapes:
                if hasattr(shape, 'shape_type'):
                    if shape.shape_type == 3:  # Chart
                        has_chart = True
                    elif shape.shape_type == 13:  # Picture
                        has_image = True

                if hasattr(shape, 'text_frame') and shape.has_text_frame:
                    if len(shape.text.strip()) > 0:
                        text_box_count += 1

            if has_chart:
                return 'chart'
            elif has_image:
                return 'image'
            elif text_box_count <= 1:
                return 'title'
            elif text_box_count == 2:
                return 'two-column'
            else:
                return 'content'

        except:
            return 'content'

    def _rgb_to_hex(self, rgb):
        """将RGB对象转换为十六进制颜色"""
        try:
            if hasattr(rgb, '__iter__'):
                r, g, b = rgb
                return f'#{r:02x}{g:02x}{b:02x}'
            else:
                # 假设已经是RGBColor对象
                return f'#{rgb.red:02x}{rgb.green:02x}{rgb.blue:02x}'
        except:
            return '#000000'

    def _get_default_color_scheme(self):
        """获取默认配色方案"""
        return {
            'accent1': '#0070C0',
            'accent2': '#00B0F0',
            'accent3': '#FFC000',
            'accent4': '#FF0000',
            'accent5': '#800080',
            'accent6': '#008000',
            'background1': '#FFFFFF',
            'text1': '#363636'
        }

    def _get_default_font_scheme(self):
        """获取默认字体方案"""
        return {
            'major': 'Microsoft YaHei',
            'minor': 'Microsoft YaHei',
            'body': 'Microsoft YaHei'
        }

    def _get_default_layouts(self):
        """获取默认版式"""
        return [
            {'id': 'title-slide', 'name': '标题页', 'type': 'title', 'index': 0},
            {'id': 'content-slide', 'name': '内容页', 'type': 'content', 'index': 1},
            {'id': 'two-column', 'name': '双栏布局', 'type': 'two-column', 'index': 2},
            {'id': 'chart-slide', 'name': '图表页', 'type': 'chart', 'index': 3}
        ]

    def _get_timestamp(self):
        """获取当前时间戳"""
        from datetime import datetime
        return datetime.now().isoformat()


def main():
    """主函数（命令行调用）"""
    parser = argparse.ArgumentParser(description='PPT案例分析器')
    parser.add_argument('--file', required=True, help='PPT文件路径')
    parser.add_argument('--output', help='输出JSON文件路径')

    args = parser.parse_args()

    try:
        analyzer = PythonCaseAnalyzer()
        analysis = analyzer.analyze(args.file)

        # 输出结果
        if args.output:
            with open(args.output, 'w', encoding='utf-8') as f:
                json.dump(analysis, f, ensure_ascii=False, indent=2)
            print(f"✅ 分析结果已保存到: {args.output}")
        else:
            # 输出到stdout
            print(f"RESULT:{json.dumps(analysis, ensure_ascii=False, indent=2)}")

        return 0

    except Exception as e:
        print(f"❌ 错误: {str(e)}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
