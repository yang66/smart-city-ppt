#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Fix newline before class declarations"""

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

    # Add newline before class declarations
    content = re.sub(r'\*/(class\s+)', r'\*/\n\1', content)

    # Add newline after opening brace of class
    content = re.sub(r'(class\s+\w+\s+extends\s+\w+\s+\{)\s*', r'\1\n', content)

    # Add newline after opening brace of methods
    content = re.sub(r'(\w+)\(([^)]*)\)\s+\{', r'\1(\2) {', content)
    content = re.sub(r'(\{)\s*([a-zA-Z_$])', r'\1\n    \2', content)

    # Fix closing braces
    content = re.sub(r'\s*\}\s*([a-zA-Z_$])', r'\}\n\n\1', content)

    # Normalize newlines
    content = content.replace('\r\n', '\n').replace('\n', '\r\n')

    # Write back
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"  Done")

print("\nAll files fixed!")
