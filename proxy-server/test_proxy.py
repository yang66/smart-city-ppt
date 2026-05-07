"""
代理服务器测试脚本 (Python版本)

用于快速测试代理服务器是否正常工作
"""

import requests
import sys
from typing import Tuple, List

# 配置
PROXY_URL = 'http://localhost:3000'

# 颜色输出（仅Linux/Mac）
class Colors:
    reset = '\033[0m'
    green = '\033[32m'
    red = '\033[31m'
    yellow = '\033[33m'
    blue = '\033[36m'

def log(message: str, color: str = 'reset'):
    """带颜色的日志输出"""
    if sys.platform != 'win32':
        print(f"{getattr(Colors, color)}{message}{Colors.reset}")
    else:
        print(message)

def success(message: str):
    log(f"✅ {message}", 'green')

def error(message: str):
    log(f"❌ {message}", 'red')

def info(message: str):
    log(f"ℹ️  {message}", 'blue')

def warn(message: str):
    log(f"⚠️  {message}", 'yellow')

def test_health_check() -> bool:
    """测试1: 健康检查"""
    info('测试 1: 健康检查...')
    try:
        response = requests.get(f'{PROXY_URL}/health')
        data = response.json()

        if data.get('status') == 'ok':
            success('健康检查通过')
            print(f'   服务状态: {data.get("service")}')
            print(f'   缓存状态: {"启用" if data.get("cache_enabled") else "禁用"}')
            print(f'   缓存大小: {data.get("cache_size")}')
            return True
        else:
            error('健康检查失败')
            return False
    except Exception as err:
        error('无法连接到代理服务器')
        warn('请确认服务器已启动: python baidu_proxy_server.py')
        return False

def test_search() -> bool:
    """测试2: 搜索功能"""
    info('\n测试 2: 搜索功能...')
    try:
        query = '智慧园区'
        response = requests.get(f'{PROXY_URL}/api/search', params={'q': query, 'count': 3})
        data = response.json()

        if data.get('success') and 'results' in data:
            success(f'搜索成功，找到 {data.get("count")} 条结果')
            for index, result in enumerate(data['results'], 1):
                print(f'\n   结果 {index}:')
                print(f'   标题: {result.get("title")}')
                print(f'   链接: {result.get("url")}')
                snippet = result.get('snippet', '')[:50] + '...'
                print(f'   摘要: {snippet}')
            return True
        else:
            error('搜索失败')
            print(f'   错误信息: {data.get("error") or data.get("message")}')
            return False
    except Exception as err:
        error('搜索请求失败')
        print(f'   错误详情: {err}')
        return False

def test_cache() -> bool:
    """测试3: 缓存功能"""
    info('\n测试 3: 缓存功能...')
    try:
        # 第一次搜索
        requests.get(f'{PROXY_URL}/api/search', params={'q': '测试缓存', 'count': 1})

        # 第二次搜索（应该命中缓存）
        response = requests.get(f'{PROXY_URL}/api/search', params={'q': '测试缓存', 'count': 1})
        data = response.json()

        if data.get('cached'):
            success('缓存功能正常')
            return True
        else:
            warn('缓存未命中（可能已禁用或首次搜索）')
            return True
    except Exception as err:
        error('缓存测试失败')
        return False

def test_cache_stats() -> bool:
    """测试4: 缓存统计"""
    info('\n测试 4: 缓存统计...')
    try:
        response = requests.get(f'{PROXY_URL}/api/cache/stats')
        data = response.json()

        success('获取缓存统计成功')
        print(f'   缓存大小: {data.get("size")}')
        keys = data.get('keys', [])
        print(f'   缓存键: {keys[:3] if keys else "无"}')
        return True
    except Exception as err:
        error('获取缓存统计失败')
        return False

def test_clear_cache() -> bool:
    """测试5: 清除缓存"""
    info('\n测试 5: 清除缓存...')
    try:
        response = requests.post(f'{PROXY_URL}/api/cache/clear')
        data = response.json()

        if data.get('success'):
            success('清除缓存成功')
            return True
        else:
            error('清除缓存失败')
            return False
    except Exception as err:
        error('清除缓存请求失败')
        return False

def run_tests() -> None:
    """运行所有测试"""
    print('\n╔══════════════════════════════════════════════╗')
    print('║   百度搜索代理服务器测试 (Python)            ║')
    print('╚══════════════════════════════════════════════╝')
    print('')
    info(f'代理服务器地址: {PROXY_URL}')
    info('开始测试...\n')

    results = []

    # 运行所有测试
    results.append(test_health_check())
    results.append(test_search())
    results.append(test_cache())
    results.append(test_cache_stats())
    results.append(test_clear_cache())

    # 汇总结果
    passed = sum(results)
    total = len(results)

    print('\n╔══════════════════════════════════════════════╗')
    if passed == total:
        success(f'所有测试通过！({passed}/{total})')
        print('╚══════════════════════════════════════════════╝')
        print('')
        info('🎉 代理服务器工作正常！')
        info('现在可以在前端配置中使用: http://localhost:3000/api/search')
    else:
        error(f'部分测试失败 ({passed}/{total})')
        print('╚══════════════════════════════════════════════╝')
        print('')
        warn('请检查：')
        warn('1. 代理服务器是否已启动')
        warn('2. 端口3000是否被占用')
        warn('3. 百度API Key是否已配置')

    sys.exit(0 if passed == total else 1)

if __name__ == '__main__':
    try:
        run_tests()
    except KeyboardInterrupt:
        print('\n\n⚠️  测试被中断')
        sys.exit(1)
    except Exception as err:
        error(f'测试运行失败: {err}')
        sys.exit(1)
