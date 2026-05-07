#!/usr/bin/env python3
"""
批量修复Python Agent文件的stdout/stderr问题
"""

import os
import re

# 需要修复的文件列表
FILES_TO_FIX = [
    'backend/agents/requirement_analysis.py',
    'backend/agents/outline_generation.py',
    'backend/agents/detail_writing.py',
    'backend/agents/ppt_generation.py',
    'backend/agents/solution_design.py',
]

def fix_file(file_path):
    """修复单个文件"""
    if not os.path.exists(file_path):
        print(f"⚠️  文件不存在: {file_path}")
        return False

    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    # 移除或注释掉stdout/stderr重包装
    patterns = [
        # 移除Windows下的stdout/stderr重包装
        (r"if sys\.platform == 'win32':\s*\n\s*sys\.stdout = io\.TextIOWrapper\(sys\.stdout\.buffer, encoding='utf-8', errors='replace'\)\s*\n\s*sys\.stderr = io\.TextIOWrapper\(sys\.stderr\.buffer, encoding='utf-8', errors='replace'\)",
         "# Windows stdout/stderr encoding handled by Node.js parent process"),
    ]

    for pattern, replacement in patterns:
        content = re.sub(pattern, replacement, content, flags=re.MULTILINE | re.DOTALL)

    if content != original_content:
        # 备份原文件
        backup_path = file_path + '.backup'
        with open(backup_path, 'w', encoding='utf-8') as f:
            f.write(original_content)

        # 写入修复后的内容
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)

        print(f"✅ 已修复: {file_path}")
        print(f"   备份: {backup_path}")
        return True
    else:
        print(f"ℹ️  无需修复: {file_path}")
        return False

if __name__ == '__main__':
    print("开始修复Python Agent文件...")
    print("=" * 60)

    fixed_count = 0
    for file_path in FILES_TO_FIX:
        if fix_file(file_path):
            fixed_count += 1

    print("=" * 60)
    print(f"✅ 完成！共修复 {fixed_count} 个文件")
