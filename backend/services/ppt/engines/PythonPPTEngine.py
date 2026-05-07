"""
Python PPT生成引擎
使用python-pptx库生成高级PowerPoint文档
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION
import os
import sys
import tempfile
from datetime import datetime
import json


class PythonPPTEngine:
    """Python PPT生成引擎"""

    def __init__(self):
        self.name = "Python PPT生成引擎"
        self.version = "1.0.0"
        self.prs = None

    def generate(self, content, style_config, output_path=None):
        """
        生成PPT文档

        Args:
            content (dict): PPT内容，包含slides数组
            style_config (dict): 样式配置
            output_path (str): 输出文件路径（可选）

        Returns:
            dict: 包含文件路径和下载URL的结果
        """
        print(f"[PPT] [{self.name}] 开始生成PPT...")

        try:
            # 创建演示文稿对象
            self.prs = Presentation()

            # 设置幻灯片尺寸（16:9）
            self.prs.slide_width = Inches(10)
            self.prs.slide_height = Inches(7.5)

            # 设置元数据
            self._set_metadata(content, style_config)

            # 生成所有幻灯片
            if 'slides' in content and len(content['slides']) > 0:
                self._generate_slides(content['slides'], style_config)
            else:
                raise ValueError("PPT内容为空，没有幻灯片数据")

            # 保存文件
            if output_path is None:
                output_path = self._generate_temp_filename()

            self.prs.save(output_path)

            print(f"[OK] [{self.name}] PPT生成完成: {output_path}")

            return {
                'file_path': output_path,
                'file_name': os.path.basename(output_path),
                'file_size': os.path.getsize(output_path),
                'success': True
            }

        except Exception as e:
            print(f"[ERROR] [{self.name}] 生成失败: {str(e)}")
            raise

    def _set_metadata(self, content, style_config):
        """设置文档元数据"""
        self.prs.core_properties.author = style_config.get('metadata', {}).get('author', 'SmartCity System')
        self.prs.core_properties.company = style_config.get('metadata', {}).get('company', '智慧城市系统')
        self.prs.core_properties.title = content.get('title', '智慧城市解决方案')
        self.prs.core_properties.subject = content.get('title', '智慧城市解决方案')

    def _generate_slides(self, slides, style_config):
        """生成所有幻灯片"""
        print(f"[FILE] [{self.name}] 生成 {len(slides)} 张幻灯片...")

        for i, slide_data in enumerate(slides):
            print(f"  - 生成第 {i + 1} 张幻灯片: {slide_data.get('title', '未命名')}")

            # 根据版式类型选择生成方法
            layout_type = slide_data.get('type', slide_data.get('layoutType', 'content'))

            if layout_type == 'title':
                self._add_title_slide(slide_data, style_config)
            elif layout_type == 'content':
                self._add_content_slide(slide_data, style_config)
            elif layout_type == 'two-column':
                self._add_two_column_slide(slide_data, style_config)
            elif layout_type == 'image-left':
                self._add_image_slide(slide_data, style_config, image_position='left')
            elif layout_type == 'image-right':
                self._add_image_slide(slide_data, style_config, image_position='right')
            elif layout_type == 'chart':
                self._add_chart_slide(slide_data, style_config)
            elif layout_type == 'section-divider':
                self._add_section_divider_slide(slide_data, style_config)
            else:
                # 默认使用内容页版式
                self._add_content_slide(slide_data, style_config)

    def _add_title_slide(self, slide_data, style_config):
        """添加标题页"""
        # 使用空白幻灯片
        blank_layout = self.prs.slide_layouts[6]
        slide = self.prs.slides.add_slide(blank_layout)

        # 应用背景
        self._apply_slide_background(slide, slide_data, style_config)

        # 获取字体配置
        title_font = style_config.get('fonts', {}).get('title', {})
        subtitle_font = style_config.get('fonts', {}).get('subtitle', {})

        # 添加标题
        if slide_data.get('title'):
            title_box = slide.shapes.add_textbox(
                Inches(0.5), Inches(2.5), Inches(9), Inches(1.5)
            )
            title_frame = title_box.text_frame
            title_frame.text = slide_data['title']
            title_para = title_frame.paragraphs[0]
            title_para.alignment = PP_ALIGN.CENTER
            self._apply_font_style(title_para, title_font, size=32, bold=True)

        # 添加副标题
        if slide_data.get('subtitle'):
            subtitle_box = slide.shapes.add_textbox(
                Inches(0.5), Inches(4.2), Inches(9), Inches(0.8)
            )
            subtitle_frame = subtitle_box.text_frame
            subtitle_frame.text = slide_data['subtitle']
            subtitle_para = subtitle_frame.paragraphs[0]
            subtitle_para.alignment = PP_ALIGN.CENTER
            self._apply_font_style(subtitle_para, subtitle_font, size=24)

        # 添加页脚
        if slide_data.get('footer'):
            footer_box = slide.shapes.add_textbox(
                Inches(0.5), Inches(7), Inches(9), Inches(0.3)
            )
            footer_frame = footer_box.text_frame
            footer_frame.text = slide_data['footer']
            footer_para = footer_frame.paragraphs[0]
            footer_para.alignment = PP_ALIGN.CENTER
            self._apply_font_style(footer_para, {}, size=12, color='FFFFFF')

    def _add_content_slide(self, slide_data, style_config):
        """添加内容页"""
        blank_layout = self.prs.slide_layouts[6]
        slide = self.prs.slides.add_slide(blank_layout)

        # 添加标题栏
        primary_color = style_config.get('colors', {}).get('primary', '#0070C0')
        header_shape = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE,
            Inches(0), Inches(0),
            Inches(10), Inches(1.2)
        )
        self._apply_shape_fill(header_shape, primary_color)

        # 添加标题
        if slide_data.get('title'):
            title_box = slide.shapes.add_textbox(
                Inches(0.5), Inches(0.3), Inches(9), Inches(0.7)
            )
            title_frame = title_box.text_frame
            title_frame.text = slide_data['title']
            self._apply_font_style(title_frame.paragraphs[0], {}, size=28, bold=True, color='FFFFFF')

        # 添加内容
        if slide_data.get('content'):
            content_items = slide_data['content']

            for item in content_items:
                if item.get('type') == 'bullet':
                    self._add_bullet_list(slide, item.get('points', []), style_config)
                elif item.get('type') == 'text':
                    self._add_text_box(slide, item.get('text', ''), style_config)

    def _add_two_column_slide(self, slide_data, style_config):
        """添加双栏布局幻灯片"""
        blank_layout = self.prs.slide_layouts[6]
        slide = self.prs.slides.add_slide(blank_layout)

        # 添加标题栏
        primary_color = style_config.get('colors', {}).get('primary', '#0070C0')
        header_shape = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE,
            Inches(0), Inches(0),
            Inches(10), Inches(1.2)
        )
        self._apply_shape_fill(header_shape, primary_color)

        # 添加标题
        if slide_data.get('title'):
            title_box = slide.shapes.add_textbox(
                Inches(0.5), Inches(0.3), Inches(9), Inches(0.7)
            )
            title_frame = title_box.text_frame
            title_frame.text = slide_data['title']
            self._apply_font_style(title_frame.paragraphs[0], {}, size=28, bold=True, color='FFFFFF')

        # 添加左栏内容
        if slide_data.get('content') and len(slide_data['content']) > 0:
            left_content = slide_data['content'][0]
            self._add_text_box(slide, left_content.get('text', ''), style_config,
                             x=0.5, y=1.5, width=4.25, height=5.5)

        # 添加右栏内容
        if slide_data.get('content') and len(slide_data['content']) > 1:
            right_content = slide_data['content'][1]
            self._add_text_box(slide, right_content.get('text', ''), style_config,
                             x=5.25, y=1.5, width=4.25, height=5.5)

    def _add_chart_slide(self, slide_data, style_config):
        """添加图表幻灯片"""
        blank_layout = self.prs.slide_layouts[6]
        slide = self.prs.slides.add_slide(blank_layout)

        # 添加标题栏
        primary_color = style_config.get('colors', {}).get('primary', '#0070C0')
        header_shape = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE,
            Inches(0), Inches(0),
            Inches(10), Inches(1.2)
        )
        self._apply_shape_fill(header_shape, primary_color)

        # 添加标题
        if slide_data.get('title'):
            title_box = slide.shapes.add_textbox(
                Inches(0.5), Inches(0.3), Inches(9), Inches(0.7)
            )
            title_frame = title_box.text_frame
            title_frame.text = slide_data['title']
            self._apply_font_style(title_frame.paragraphs[0], {}, size=28, bold=True, color='FFFFFF')

        # 添加图表
        if slide_data.get('chart'):
            self._add_chart(slide, slide_data['chart'], style_config)

    def _add_section_divider_slide(self, slide_data, style_config):
        """添加章节分隔页"""
        blank_layout = self.prs.slide_layouts[6]
        slide = self.prs.slides.add_slide(blank_layout)

        # 应用背景色
        primary_color = style_config.get('colors', {}).get('primary', '#0070C0')
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = self._hex_to_rgb(primary_color)

        # 添加章节编号
        if slide_data.get('sectionNumber'):
            number_box = slide.shapes.add_textbox(
                Inches(0.5), Inches(2.5), Inches(9), Inches(1)
            )
            number_frame = number_box.text_frame
            number_frame.text = slide_data['sectionNumber']
            number_para = number_frame.paragraphs[0]
            number_para.alignment = PP_ALIGN.CENTER
            self._apply_font_style(number_para, {}, size=72, bold=True, color='FFFFFF', opacity=30)

        # 添加章节标题
        if slide_data.get('title'):
            title_box = slide.shapes.add_textbox(
                Inches(0.5), Inches(3.5), Inches(9), Inches(1.5)
            )
            title_frame = title_box.text_frame
            title_frame.text = slide_data['title']
            title_para = title_frame.paragraphs[0]
            title_para.alignment = PP_ALIGN.CENTER
            self._apply_font_style(title_para, {}, size=44, bold=True, color='FFFFFF')

    def _add_bullet_list(self, slide, points, style_config):
        """添加项目符号列表"""
        bullet_box = slide.shapes.add_textbox(
            Inches(0.5), Inches(1.5), Inches(9), Inches(5.5)
        )
        text_frame = bullet_box.text_frame
        text_frame.word_wrap = True

        for i, point in enumerate(points):
            if i == 0:
                p = text_frame.paragraphs[0]
            else:
                p = text_frame.add_paragraph()

            p.text = point
            p.level = 0
            p.space_after = Pt(12)
            self._apply_font_style(p, {}, size=18)

    def _add_text_box(self, slide, text, style_config, x=0.5, y=1.5, width=9, height=5.5):
        """添加文本框"""
        text_box = slide.shapes.add_textbox(
            Inches(x), Inches(y), Inches(width), Inches(height)
        )
        text_frame = text_box.text_frame
        text_frame.word_wrap = True
        text_frame.text = text
        self._apply_font_style(text_frame.paragraphs[0], {}, size=18)

    def _add_chart(self, slide, chart_data, style_config):
        """添加图表"""
        try:
            chart_type = chart_data.get('type', 'bar')
            data = chart_data.get('data', {})

            if chart_type in ['bar', 'column']:
                self._add_bar_chart(slide, data, style_config)
            elif chart_type == 'pie':
                self._add_pie_chart(slide, data, style_config)
            elif chart_type == 'line':
                self._add_line_chart(slide, data, style_config)

        except Exception as e:
            print(f"⚠️ [{self.name}] 添加图表失败: {str(e)}")

    def _add_bar_chart(self, slide, data, style_config):
        """添加柱状图"""
        chart_info = CategoryChartData()
        chart_info.categories = data.get('labels', [])

        primary_color = style_config.get('colors', {}).get('primary', '#0070C0')

        for dataset in data.get('datasets', []):
            series = chart_info.add_series(dataset.get('label', 'Series 1'), dataset.get('data', []))

        x, y, cx, cy = Inches(1), Inches(1.5), Inches(8), Inches(5)
        chart = slide.shapes.add_chart(
            XL_CHART_TYPE.COLUMN_CLUSTERED, x, y, cx, cy, chart_info
        ).chart

        chart.has_legend = True
        chart.legend.position = XL_LEGEND_POSITION.BOTTOM
        chart.legend.include_in_layout = False

    def _add_pie_chart(self, slide, data, style_config):
        """添加饼图"""
        chart_info = CategoryChartData()

        labels = data.get('labels', [])
        values = data.get('datasets', [{}])[0].get('data', [])

        for label, value in zip(labels, values):
            chart_info.add_series(label, [value])

        x, y, cx, cy = Inches(1), Inches(1.5), Inches(8), Inches(5)
        chart = slide.shapes.add_chart(
            XL_CHART_TYPE.PIE, x, y, cx, cy, chart_info
        ).chart

        chart.has_legend = True
        chart.legend.position = XL_LEGEND_POSITION.RIGHT

    def _add_line_chart(self, slide, data, style_config):
        """添加折线图"""
        chart_info = CategoryChartData()
        chart_info.categories = data.get('labels', [])

        for dataset in data.get('datasets', []):
            series = chart_info.add_series(dataset.get('label', 'Series 1'), dataset.get('data', []))

        x, y, cx, cy = Inches(1), Inches(1.5), Inches(8), Inches(5)
        chart = slide.shapes.add_chart(
            XL_CHART_TYPE.LINE, x, y, cx, cy, chart_info
        ).chart

        chart.has_legend = True
        chart.legend.position = XL_LEGEND_POSITION.BOTTOM

    def _apply_slide_background(self, slide, slide_data, style_config):
        """应用幻灯片背景"""
        background = slide_data.get('background')

        if background and background.get('type') == 'solid':
            fill = slide.background.fill
            fill.solid()
            fill.fore_color.rgb = self._hex_to_rgb(background.get('color', '#FFFFFF'))
        elif background and background.get('type') == 'gradient':
            # python-pptx不支持渐变，使用主色调
            primary_color = style_config.get('colors', {}).get('primary', '#0070C0')
            fill = slide.background.fill
            fill.solid()
            fill.fore_color.rgb = self._hex_to_rgb(primary_color)

    def _apply_shape_fill(self, shape, color_hex):
        """应用形状填充颜色"""
        fill = shape.fill
        fill.solid()
        fill.fore_color.rgb = self._hex_to_rgb(color_hex)

    def _apply_font_style(self, paragraph, font_config, size=18, bold=False, color=None, opacity=100):
        """应用字体样式"""
        font = paragraph.font
        font.name = font_config.get('name', 'Microsoft YaHei')
        font.size = Pt(font_config.get('size', size))
        font.bold = font_config.get('bold', bold)

        if color:
            font.color.rgb = self._hex_to_rgb(color)
        elif font_config.get('color'):
            font.color.rgb = self._hex_to_rgb(font_config['color'])

    def _hex_to_rgb(self, hex_color):
        """将十六进制颜色转换为RGBColor对象"""
        hex_color = hex_color.replace('#', '')
        if len(hex_color) == 6:
            r = int(hex_color[0:2], 16)
            g = int(hex_color[2:4], 16)
            b = int(hex_color[4:6], 16)
            return RGBColor(r, g, b)
        return RGBColor(0, 0, 0)

    def _generate_temp_filename(self):
        """生成临时文件名"""
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"ppt_{timestamp}.pptx"
        temp_dir = tempfile.gettempdir()
        return os.path.join(temp_dir, filename)


def main():
    """主函数（命令行调用）"""
    import argparse
    import sys

    parser = argparse.ArgumentParser(description='Python PPT生成引擎')
    parser.add_argument('--input', required=True, help='输入JSON文件路径（包含content和style_config）')
    parser.add_argument('--output', help='输出PPT文件路径')

    args = parser.parse_args()

    try:
        # 读取输入文件
        with open(args.input, 'r', encoding='utf-8') as f:
            input_data = json.load(f)

        content = input_data.get('content')
        style_config = input_data.get('style_config')

        if not content:
            raise ValueError('缺少content参数')

        # 创建引擎并生成PPT
        engine = PythonPPTEngine()
        result = engine.generate(content, style_config, args.output)

        # 输出结果
        print(f"RESULT:{json.dumps(result, ensure_ascii=False, indent=2)}")

        return 0

    except Exception as e:
        print(f"[ERROR] 错误: {str(e)}", file=sys.stderr)
        return 1


# 导出引擎类
if __name__ == "__main__":
    sys.exit(main())

