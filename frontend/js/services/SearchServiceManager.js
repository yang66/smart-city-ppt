/**
 * 全局搜索服务管理器（单例模式）
 * 统一管理所有智能体的网络搜索功能
 */

class SearchServiceManager {
    constructor() {
        if (SearchServiceManager.instance) {
            return SearchServiceManager.instance;
        }

        this.searchService = null;
        this.config = {
            provider: localStorage.getItem('searchProvider') || 'none',
            apiKey: localStorage.getItem('searchApiKey') || '',
            endpoint: localStorage.getItem('searchEndpoint') || ''
        };

        // 如果SearchService已加载，初始化实例
        if (typeof SearchService !== 'undefined') {
            this.searchService = new SearchService();
            this._applyConfig();
        }

        SearchServiceManager.instance = this;
        console.log('✅ [SearchServiceManager] 全局单例已创建');
    }

    /**
     * 获取单例实例
     */
    static getInstance() {
        if (!SearchServiceManager.instance) {
            SearchServiceManager.instance = new SearchServiceManager();
        }
        return SearchServiceManager.instance;
    }

    /**
     * 配置搜索服务
     */
    configure(provider, apiKey, endpoint = '') {
        this.config = { provider, apiKey, endpoint };

        // 保存到localStorage
        localStorage.setItem('searchProvider', provider);
        localStorage.setItem('searchApiKey', apiKey);
        if (endpoint) {
            localStorage.setItem('searchEndpoint', endpoint);
        }

        // 应用配置
        this._applyConfig();

        console.log(`✅ [SearchServiceManager] 已配置: ${provider}`);
    }

    /**
     * 应用配置到搜索服务
     */
    _applyConfig() {
        if (!this.searchService) {
            console.warn('⚠️ [SearchServiceManager] SearchService未加载');
            return;
        }

        if (this.config.provider !== 'none') {
            this.searchService.configure(
                this.config.provider,
                this.config.apiKey,
                this.config.endpoint
            );
        }
    }

    /**
     * 执行搜索（供智能体调用）
     */
    async search(query, count = 5) {
        if (!this.isConfigured()) {
            console.warn('⚠️ [SearchServiceManager] 搜索服务未配置');
            return [];
        }

        try {
            return await this.searchService.search(query, count);
        } catch (error) {
            console.error('❌ [SearchServiceManager] 搜索失败:', error);
            throw error;
        }
    }

    /**
     * 智能搜索（供智能体调用）
     */
    async smartSearch(scenarioType, topic, year = '2025') {
        if (!this.isConfigured()) {
            console.warn('⚠️ [SearchServiceManager] 搜索服务未配置');
            return [];
        }

        try {
            return await this.searchService.smartSearch(scenarioType, topic, year);
        } catch (error) {
            console.error('❌ [SearchServiceManager] 智能搜索失败:', error);
            throw error;
        }
    }

    /**
     * 检查是否已配置
     */
    isConfigured() {
        if (!this.searchService) {
            return false;
        }
        return this.searchService.isConfigured();
    }

    /**
     * 获取当前配置
     */
    getConfig() {
        return { ...this.config };
    }

    /**
     * 获取搜索服务状态
     */
    getStatus() {
        return {
            isConfigured: this.isConfigured(),
            provider: this.config.provider,
            hasApiKey: !!this.config.apiKey,
            hasEndpoint: !!this.config.endpoint
        };
    }

    /**
     * 清除配置
     */
    clearConfig() {
        this.config = {
            provider: 'none',
            apiKey: '',
            endpoint: ''
        };

        localStorage.removeItem('searchProvider');
        localStorage.removeItem('searchApiKey');
        localStorage.removeItem('searchEndpoint');

        if (this.searchService) {
            this.searchService.clearConfig();
        }

        console.log('🗑️ [SearchServiceManager] 配置已清除');
    }

    /**
     * 测试搜索功能
     */
    async testSearch(query = 'test') {
        if (!this.isConfigured()) {
            return {
                success: false,
                message: '搜索服务未配置'
            };
        }

        try {
            const results = await this.search(query, 2);
            return {
                success: true,
                message: `搜索成功，找到 ${results.length} 条结果`,
                results: results,
                count: results.length
            };
        } catch (error) {
            return {
                success: false,
                message: `搜索失败: ${error.message}`,
                error: error.message
            };
        }
    }
}

// 创建全局单例
const globalSearchManager = new SearchServiceManager();

// 导出
if (typeof window !== 'undefined') {
    window.SearchServiceManager = SearchServiceManager;
    window.globalSearchManager = globalSearchManager;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SearchServiceManager, globalSearchManager };
}
