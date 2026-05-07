#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Reformat corrupted Agent files - add line breaks"""

import re
import os

agent_files = [
    'D:/SmartCityProject/frontend/js/agents/SolutionDesignAgent.js',
    'D:/SmartCityProject/frontend/js/agents/OutlineGenerationAgent.js',
    'D:/SmartCityProject/frontend/js/agents/DetailWritingAgent.js',
    'D:/SmartCityProject/frontend/js/agents/PPTGenerationAgent.js',
    'D:/SmartCityProject/frontend/js/agents/AgentOrchestrator.js',
    'D:/SmartCityProject/frontend/js/agents/DataChainLogger.js',
    'D:/SmartCityProject/frontend/js/agents/DataChainVisualization.js',
]

for file_path in agent_files:
    print(f"Processing {os.path.basename(file_path)}...")

    # Read file
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Add line breaks after common JavaScript patterns
    # This will format the minified-like content
    patterns = [
        (r'(\S)\s*(\/\/)', r'\1\n\2'),  # Before comments
        (r'(\S)\s*(\{)', r'\1\n\2'),  # Before opening braces
        (r'(\})\s*(\w)', r'\1\n\2'),  # After closing braces
        (r'(\})\s*(if)', r'\1\n\2'),  # After closing braces before if
        (r'(\})\s*(return)', r'\1\n\2'),  # After closing braces before return
        (r'(;)\s*(\/\/)', r'\1\n\2'),  # Before comments
        (r'(;)\s*(\{)', r'\1\n\2'),  # Before opening braces
        (r'(;)\s*(class\b)', r'\1\n\2'),  # Before class
        (r'(\})\s*(module\.exports)', r'\1\n\2'),  # Before module.exports
    ]

    formatted = content
    for pattern, replacement in patterns:
        formatted = re.sub(pattern, replacement, formatted)

    # Add line breaks after opening braces of blocks
    formatted = re.sub(r'(\{)\s*', r'\1\n', formatted)

    # Add line breaks before closing braces
    formatted = re.sub(r'\s*(\})', r'\n\1', formatted)

    # Clean up multiple blank lines
    formatted = re.sub(r'\n\s*\n\s*\n', '\n\n', formatted)

    # Ensure CRLF line endings
    formatted = formatted.replace('\r\n', '\n').replace('\n', '\r\n')

    # Write back
    with open(file_path, 'w', encoding='utf-8', newline='\r\n') as f:
        f.write(formatted)

    print(f"  OK - Formatted")

print("\nAll done!")
