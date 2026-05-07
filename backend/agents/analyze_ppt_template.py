#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
分析PPT模板文件，提取布局信息
"""

import sys
import json
from pptx import Presentation

def analyze_template(ppt_path):
    """分析PPT模板，提取布局信息"""
    try:
        prs = Presentation(ppt_path)

        # 提取slide masters和layouts信息
        slide_masters = []
        for master in prs.slide_masters:
            layouts = []
            for layout in master.slide_layouts:
                layout_info = {
                    'name': layout.name,
                    'index': len(layouts),
                    'type': 'unknown'
                }

                # 检测布局类型
                if layout.name:
                    name_lower = layout.name.lower()
                    if 'title' in name_lower:
                        layout_info['type'] = 'title'
                    elif 'blank' in name_lower:
                        layout_info['type'] = 'blank'
                    elif 'content' in name_lower:
                        layout_info['type'] = 'content'
                    elif 'two' in name_lower or 'comparison' in name_lower:
                        layout_info['type'] = 'twocolumn'

                # 统计placeholders
                placeholders = []
                for placeholder in layout.placeholders:
                    placeholders.append({
                        'type': placeholder.placeholder_format.type,
                        'id': placeholder.placeholder_format.idx
                    })

                layout_info['placeholders'] = placeholders
                layout_info['placeholderCount'] = len(placeholders)
                layouts.append(layout_info)

            master_info = {
                'name': master.name if hasattr(master, 'name') else 'Master',
                'layoutCount': len(layouts),
                'layouts': layouts
            }
            slide_masters.append(master_info)

        # 统计信息
        result = {
            'success': True,
            'slideMasters': slide_masters,
            'totalLayouts': sum(len(m['layouts']) for m in slide_masters),
            'slideCount': len(prs.slides),
            'templateInfo': {
                'width': prs.slide_width.inches,
                'height': prs.slide_height.inches,
                'hasMasters': len(prs.slide_masters)
            }
        }

        return result

    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({'success': False, 'error': '缺少文件路径参数'}))
        sys.exit(1)

    ppt_path = sys.argv[1]
    result = analyze_template(ppt_path)
    print(json.dumps(result, ensure_ascii=False, indent=2))
