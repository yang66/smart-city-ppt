"""
百度搜索API代理服务器 (Python版本)

功能：
1. 解决前端CORS跨域问题
2. 隐藏API Key，提高安全性
3. 支持多种百度API格式
4. 提供缓存机制，减少API调用

使用方法：
1. 安装依赖：pip install -r requirements.txt
2. 配置环境变量或修改config.py
3. 运行：python baidu_proxy_server.py
4. 前端访问：http://localhost:3000/api/search?q=关键词
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from datetime import datetime, timedelta
from functools import wraps
import logging
from dotenv import load_dotenv

# ==================== 配置 ====================

# 加载环境变量
load_dotenv()

app = Flask(__name__)
CORS(app)  # 启用CORS

# 配置日志（修复Windows控制台UTF-8编码问题）
import sys

# 确保控制台使用UTF-8编码
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('baidu_proxy.log', encoding='utf-8'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# 百度API配置
BAIDU_API_KEY = os.environ.get('BAIDU_API_KEY', 'YOUR_BAIDU_API_KEY')
BAIDU_SECRET_KEY = os.environ.get('BAIDU_SECRET_KEY', '')
BAIDU_API_ENDPOINT = os.environ.get(
    'BAIDU_API_ENDPOINT',
    'https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/plugin/search'
)

# 缓存配置
ENABLE_CACHE = os.environ.get('ENABLE_CACHE', 'true').lower() == 'true'
CACHE_TTL = timedelta(hours=1)
cache = {}

# ==================== 缓存装饰器 ====================

def cached(timeout=CACHE_TTL):
    """缓存装饰器"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # 构建缓存键
            query = request.args.get('q') or request.json.get('query', '')
            cache_key = f"search:{query}"

            # 检查是否刷新缓存
            refresh = request.args.get('refresh', 'false').lower() == 'true'
            if refresh:
                cache.pop(cache_key, None)

            # 检查缓存
            if ENABLE_CACHE and cache_key in cache:
                cached_data, cached_time = cache[cache_key]
                if datetime.now() - cached_time < timeout:
                    logger.info(f"✅ 缓存命中: {query}")
                    return jsonify({
                        'success': True,
                        'cached': True,
                        'results': cached_data,
                        'count': len(cached_data)
                    })

            # 执行函数
            result = f(*args, **kwargs)

            # 缓存结果
            if ENABLE_CACHE and isinstance(result, tuple) and len(result) == 2:
                results, status_code = result
                if status_code == 200:
                    cache[cache_key] = (results.json, datetime.now())
                    return results

                # 清理旧缓存
                if len(cache) > 100:
                    oldest_key = next(iter(cache))
                    cache.pop(oldest_key)

            return result

        return decorated_function
    return decorator

# ==================== 错误处理 ====================

@app.errorhandler(400)
def bad_request(error):
    return jsonify({
        'error': 'Bad Request',
        'message': str(error)
    }), 400

@app.errorhandler(500)
def internal_error(error):
    logger.error(f'Internal error: {error}')
    return jsonify({
        'error': 'Internal Server Error',
        'message': str(error)
    }), 500

# ==================== API路由 ====================

@app.route('/health', methods=['GET'])
def health_check():
    """健康检查端点"""
    return jsonify({
        'status': 'ok',
        'service': 'Baidu Search Proxy Server (Python)',
        'timestamp': datetime.now().isoformat(),
        'cache_enabled': ENABLE_CACHE,
        'cache_size': len(cache)
    })

@app.route('/api/search', methods=['GET'])
@cached()
def search_get():
    """GET搜索端点"""
    try:
        query = request.args.get('q')
        count = int(request.args.get('count', 5))

        if not query:
            return jsonify({
                'error': 'Missing required parameter: q',
                'message': '请提供搜索关键词'
            }), 400

        logger.info(f"🔍 搜索: '{query}' (count: {count})")

        results = search_baidu(query, count)

        return jsonify({
            'success': True,
            'cached': False,
            'results': results,
            'count': len(results),
            'query': query
        })

    except Exception as e:
        logger.error(f'❌ 搜索失败: {e}')
        return jsonify({
            'error': 'Search failed',
            'message': str(e)
        }), 500

@app.route('/api/search', methods=['POST'])
@cached()
def search_post():
    """POST搜索端点"""
    try:
        data = request.get_json()
        query = data.get('query')
        count = data.get('count', 5)

        if not query:
            return jsonify({
                'error': 'Missing required field: query'
            }), 400

        logger.info(f"🔍 POST搜索: '{query}'")

        results = search_baidu(query, count)

        return jsonify({
            'success': True,
            'cached': False,
            'results': results
        })

    except Exception as e:
        logger.error(f'❌ POST搜索失败: {e}')
        return jsonify({
            'error': 'Search failed',
            'message': str(e)
        }), 500

@app.route('/api/cache/clear', methods=['POST'])
def clear_cache():
    """清除缓存"""
    cache.clear()
    logger.info('🗑️ 缓存已清除')
    return jsonify({
        'success': True,
        'message': 'Cache cleared'
    })

@app.route('/api/cache/stats', methods=['GET'])
def cache_stats():
    """获取缓存统计"""
    return jsonify({
        'size': len(cache),
        'keys': list(cache.keys()),
        'enabled': ENABLE_CACHE,
        'ttl_seconds': int(CACHE_TTL.total_seconds())
    })

# ==================== 百度API调用 ====================

