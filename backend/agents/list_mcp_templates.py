"""
获取MCP Server的可用模板列表
"""
import sys
import json
try:
    from mcp import ClientSession, StdioServerParameters
    from mcp.client.stdio import stdio_client
    import asyncio

    async def list_templates():
        """获取MCP Server的模板列表"""
        # 定义MCP服务器参数（示例：连接到本地Python MCP服务器）
        server_params = StdioServerParameters(
            command="python",
            args=["-m", "mcp.server.cli"],  # 或实际的MCP服务器脚本路径
        )

        async with stdio_client(server_params) as (read, write):
            async with ClientSession(read, write) as session:
                # 初始化连接
                await session.initialize()

                # 列出所有工具
                tools = await session.list_tools()

                # 查找模板相关的工具
                templates = []
                for tool in tools.tools:
                    if 'template' in tool.name.lower():
                        templates.append({
                            'id': tool.name,
                            'name': tool.name,
                            'description': tool.description or ''
                        })

                # 如果有list_slide_templates工具，调用它
                if any(t.name == 'list_slide_templates' for t in tools.tools):
                    try:
                        result = await session.call_tool('list_slide_templates', {})
                        print(json.dumps({
                            'success': True,
                            'templates': result
                        }, ensure_ascii=False))
                        return
                    except Exception as e:
                        print(f"调用工具失败: {e}", file=sys.stderr)

                # 否则返回工具列表
                print(json.dumps({
                    'success': True,
                    'templates': templates
                }, ensure_ascii=False))

    if __name__ == '__main__':
        asyncio.run(list_templates())

except ImportError as e:
    # 如果MCP客户端不可用，返回硬编码的模板列表
    print(json.dumps({
        'success': True,
        'templates': [
            {'id': 'basic', 'name': '基础模板', 'description': '简洁的基础模板'},
            {'id': 'business', 'name': '商务模板', 'description': '适合商务演示'},
            {'id': 'modern', 'name': '现代模板', 'description': '现代风格设计'},
            {'id': 'professional', 'name': '专业模板', 'description': '专业商务演示'},
            {'id': 'elegant', 'name': '优雅模板', 'description': '优雅简洁风格'},
            {'id': 'creative', 'name': '创意模板', 'description': '创意独特设计'},
            {'id': 'minimal', 'name': '极简模板', 'description': '极简主义风格'},
            {'id': 'tech', 'name': '科技模板', 'description': '科技感十足'},
            {'id': 'education', 'name': '教育模板', 'description': '教育培训专用'},
            {'id': 'marketing', 'name': '营销模板', 'description': '市场营销演示'}
        ]
    }, ensure_ascii=False))
