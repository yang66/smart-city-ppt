#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Fix class definitions in corrupted files"""

import re
import os

files_to_fix = [
    'D:/SmartCityProject/frontend/js/agents/SolutionDesignAgent.js',
    'D:/SmartCityProject/frontend/js/agents/OutlineGenerationAgent.js',
    'D:/SmartCityProject/frontend/js/agents/DetailWritingAgent.js',
    'D:/SmartCityProject/frontend/js/agents/PPTGenerationAgent.js',
    'D:/SmartCityProject/frontend/js/agents/AgentOrchestrator.js',
    'D:/SmartCityProject/frontend/js/agents/DataChainLogger.js',
    'D:/SmartCityProject/frontend/js/agents/DataChainVisualization.js',
]

for file_path in files_to_fix:
    print(f"Fixing {os.path.basename(file_path)}...")

    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Fix class definitions - add newline after opening brace
    content = re.sub(r'(class\s+\w+\s+extends\s+\w+\s+\{)\s*([a-z])', r'\1\n    \2', content)

    # Fix constructor indentation
    content = re.sub(r'\nconstructor\(\)', r'\n    constructor()', content)

    # Fix method definitions
    content = re.sub(r'\n(async\s+)?(\w+)\s*\(', r'\n    \1\2(', content)

    # Fix closing brace indentation
    content = re.sub(r'\n\}', r'\n}', content)

    # Write back
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"  Done")

print("\nAll files fixed!")
