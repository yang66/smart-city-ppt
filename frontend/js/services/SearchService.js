// ==================== 网络搜索服务 ====================
// 提供网络搜索能力，支持多种搜索API

/**
 * SearchService - 网络搜索服务
 * 功能：调用网络搜索API获取最新信息
 */
class SearchService {
    constructor() {
        this.searchProvider = localStorage.getItem('searchProvider') || 'none'; // none, bing, google, baidu, custom, wikipedia
        this.searchApiKey = localStorage.getItem('searchApiKey') || '';
        this.searchEndpoint = localStorage.getItem('searchEndpoint') || '';
        console.log('🔍 [SearchService] 初始化，搜索提供商:', this.searchProvider);
    }

    /**
     * 配置搜索服务
     */
    configure(provider, apiKey, endpoint = '') {
        this.searchProvider = provider;
        this.searchApiKey = apiKey;
        this.searchEndpoint = endpoint;

        // 保存到localStorage
        localStorage.setItem('searchProvider', provider);
        localStorage.setItem('searchApiKey', apiKey);
        if (endpoint) {
            localStorage.setItem('searchEndpoint', endpoint);
        }

        console.log('✅ [SearchService] 配置完成:', provider);
    }

    /**
     * 检查是否已配置搜索功能
     * Wikipedia不需要API Key
     */
    isConfigured() {
        if (this.searchProvider === 'wikipedia') {
            return this.searchProvider !== 'none';
        }
        return this.searchProvider !== 'none' && this.searchApiKey;
    }

    /**
     * 执行搜索
     * @param {string} query - 搜索关键词
     * @param {number} count - 返回结果数量（默认5）
     * @returns {Promise<Array>} 搜索结果数组
     */
    async search(query, count = 5) {
        console.log('🔍 [SearchService] 执行搜索:', query);

        if (!this.isConfigured()) {
            console.warn('⚠️ 搜索服务未配置，返回空结果');
            return [];
        }

        try {
            let results = [];

            switch (this.searchProvider) {
                case 'bing':
                    results = await this.searchBing(query, count);
                    break;
                case 'google':
                    results = await this.searchGoogle(query, count);
                    break;
                case 'baidu':
                    results = await this.searchBaidu(query, count);
                    break;
                case 'wikipedia':
                    results = await this.searchWikipedia(query, count);
                    break;
                case 'custom':
                    results = await this.searchCustom(query, count);
                    break;
                default:
                    console.warn('⚠️ 未知的搜索提供商:', this.searchProvider);
            }

            console.log(`✅ 搜索完成，找到 ${results.length} 条结果`);
            return results;

        } catch (error) {
            console.error('❌ 搜索失败:', error);
            throw new Error(`搜索失败: ${error.message}`);
        }
    }

    /**
     * Bing Web Search API
     * 文档: https://docs.microsoft.com/en-us/bing/search-apis/bing-web-search/overview
     */
    async searchBing(query, count) {
        const endpoint = this.searchEndpoint || 'https://api.bing.microsoft.com/v7.0/search';
        const url = `${endpoint}?q=${encodeURIComponent(query)}&count=${count}&responseFilter=webpages`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Ocp-Apim-Subscription-Key': this.searchApiKey,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Bing API错误 (${response.status}): ${errorText}`);
        }

        const data = await response.json();

        // 解析结果
        const results = (data.webPages?.value || []).map(item => ({
            title: item.name,
            url: item.url,
            snippet: item.snippet,
            datePublished: item.datePublished,
            provider: 'Bing'
        }));

