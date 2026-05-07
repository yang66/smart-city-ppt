#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Reformat corrupted JavaScript files"""

import re

def format_js(content):
    """Simple JavaScript formatter"""
    # Add line breaks after key tokens
    content = re.sub(r'([;{}])\s*', r'\1\n', content)
    # Add line breaks before keywords
    content = re.sub(r'\s(class|function|const|let|var|if|else|for|while|return|async|await)\s', r'\n\1 ', content)
    # Add line breaks before comments
    content = re.sub(r'\s*(\/\/)', r'\n\1', content)
    # Clean up multiple blank lines
    content = re.sub(r'\n\s*\n\s*\n+', '\n\n', content)
    # Add line breaks after commas in object definitions
    content = re.sub(r',\s*', ',\n    ', content)

    return content

files_to_format = [
    'D:/SmartCityProject/frontend/js/agents/SolutionDesignAgent.js',
    'D:/SmartCityProject/frontend/js/agents/OutlineGenerationAgent.js',
    'D:/SmartCityProject/frontend/js/agents/DetailWritingAgent.js',
    'D:/SmartCityProject/frontend/js/agents/PPTGenerationAgent.js',
    'D:/SmartCityProject/frontend/js/agents/AgentOrchestrator.js',
    'D:/SmartCityProject/frontend/js/agents/DataChainLogger.js',
    'D:/SmartCityProject/frontend/js/agents/DataChainVisualization.js',
]

for file_path in files_to_format:
    import os
    print(f"Formatting {os.path.basename(file_path)}...")

    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    formatted = format_js(content)

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(formatted)

    print(f"  Done")

print("\nAll files formatted!")
