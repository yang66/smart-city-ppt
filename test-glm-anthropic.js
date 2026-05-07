/**
 * 测试 GLM Anthropic 兼容接口
 * API URL: https://open.bigmodel.cn/api/anthropic
 */

const API_URL = 'https://open.bigmodel.cn/api/anthropic/v1/messages';
const API_KEY = process.env.GLM_API_KEY || 'YOUR_API_KEY_HERE'; // 请设置您的 API Key
const MODEL = 'glm-4.6v-flash';

async function testGLMAnthropic() {
    console.log('========================================');
    console.log('测试 GLM Anthropic 兼容接口');
    console.log('========================================');
    console.log(`API URL: ${API_URL}`);
    console.log(`Model: ${MODEL}`);
    console.log(`API Key: ${API_KEY.substring(0, 10)}...`);
    console.log('');

    if (API_KEY === 'YOUR_API_KEY_HERE') {
        console.error('❌ 请设置 GLM_API_KEY 环境变量');
        console.log('   使用方式: GLM_API_KEY=your_key node test-glm-anthropic.js');
        process.exit(1);
    }

    try {
        console.log('📡 发送测试请求...');

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: MODEL,
                max_tokens: 100,
                messages: [
                    {
                        role: 'user',
                        content: '你好，请简单回复"测试成功"'
                    }
                ]
            })
        });

        console.log(`✅ 收到响应`);
        console.log(`   Status: ${response.status} ${response.statusText}`);
        console.log(`   Headers:`);
        response.headers.forEach((value, key) => {
            console.log(`   - ${key}: ${value}`);
        });
        console.log('');

        const data = await response.json();

        if (response.ok) {
            console.log('✅ 测试成功！');
            console.log('');
            console.log('响应内容:');
            console.log(JSON.stringify(data, null, 2));
            console.log('');

            if (data.content && data.content.length > 0) {
                console.log('AI 回复:');
                console.log(data.content[0].text);
            }

            console.log('');
            console.log('========================================');
            console.log('✅ GLM Anthropic 兼容接口可用！');
            console.log('========================================');
        } else {
            console.log('❌ 测试失败');
            console.log('');
            console.log('错误信息:');
            console.log(JSON.stringify(data, null, 2));

            if (data.error) {
                console.log('');
                console.log(`错误类型: ${data.error.type}`);
                console.log(`错误消息: ${data.error.message}`);
            }
        }

    } catch (error) {
        console.error('❌ 请求失败:', error.message);
        console.error('');
        console.error('错误详情:');
        console.error(error);
    }
}

// 运行测试
testGLMAnthropic();