        return results;
    }

    /**
     * Google Custom Search API
     * 文档: https://developers.google.com/custom-search/v1/overview
     */
    async searchGoogle(query, count) {
        // Google API需要搜索引擎ID (CX)
        const cx = localStorage.getItem('googleSearchEngineId') || '';
        if (!cx) {
            throw new Error('Google搜索需要配置搜索引擎ID (CX)');
        }

        const endpoint = this.searchEndpoint || 'https://www.googleapis.com/customsearch/v1';
        const url = `${endpoint}?key=${this.searchApiKey}&cx=${cx}&q=${encodeURIComponent(query)}&num=${count}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Google API错误 (${response.status}): ${errorText}`);
        }

        const data = await response.json();

        // 解析结果
        const results = (data.items || []).map(item => ({
            title: item.title,
            url: item.link,
            snippet: item.snippet,
            datePublished: null, // Google API默认不返回日期
            provider: 'Google'
        }));

        return results;
    }

    /**
     * 百度搜索API
     * 使用百度搜索开放API或自定义搜索API
     * 文档参考：
     * 1. 百度智能云搜索: https://cloud.baidu.com/product/search.html
     * 2. 百度自定义搜索API: 需要申请
     */
    async searchBaidu(query, count) {
        // 百度搜索API方式1：使用百度智能云API（需要申请AK/SK）
        // 百度搜索API方式2：使用自定义搜索API

        // 使用百度自定义搜索API（如果配置了endpoint）
        if (this.searchEndpoint && this.searchEndpoint.includes('baidu.com')) {
            return await this.searchBaiduCustom(query, count);
        }

        // 如果配置了本地代理服务器，使用标准参数格式
        if (this.searchEndpoint && (this.searchEndpoint.includes('localhost') || this.searchEndpoint.includes('127.0.0.1'))) {
            return await this.searchBaiduCustom(query, count);
        }

        // 默认使用百度搜索接口（简化版，实际需要申请API权限）
        // 这里使用一个通用的实现方式
        const endpoint = this.searchEndpoint || 'https://api.baidu.com/api/v1/search';

        // 百度API通常需要AK (Access Key) 和其他参数
        const ak = this.searchApiKey;

        // 构建请求参数 - 使用标准格式
        const params = new URLSearchParams({
            'q': query,
            'count': count.toString()
        });

        const url = `${endpoint}?${params.toString()}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                // 百度API可能需要特定的认证头
                'Authorization': ak ? `Bearer ${ak}` : undefined
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            // 检查是否返回了HTML错误页面
            if (errorText.trim().startsWith('<!DOCTYPE') || errorText.trim().startsWith('<html')) {
                throw new Error(`百度API错误 (${response.status}): 服务器返回HTML页面而非JSON数据，请检查API端点配置`);
            }
            throw new Error(`百度API错误 (${response.status}): ${errorText}`);
        }

        // 检查响应内容类型
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            // 检查是否是HTML
            if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
                throw new Error(`百度API返回了HTML页面而非JSON数据，请检查：\n1. API端点是否正确\n2. 代理服务器是否运行\n3. API Key是否有效`);
            }
            throw new Error(`百度API返回了非JSON数据（Content-Type: ${contentType}），请检查API配置`);
        }

        let data;
        try {
            data = await response.json();
        } catch (jsonError) {
            const text = await response.text();
            throw new Error(`百度API返回了无效的JSON数据：${text.substring(0, 200)}...`);
        }

        // 解析百度搜索结果格式
        // 百度的返回格式可能因API类型而异，这里提供一个通用解析
        const results = [];

        if (data.data && Array.isArray(data.data.results)) {
            // 百度智能云搜索API格式
            data.data.results.forEach(item => {
                results.push({
                    title: item.title || item.siteTitle || '',
                    url: item.url || item.link || '',
                    snippet: item.body || item.summary || item.description || '',
                    datePublished: item.date || item.time || null,
                    provider: 'Baidu'
                });
            });
        } else if (data.results && Array.isArray(data.results)) {
            // 百度自定义搜索API格式或代理服务器格式
            data.results.forEach(item => {
                results.push({
                    title: item.title,
                    url: item.url || item.link,
                    snippet: item.snippet || item.description || item.content || '',
                    datePublished: item.date || null,
                    provider: 'Baidu'
                });
            });
        }

        // 如果API返回格式不同，尝试其他解析方式
        if (results.length === 0 && data.items) {
            data.items.forEach(item => {
                results.push({
                    title: item.title,
                    url: item.link || item.url,
                    snippet: item.snippet || item.description || '',
                    datePublished: null,
                    provider: 'Baidu'
                });
            });
        }

        return results;
    }

    /**
     * 百度自定义搜索API
     */
    async searchBaiduCustom(query, count) {
        // 百度自定义搜索需要配置
        // 参考：https://ziyuan.baidu.com/

        const url = `${this.searchEndpoint}?q=${encodeURIComponent(query)}&count=${count}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.searchApiKey}`
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`百度自定义搜索API错误 (${response.status}): ${errorText}`);
        }

        const data = await response.json();

        const results = (data.results || data.items || []).map(item => ({
            title: item.title,
            url: item.url || item.link,
            snippet: item.snippet || item.description || '',
            datePublished: item.date || null,
            provider: 'Baidu'
        }));

        return results;
    }

    /**
     * Wikipedia 搜索 API (免费，无需API Key)
     * 使用中文Wikipedia以更好地支持中文搜索
     * 文档: https://zh.wikipedia.org/api/rest_v1/
     */
    async searchWikipedia(query, count) {
        // 中文Wikipedia - 完全免费，无需认证
        const searchEndpoint = 'https://zh.wikipedia.org/api/rest_v1/page/summary/';

        try {
            // 优化搜索关键词：提取核心概念
            const optimizedQuery = this.optimizeQueryForWikipedia(query);
            console.log(`🔍 Wikipedia搜索优化: "${query}" → "${optimizedQuery}"`);

            // 使用中文Wikipedia OpenSearch API
            const searchUrl = `https://zh.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(optimizedQuery)}&limit=${count}&namespace=0&format=json&origin=*`;

            const response = await fetch(searchUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Wikipedia API错误 (${response.status})`);
            }

            const data = await response.json();

            // Wikipedia OpenSearch API 返回格式: [query, [titles], [descriptions], [urls]]
            const results = [];
            if (Array.isArray(data) && data.length >= 4) {
                const titles = data[1] || [];
                const descriptions = data[2] || [];
                const urls = data[3] || [];

                for (let i = 0; i < Math.min(titles.length, count); i++) {
                    results.push({
                        title: titles[i] || 'Unknown',
                        url: urls[i] || '#',
                        snippet: descriptions[i] || '暂无描述',
                        datePublished: null,
                        provider: '中文维基百科'
                    });
                }
            }

            console.log(`✅ Wikipedia搜索成功，找到 ${results.length} 条结果`);
            return results;

        } catch (error) {
            console.error('❌ Wikipedia搜索失败:', error);
            // 返回空数组而不是抛出错误，让系统继续运行
            console.log('⚠️ Wikipedia搜索失败，返回空结果，系统将继续使用AI知识库');
            return [];
        }
    }

    /**
     * 优化查询关键词以适应Wikipedia
     * Wikipedia更适合搜索概念性文章，而不是具体的案例或趋势
     */
    optimizeQueryForWikipedia(query) {
        // 移除年份和时间词
        let optimized = query.replace(/20\d{2}/g, '').replace(/2025|2024|2023/g, '');
        optimized = optimized.replace(/最新|最近|当前|现代/g, '').trim();

        // 提取核心概念（取前2-3个词）
        const words = optimized.split(/\s+/);

        // 保留核心场景类型
        const coreConcepts = ['智慧城市', '智慧园区', '智慧交通', '智慧医疗', '物联网', '云计算', '大数据', '人工智能'];
        for (const concept of coreConcepts) {
            if (query.includes(concept)) {
                return concept; // 如果包含核心概念，直接返回
            }
        }

        // 否则返回前2个词
        return words.slice(0, 2).join(' ');
    }

    /**
     * 自定义搜索API
     * 用户可以集成自己的搜索服务
     */
    async searchCustom(query, count) {
        if (!this.searchEndpoint) {
            throw new Error('自定义搜索需要配置API端点');
        }

        const url = `${this.searchEndpoint}?q=${encodeURIComponent(query)}&count=${count}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${this.searchApiKey}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`自定义API错误 (${response.status}): ${errorText}`);
        }

        const data = await response.json();

        // 假设自定义API返回 { results: [{ title, url, snippet, date }] }
        const results = (data.results || []).map(item => ({
            title: item.title,
            url: item.url,
            snippet: item.snippet || item.description || '',
            datePublished: item.date || null,
            provider: 'Custom'
        }));

        return results;
    }

    /**
     * 智能搜索：根据场景类型和主题生成搜索关键词
     * 使用并发队列控制QPS（最多3个并发）
     */
    async smartSearch(scenarioType, topic, year = '2025') {
        console.log(`🎯 [SearchService] 智能搜索: ${scenarioType} - ${topic}`);

        const queries = this.buildSearchQueries(scenarioType, topic, year);
        const allResults = [];

        // 使用并发队列控制QPS（最多2个并发，更保守以避免QPS限制）
        console.log(`📋 开始并发搜索，共 ${queries.length} 个查询，最大并发数: 2，请求间隔: 500ms`);
        const results = await this._concurrentSearch(queries, 2, 500);

        // 收集所有结果
        results.forEach(result => {
            if (result.success) {
                allResults.push(...result.data);
            }
        });

        // 去重（基于URL）
        const uniqueResults = this.deduplicateResults(allResults);

        console.log(`✅ 智能搜索完成，共 ${uniqueResults.length} 条唯一结果`);
        return uniqueResults;
    }

    /**
     * 并发搜索队列：控制最大并发数和请求间隔
     * @param {Array<string>} queries - 搜索查询列表
     * @param {number} maxConcurrent - 最大并发数（默认2，更保守）
     * @param {number} minInterval - 请求之间的最小间隔（毫秒，默认500ms）
     * @returns {Promise<Array>} 搜索结果列表
     */
    async _concurrentSearch(queries, maxConcurrent = 2, minInterval = 500) {
        const results = [];
        const queue = [...queries]; // 复制查询队列
        const executing = new Set(); // 使用Set跟踪正在执行的Promise
        let lastRequestTime = 0; // 上次请求开始的时间

        // 创建执行单个搜索的包装函数（带指数退避重试）
        const executeSearch = async (query) => {
            const maxRetries = 3; // 最大重试次数
            let attempt = 0;

            while (attempt <= maxRetries) {
                try {
                    const data = await this.search(query, 3);
                    return {
                        success: true,
                        query,
                        data
                    };
                } catch (error) {
                    attempt++;
                    const errorMessage = error.message || '';

                    // 检查是否是QPS限制错误
                    const isQpsError = errorMessage.includes('qps request limit reached') ||
                                      errorMessage.includes('QPS') ||
                                      errorMessage.includes('rate limit') ||
                                      errorMessage.includes('too many requests');

                    // 如果是QPS限制错误且还有重试次数，则使用指数退避重试
                    if (isQpsError && attempt <= maxRetries) {
                        const backoffDelay = Math.min(1000 * Math.pow(2, attempt - 1), 10000); // 1s, 2s, 4s, 最大10s
                        console.warn(`⚠️ [SearchService] QPS限制错误，第 ${attempt} 次重试，等待 ${backoffDelay}ms...`);

                        // 等待退避时间
                        await new Promise(resolve => setTimeout(resolve, backoffDelay));
                        continue; // 重试
                    }

                    // 如果不是QPS错误或已达到最大重试次数，返回失败结果
                    if (attempt > maxRetries) {
                        console.error(`❌ [SearchService] 搜索失败（已重试 ${maxRetries} 次）: ${query}`);
                    }

                    return {
                        success: false,
                        query,
                        error: error.message
                    };
                }
            }
        };

        // 处理队列的函数
        const processQueue = async () => {
            let qpsErrorCount = 0; // QPS错误计数
            let dynamicMaxConcurrent = maxConcurrent; // 动态并发数
            let dynamicMinInterval = minInterval; // 动态最小间隔

            while (queue.length > 0 || executing.size > 0) {
                // 当还有未处理的查询且未达到并发限制时，启动新的搜索
                while (queue.length > 0 && executing.size < dynamicMaxConcurrent) {
                    // 确保请求之间有最小间隔
                    const now = Date.now();
                    const timeSinceLastRequest = now - lastRequestTime;
                    if (timeSinceLastRequest < dynamicMinInterval) {
                        await new Promise(resolve => setTimeout(resolve, dynamicMinInterval - timeSinceLastRequest));
                    }

                    const query = queue.shift();
                    lastRequestTime = Date.now();

                    const promise = executeSearch(query).then(result => {
                        executing.delete(promise); // 完成后从执行集中移除

                        // 如果遇到QPS错误，动态调整并发参数
                        if (!result.success && result.error && result.error.includes('qps')) {
                            qpsErrorCount++;
                            if (qpsErrorCount >= 2) {
                                // 连续2次QPS错误，降低并发数，增加间隔
                                dynamicMaxConcurrent = Math.max(1, Math.floor(dynamicMaxConcurrent / 2));
                                dynamicMinInterval = Math.min(2000, dynamicMinInterval * 1.5);
                                console.warn(`⚠️ [SearchService] 检测到频繁QPS限制，降低并发数至 ${dynamicMaxConcurrent}，间隔增加至 ${dynamicMinInterval}ms`);
                                qpsErrorCount = 0; // 重置计数
                            }
                        }

                        return result;
                    });
                    executing.add(promise);
                    results.push(promise);

                    // 在启动新请求后也添加延迟
                    if (queue.length > 0 && executing.size < dynamicMaxConcurrent) {
                        await new Promise(resolve => setTimeout(resolve, 100));
                    }
                }

                // 如果有任何正在执行的Promise，等待下一个完成
                if (executing.size > 0) {
                    await Promise.race(executing);
                }
            }
        };

        // 开始处理队列
        await processQueue();

        // 等待所有Promise完成并获取结果
        return await Promise.all(results);
    }

    /**
     * 构建搜索关键词列表
     */
    buildSearchQueries(scenarioType, topic, year) {
        const queries = [];

        // 基础查询
        queries.push(`${scenarioType} ${topic} ${year}`);
        queries.push(`${scenarioType} ${topic} 最新趋势`);
        queries.push(`${scenarioType} ${topic} 解决方案`);

        // 针对不同主题的特定查询
        const topicKeywords = {
            '行业趋势': ['发展趋势', '市场动态', '政策支持'],
            '技术方案': ['技术架构', '实施方案', '最佳实践'],
            '应用案例': ['成功案例', '标杆项目', '典型案例'],
            '物联网': ['IoT平台', '万物互联', '传感器'],
            '数据中台': ['数据治理', '数据平台', '数据共享'],
            'IOC': ['运营中心', '可视化平台', 'CIM']
        };

        const keywords = topicKeywords[topic] || [topic];
        keywords.forEach(keyword => {
            queries.push(`${scenarioType} ${keyword} ${year}`);
        });

        return queries;
    }

    /**
     * 结果去重
     */
    deduplicateResults(results) {
        const seen = new Set();
        return results.filter(result => {
            const key = result.url;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }

    /**
     * 格式化搜索结果为Markdown
     */
    formatResultsAsMarkdown(results, topic) {
        if (!results || results.length === 0) {
            return `### ${topic}（搜索结果）\n\n未找到相关结果。\n`;
        }

        let markdown = `### ${topic}（网络搜索结果）\n\n`;
        markdown += `**数据来源**：网络搜索（共${results.length}条结果）\n\n`;
        markdown += `**更新时间**：${new Date().toLocaleDateString('zh-CN')}\n\n`;

        results.forEach((result, index) => {
            markdown += `#### ${index + 1}. ${result.title}\n\n`;
            markdown += `${result.snippet}\n\n`;
            if (result.datePublished) {
                markdown += `**发布日期**：${result.datePublished}\n\n`;
            }
            markdown += `**来源**：[${result.provider}](${result.url})\n\n`;
            markdown += `---\n\n`;
        });

        return markdown;
    }

    /**
     * 清除配置
     */
    clearConfig() {
        this.searchProvider = 'none';
        this.searchApiKey = '';
        this.searchEndpoint = '';

        localStorage.removeItem('searchProvider');
        localStorage.removeItem('searchApiKey');
        localStorage.removeItem('searchEndpoint');

        console.log('🗑️ [SearchService] 配置已清除');
    }
}

// 导出（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.SearchService = SearchService;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SearchService;
}
