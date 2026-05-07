"""
PPT模板配置
支持多种专业模板风格
"""

PPT_TEMPLATES = {
    "modern_blue": {
        "name": "现代蓝（商务）",
        "description": "适合商务汇报、方案展示",
        "colors": {
            "primary": (0, 112, 192),      # 蓝色
            "secondary": (255, 255, 255),  # 白色
            "accent": (0, 176, 240),       # 亮蓝
            "text": (51, 51, 51),          # 深灰
            "background": (230, 240, 250)  # 浅蓝背景
        },
        "fonts": {
            "title": "Microsoft YaHei",
            "content": "Microsoft YaHei",
            "title_size": 44,
            "content_size": 18
        }
    },
    "elegant_green": {
        "name": "优雅绿（环保）",
        "description": "适合环保、可持续发展主题",
        "colors": {
            "primary": (0, 128, 64),       # 绿色
            "secondary": (255, 255, 255),
            "accent": (76, 175, 80),
            "text": (51, 51, 51),
            "background": (235, 245, 235)
        },
        "fonts": {
            "title": "Microsoft YaHei",
            "content": "Microsoft YaHei",
            "title_size": 44,
            "content_size": 18
        }
    },
    "professional_gray": {
        "name": "专业灰（科技）",
        "description": "适合科技、技术方案展示",
        "colors": {
            "primary": (89, 89, 89),       # 深灰
            "secondary": (255, 255, 255),
            "accent": (0, 120, 215),       # 蓝色点缀
            "text": (51, 51, 51),
            "background": (245, 245, 245)
        },
        "fonts": {
            "title": "Microsoft YaHei",
            "content": "Microsoft YaHei",
            "title_size": 44,
            "content_size": 18
        }
    },
    "warm_red": {
        "name": "暖红（政府）",
        "description": "适合政府项目、公共服务",
        "colors": {
            "primary": (198, 47, 47),      # 深红
            "secondary": (255, 255, 255),
            "accent": (255, 152, 0),
            "text": (51, 51, 51),
            "background": (255, 240, 235)
        },
        "fonts": {
            "title": "Microsoft YaHei",
            "content": "Microsoft YaHei",
            "title_size": 44,
            "content_size": 18
        }
    },
    "minimal_dark": {
        "name": "极简黑（设计）",
        "description": "适合设计类、创意展示",
        "colors": {
            "primary": (0, 0, 0),          # 黑色
            "secondary": (255, 255, 255),
            "accent": (200, 200, 200),    # 灰色
            "text": (0, 0, 0),
            "background": (250, 250, 250)
        },
        "fonts": {
            "title": "Microsoft YaHei Light",
            "content": "Microsoft YaHei",
            "title_size": 48,
            "content_size": 16
        }
    }
}

# 布局模板
LAYOUT_TEMPLATES = {
    "title_only": {
        "name": "仅标题",
        "description": "只有标题，适合章节页"
    },
    "title_content": {
        "name": "标题+内容",
        "description": "标题和正文内容"
    },
    "title_content_chart": {
        "name": "标题+内容+图表",
        "description": "标题、内容和数据图表"
    },
    "two_columns": {
        "name": "双栏布局",
        "description": "左右分栏，适合对比"
    },
    "three_columns": {
        "name": "三栏布局",
        "description": "三列内容，适合并列展示"
    },
    "image_right": {
        "name": "图片右置",
        "description": "左文字右图片"
    },
    "image_left": {
        "name": "图片左置",
        "description": "左图片右文字"
    }
}

def get_template_info(template_id):
    """获取模板信息"""
    if template_id not in PPT_TEMPLATES:
        return PPT_TEMPLATES['modern_blue']
    return PPT_TEMPLATES[template_id]

def list_available_templates():
    """列出所有可用模板"""
    return [
        {
            'id': key,
            'name': value['name'],
            'description': value['description'],
            'colors': value['colors']
        }
        for key, value in PPT_TEMPLATES.items()
    ]
