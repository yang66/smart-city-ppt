#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Fix Agent exports - preserve line breaks using Python"""

import re
import os

agent_files = [
    ('D:/SmartCityProject/frontend/js/agents/SolutionDesignAgent.js', 'SolutionDesignAgent'),
    ('D:/SmartCityProject/frontend/js/agents/OutlineGenerationAgent.js', 'OutlineGenerationAgent'),
    ('D:/SmartCityProject/frontend/js/agents/DetailWritingAgent.js', 'DetailWritingAgent'),
    ('D:/SmartCityProject/frontend/js/agents/PPTGenerationAgent.js', 'PPTGenerationAgent'),
    ('D:/SmartCityProject/frontend/js/agents/AgentOrchestrator.js', 'AgentOrchestrator'),
    ('D:/SmartCityProject/frontend/js/agents/DataChainLogger.js', 'DataChainLogger'),
    ('D:/SmartCityProject/frontend/js/agents/DataChainVisualization.js', 'DataChainVisualization'),
]

for file_path, class_name in agent_files:
    print(f"Processing {file_path}...")

    # Read file
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Check if already has window export
    if f'window.{class_name}' in content:
        print(f"  OK - Already has window export")
        continue

    # Find the module.exports pattern
    pattern = r"if \(typeof module !== 'undefined' && module\.exports\) \{\s*module\.exports = " + class_name + r";\s*\}"

    if not re.search(pattern, content):
        print(f"  WARNING - Pattern not found")
        # Try to find any module.exports
        if 'module.exports' in content:
            print(f"  Found module.exports, trying to insert before it...")
            # Insert window export before module.exports
            content = content.replace(
                "if (typeof module !== 'undefined' && module.exports) {",
                f"if (typeof window !== 'undefined') {{\n    window.{class_name} = {class_name};\n}}\nif (typeof module !== 'undefined' && module.exports) {{"
            )
        else:
            print(f"  No module.exports found, skipping")
            continue
    else:
        # Replace the pattern
        replacement = f"if (typeof window !== 'undefined') {{\n    window.{class_name} = {class_name};\n}}\nif (typeof module !== 'undefined' && module.exports) {{\n    module.exports = {class_name};\n}}"
        content = re.sub(pattern, replacement, content)

    # Write back with CRLF line endings
    content = content.replace('\r\n', '\n').replace('\n', '\r\n')
    with open(file_path, 'w', encoding='utf-8', newline='\r\n') as f:
        f.write(content)

    print(f"  OK - Added window export")

print("\nAll done!")
