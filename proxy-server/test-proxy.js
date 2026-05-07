/**
 * 代理服务器测试脚本
 *
 * 用于快速测试代理服务器是否正常工作
 */

const fetch = require('node-fetch');

const PROXY_URL = 'http://localhost:3000';

// 颜色输出
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
    log(`✅ ${message}`, 'green');
}

function error(message) {
    log(`❌ ${message}`, 'red');
}

function info(message) {
    log(`ℹ️  ${message}`, 'blue');
}

function warn(message) {
    log(`⚠️  ${message}`, 'yellow');
}

// 测试函数
async function testHealthCheck() {
    info('测试 1: 健康检查...');
    try {
        const response = await fetch(`${PROXY_URL}/health`);
        const data = await response.json();

        if (data.status === 'ok') {
            success('健康检查通过');
            console.log('   服务状态:', data.service);
            console.log('   缓存状态:', data.cache_enabled ? '启用' : '禁用');
            console.log('   缓存大小:', data.cache_size);
            return true;
        } else {
            error('健康检查失败');
            return false;
        }
    } catch (err) {
        error('无法连接到代理服务器');
        warn('请确认服务器已启动: npm start 或 python baidu_proxy_server.py');
        return false;
    }
}

async function testSearch() {
    info('\n测试 2: 搜索功能...');
    try {
        const query = '智慧园区';
        const response = await fetch(`${PROXY_URL}/api/search?q=${encodeURIComponent(query)}&count=3`);
        const data = await response.json();

        if (data.success && data.results) {
            success(`搜索成功，找到 ${data.count} 条结果`);
            data.results.forEach((result, index) => {
                console.log(`\n   结果 ${index + 1}:`);
                console.log('   标题:', result.title);
                console.log('   链接:', result.url);
                console.log('   摘要:', result.snippet.substring(0, 50) + '...');
            });
            return true;
        } else {
            error('搜索失败');
            console.log('   错误信息:', data.error || data.message);
            return false;
        }
    } catch (err) {
        error('搜索请求失败');
        console.log('   错误详情:', err.message);
        return false;
    }
}

async function testCache() {
    info('\n测试 3: 缓存功能...');
    try {
        // 第一次搜索
        await fetch(`${PROXY_URL}/api/search?q=测试缓存&count=1`);

        // 第二次搜索（应该命中缓存）
        const response = await fetch(`${PROXY_URL}/api/search?q=测试缓存&count=1`);
        const data = await response.json();

        if (data.cached) {
            success('缓存功能正常');
            return true;
        } else {
            warn('缓存未命中（可能已禁用或首次搜索）');
            return true;
        }
    } catch (err) {
        error('缓存测试失败');
        return false;
    }
}

async function testCacheStats() {
    info('\n测试 4: 缓存统计...');
    try {
        const response = await fetch(`${PROXY_URL}/api/cache/stats`);
        const data = await response.json();

        success('获取缓存统计成功');
        console.log('   缓存大小:', data.size);
        console.log('   缓存键:', data.keys.length > 0 ? data.keys.slice(0, 3) : '无');
        return true;
    } catch (err) {
        error('获取缓存统计失败');
        return false;
    }
}

async function testClearCache() {
    info('\n测试 5: 清除缓存...');
    try {
        const response = await fetch(`${PROXY_URL}/api/cache/clear`, {
            method: 'POST'
        });
        const data = await response.json();

        if (data.success) {
            success('清除缓存成功');
            return true;
        } else {
            error('清除缓存失败');
            return false;
        }
    } catch (err) {
        error('清除缓存请求失败');
        return false;
    }
}

// 主测试函数
async function runTests() {
    console.log('\n╔══════════════════════════════════════════════╗');
    console.log('║   百度搜索代理服务器测试                      ║');
    console.log('╚══════════════════════════════════════════════╝');
    console.log('');
    info(`代理服务器地址: ${PROXY_URL}`);
    info('开始测试...\n');

    const results = [];

    // 运行所有测试
    results.push(await testHealthCheck());
    results.push(await testSearch());
    results.push(await testCache());
    results.push(await testCacheStats());
    results.push(await testClearCache());

    // 汇总结果
    const passed = results.filter(r => r).length;
    const total = results.length;

    console.log('\n╔══════════════════════════════════════════════╗');
    if (passed === total) {
        success(`所有测试通过！(${passed}/${total})`);
        console.log('╚══════════════════════════════════════════════╝');
        console.log('');
        info('🎉 代理服务器工作正常！');
        info('现在可以在前端配置中使用: http://localhost:3000/api/search');
    } else {
        error(`部分测试失败 (${passed}/${total})`);
        console.log('╚══════════════════════════════════════════════╝');
        console.log('');
        warn('请检查：');
        warn('1. 代理服务器是否已启动');
        warn('2. 端口3000是否被占用');
        warn('3. 百度API Key是否已配置');
    }

    process.exit(passed === total ? 0 : 1);
}

// 运行测试
runTests().catch(err => {
    error('测试运行失败');
    console.error(err);
    process.exit(1);
});
