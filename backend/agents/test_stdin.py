#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
测试stdin接收
"""
import sys
import json

try:
    # 读取stdin
    input_data = sys.stdin.read()
    print("[DEBUG] 成功读取stdin，长度:", len(input_data), file=sys.stderr)

    # 解析JSON
    if input_data:
        data = json.loads(input_data)
        print("[DEBUG] JSON解析成功", file=sys.stderr)
        print(json.dumps({"success": True, "message": "测试成功", "received": data}))
    else:
        print("[DEBUG] stdin为空", file=sys.stderr)
        print(json.dumps({"success": False, "error": "stdin为空"}))

except Exception as e:
    print("[ERROR]", str(e), file=sys.stderr)
    print(json.dumps({"success": False, "error": str(e)}))