def search_baidu(query, count):
    """调用百度搜索API"""

    # 方案1：使用百度千帆大模型平台
    if 'wenxinworkshop' in BAIDU_API_ENDPOINT:
        return search_with_wenxin(query, count)

    # 方案2：使用百度智能云搜索API
    elif 'baidubce.com' in BAIDU_API_ENDPOINT:
        return search_with_baidu_cloud(query, count)

    # 方案3：通用百度搜索API
    else:
        return search_generic(query, count)

def search_with_wenxin(query, count):
    """使用百度千帆大模型平台 - 使用API Key作为access_token"""
    # 百度千帆平台：将API Key作为access_token参数
    url = f"{BAIDU_API_ENDPOINT}?access_token={BAIDU_API_KEY}"
    headers = {
        'Content-Type': 'application/json'
    }
    payload = {
        'query': query,
        'max_results': count
    }

    response = requests.post(url, json=payload, headers=headers, timeout=10)

    if response.status_code != 200:
        error_text = response.text
        raise Exception(f'百度API错误 ({response.status_code}): {error_text}')

    data = response.json()
    return parse_baidu_results(data)

def search_with_baidu_cloud(query, count):
    """使用百度智能云搜索API"""
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {BAIDU_API_KEY}'
    }
    payload = {
        'query': query,
        'top_num': count
    }

    response = requests.post(BAIDU_API_ENDPOINT, json=payload, headers=headers, timeout=10)

    if response.status_code != 200:
        error_text = response.text
        raise Exception(f'百度智能云API错误 ({response.status_code}): {error_text}')

    data = response.json()
    return parse_baidu_results(data)

def search_generic(query, count):
    """通用百度搜索"""
    url = f"{BAIDU_API_ENDPOINT}"
    params = {
        'wd': query,
        'rn': count
    }
    headers = {
        'Authorization': f'Bearer {BAIDU_API_KEY}'
    }

    response = requests.get(url, params=params, headers=headers, timeout=10)

    if response.status_code != 200:
        raise Exception(f'百度API错误 ({response.status_code})')

    data = response.json()
    return parse_baidu_results(data)

def parse_baidu_results(data):
    """解析百度API返回的结果"""
    results = []

    # 尝试多种百度API返回格式
    if 'result' in data and isinstance(data['result'], list):
        for item in data['result']:
            results.append({
                'title': item.get('title') or item.get('name', ''),
                'url': item.get('url') or item.get('link', ''),
                'snippet': item.get('body') or item.get('description') or item.get('snippet', ''),
                'datePublished': item.get('date') or item.get('time'),
                'provider': 'Baidu'
            })

    elif 'data' in data and isinstance(data['data'], dict):
        data_results = data['data'].get('results', [])
        if isinstance(data_results, list):
            for item in data_results:
                results.append({
                    'title': item.get('title') or item.get('siteTitle', ''),
                    'url': item.get('url') or item.get('link', ''),
                    'snippet': item.get('body') or item.get('summary') or item.get('description', ''),
                    'datePublished': item.get('date') or item.get('time'),
                    'provider': 'Baidu'
                })

    elif 'results' in data and isinstance(data['results'], list):
        for item in data['results']:
            results.append({
                'title': item.get('title', ''),
                'url': item.get('url') or item.get('link', ''),
                'snippet': item.get('content') or item.get('description') or item.get('snippet', ''),
                'datePublished': item.get('date'),
                'provider': 'Baidu'
            })

    return results

def get_baidu_access_token():
    """获取百度访问令牌（用于千帆平台）"""
    # 如果API Key本身就是access token，直接返回
    if len(BAIDU_API_KEY) > 100:
        return BAIDU_API_KEY

    if not BAIDU_SECRET_KEY:
        raise Exception('需要配置 BAIDU_SECRET_KEY 环境变量')

    token_url = f"https://aip.baidubce.com/oauth/2.0/token"
    params = {
        'grant_type': 'client_credentials',
        'client_id': BAIDU_API_KEY,
        'client_secret': BAIDU_SECRET_KEY
    }

    response = requests.get(token_url, params=params, timeout=10)

    if response.status_code != 200:
        raise Exception('获取百度访问令牌失败')

    data = response.json()
    return data.get('access_token')

# ==================== 启动服务器 ====================

if __name__ == '__main__':
    PORT = int(os.environ.get('PORT', 3000))

    print('='*50)
    print('  Baidu Search API Proxy Server (Python)')
    print('='*50)
    print('')
    print(f'[START] Server running at: http://localhost:{PORT}')
    print(f'[HEALTH] Health check: http://localhost:{PORT}/health')
    print(f'[SEARCH] Search API: http://localhost:{PORT}/api/search?q=test')
    print('')
    print(f'[CONFIG]')
    print(f'   - Baidu API Endpoint: {BAIDU_API_ENDPOINT}')
    if BAIDU_API_KEY != 'YOUR_BAIDU_API_KEY':
        print(f'   - API Key: {BAIDU_API_KEY[:10]}...')
    else:
        print(f'   - API Key: Not configured!')
    print(f'   - Cache: {"Enabled" if ENABLE_CACHE else "Disabled"}')
    print('')
    print(f'[INFO]')
    print(f'   1. Set environment variable BAIDU_API_KEY')
    print(f'   2. For Qianfan platform, also set BAIDU_SECRET_KEY')
    print(f'   3. Frontend custom endpoint: http://localhost:{PORT}/api/search')
    print('')

    app.run(host='0.0.0.0', port=PORT, debug=False)
