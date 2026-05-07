/**
 * MCP Server API 测试脚本
 * 测试 PowerPoint MCP Server 的各种功能
 */

const MCP_SERVER_URL = 'http://localhost:8001';

async function testMCPServer() {
    console.log('========================================');
    console.log('   PowerPoint MCP Server 功能测试');
    console.log('========================================\n');

    // 测试1: 检查服务器状态
    console.log('[测试1] 检查MCP Server状态...');
    try {
        const response = await fetch(`${MCP_SERVER_URL}/`);
        console.log('✅ Server正在运行');
        console.log('   状态码:', response.status);
    } catch (error) {
        console.log('❌ 无法连接到MCP Server');
        console.log('   错误:', error.message);
        return;
    }

    // 测试2: 尝试不同的端点
    const endpoints = [
        '/tools',
        '/health',
        '/v1/tools',
        '/api/tools',
        '/'
    ];

    console.log('\n[测试2] 探测可用端点...');
    for (const endpoint of endpoints) {
        try {
            const response = await fetch(`${MCP_SERVER_URL}${endpoint}`);
            if (response.ok || response.status !== 404) {
                console.log(`✅ 找到端点: ${endpoint} (${response.status})`);
                try {
                    const data = await response.json();
                    console.log('   返回数据:', JSON.stringify(data, null, 2).substring(0, 200));
                } catch {
                    const text = await response.text();
                    console.log('   返回文本:', text.substring(0, 200));
                }
            }
        } catch (error) {
            console.log(`❌ ${endpoint} - ${error.message}`);
        }
    }

    // 测试3: 尝试调用MCP工具（根据MCP协议）
    console.log('\n[测试3] 测试MCP工具调用...');
    const toolPayloads = [
        {
            name: 'create_presentation',
            arguments: {
                title: '测试演示文稿',
                template: 'professional'
            }
        },
        {
            name: 'list_templates',
            arguments: {}
        }
    ];

    for (const payload of toolPayloads) {
        try {
            console.log(`\n   尝试调用工具: ${payload.name}`);
            const response = await fetch(`${MCP_SERVER_URL}/tools/${payload.name}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload.arguments)
            });

            if (response.ok) {
                const data = await response.json();
                console.log(`   ✅ 成功!`);
                console.log('   返回:', JSON.stringify(data, null, 2).substring(0, 500));
            } else {
                const text = await response.text();
                console.log(`   ❌ 失败 (${response.status}): ${text.substring(0, 200)}`);
            }
        } catch (error) {
            console.log(`   ❌ 错误: ${error.message}`);
        }
    }

    console.log('\n========================================');
    console.log('   测试完成');
    console.log('========================================');
}

// 运行测试
testMCPServer().catch(console.error);
