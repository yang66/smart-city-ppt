# 全局搜索服务使用指南

## 📖 概述

`SearchServiceManager` 是全局单例模式的搜索服务管理器，统一管理所有智能体的网络搜索功能。

## ✅ 优势

- ✅ **全局单例** - 整个应用只有一个实例
- ✅ **配置集中** - 一次配置，全局生效
- ✅ **使用简单** - 智能体无需依赖rootInstance
- ✅ **易于测试** - 可以轻松mock

## 🚀 基本使用

### 1. 配置搜索服务（在Vue应用中）

```javascript
// 获取全局管理器实例
const searchManager = window.globalSearchManager;

// 配置搜索服务
searchManager.configure('wikipedia', '', '');
// 或者
searchManager.configure('bing', 'YOUR_API_KEY', '');
```

### 2. 在智能体中使用搜索

#### ❌ 旧方式（不推荐）

```javascript
// 需要通过rootInstance访问
const searchService = rootInstance?.searchService;
if (searchService && searchService.isConfigured()) {
    const results = await searchService.search(query, 5);
}
```

#### ✅ 新方式（推荐）

```javascript
// 直接使用全局管理器
const searchManager = SearchServiceManager.getInstance();

if (searchManager.isConfigured()) {
    const results = await searchManager.search(query, 5);
}

// 或使用智能搜索
const smartResults = await searchManager.smartSearch('智慧城市', '行业趋势', '2025');
```

## 📝 完整示例

### 示例1：在智能体中使用

```javascript
class MyAgent extends BaseAgent {
    async execute(inputData, context) {
        // 获取全局搜索管理器
        const searchManager = SearchServiceManager.getInstance();

        // 检查是否已配置
        if (!searchManager.isConfigured()) {
            console.log('搜索服务未配置，跳过网络搜索');
            // 继续执行其他逻辑...
            return { /* ... */ };
        }

        // 执行搜索
        try {
            const results = await searchManager.search('物联网技术', 5);
            console.log(`找到 ${results.length} 条结果`);

            // 使用搜索结果...
        } catch (error) {
            console.error('搜索失败:', error);
            // 处理错误...
        }
    }
}
```

### 示例2：多主题智能搜索

```javascript
class ResearchAgent extends BaseAgent {
    async execute(inputData, context) {
        const searchManager = SearchServiceManager.getInstance();
        const { scenarioType } = inputData.projectData;

        // 并行搜索多个主题
        const topics = ['行业趋势', '技术方案', '应用案例'];
        const searchPromises = topics.map(topic =>
            searchManager.smartSearch(scenarioType, topic, '2025')
        );

        const resultsArrays = await Promise.all(searchPromises);
        const allResults = resultsArrays.flat();

        console.log(`共找到 ${allResults.length} 条结果`);
        return allResults;
    }
}
```

### 示例3：在Vue应用中配置和测试

```javascript
const { createApp } = Vue;

createApp({
    data() {
        return {
            searchProvider: 'wikipedia',
            searchApiKey: '',
            searchEndpoint: ''
        };
    },

    mounted() {
        // 初始化搜索服务
        this.initializeSearchService();
    },

    methods: {
        initializeSearchService() {
            const searchManager = window.globalSearchManager;

            // 配置搜索服务
            if (this.searchProvider !== 'none') {
                searchManager.configure(
                    this.searchProvider,
                    this.searchApiKey,
                    this.searchEndpoint
                );
            }

            // 检查状态
            const status = searchManager.getStatus();
            console.log('搜索服务状态:', status);
        },

        async testSearchService() {
            const searchManager = window.globalSearchManager;
            const result = await searchManager.testSearch('智慧城市');

            if (result.success) {
                console.log('✅', result.message);
                console.log('结果:', result.results);
            } else {
                console.error('❌', result.message);
            }
        }
    }
}).mount('#app');
```

## 🔧 API 参考

### SearchServiceManager.getInstance()

获取全局单例实例。

```javascript
const searchManager = SearchServiceManager.getInstance();
```

### configure(provider, apiKey, endpoint = '')

配置搜索服务。

- `provider`: 搜索提供商（'wikipedia', 'bing', 'google', 'baidu', 'custom'）
- `apiKey`: API密钥（Wikipedia不需要）
- `endpoint`: 自定义端点（可选）

```javascript
searchManager.configure('wikipedia', '', '');
```

### async search(query, count = 5)

执行搜索。

- `query`: 搜索关键词
- `count`: 返回结果数量
- 返回: `Array<SearchResult>`

```javascript
const results = await searchManager.search('人工智能', 5);
```

### async smartSearch(scenarioType, topic, year = '2025')

智能搜索，根据场景类型和主题生成多个查询。

- `scenarioType`: 场景类型（如'智慧城市'）
- `topic`: 主题（如'行业趋势'）
- `year`: 年份
- 返回: `Array<SearchResult>`

```javascript
const results = await searchManager.smartSearch('智慧城市', '物联网', '2025');
```

### isConfigured()

检查搜索服务是否已配置。

```javascript
if (searchManager.isConfigured()) {
    // 执行搜索...
}
```

### getStatus()

获取搜索服务状态。

```javascript
const status = searchManager.getStatus();
// {
//     isConfigured: true,
//     provider: 'wikipedia',
//     hasApiKey: false,
//     hasEndpoint: false
// }
```

### getConfig()

获取当前配置。

```javascript
const config = searchManager.getConfig();
// {
//     provider: 'wikipedia',
//     apiKey: '',
//     endpoint: ''
// }
```

### clearConfig()

清除配置。

```javascript
searchManager.clearConfig();
```

### async testSearch(query = 'test')

测试搜索功能。

```javascript
const result = await searchManager.testSearch('test');
// {
//     success: true,
//     message: '搜索成功，找到 2 条结果',
//     results: [...],
//     count: 2
// }
```

## 🔄 迁移指南

### 从旧代码迁移

#### 步骤1：替换搜索服务访问

**之前：**
```javascript
const searchService = rootInstance?.searchService;
if (searchService && searchService.isConfigured()) {
    const results = await searchService.search(query, 5);
}
```

**之后：**
```javascript
const searchManager = SearchServiceManager.getInstance();
if (searchManager.isConfigured()) {
    const results = await searchManager.search(query, 5);
}
```

#### 步骤2：更新Vue应用配置

**之前：**
```javascript
initializeSearchService() {
    this.searchService = new SearchService();
    this.searchService.configure(...);
}
```

**之后：**
```javascript
initializeSearchService() {
    const searchManager = window.globalSearchManager;
    searchManager.configure(...);
}
```

## 🎯 最佳实践

1. **总是使用 `getInstance()`** - 确保获取单例
2. **总是检查 `isConfigured()`** - 在搜索前检查配置
3. **使用 `try-catch`** - 处理网络错误
4. **使用智能搜索** - `smartSearch()` 会生成多个相关查询
5. **Wikipedia优先** - 不需要API Key，适合开发测试

## 📌 注意事项

1. **Wikipedia不需要API Key** - 最简单的配置方式
2. **配置保存在localStorage** - 页面刷新后仍然有效
3. **搜索是异步的** - 记得使用 `await`
4. **网络可能失败** - 做好错误处理
5. **智能体可以独立工作** - 即使没有搜索功能也能执行

## 🔍 调试

### 在浏览器控制台测试

```javascript
// 检查管理器是否存在
console.log(window.globalSearchManager);

// 检查配置
console.log(window.globalSearchManager.getConfig());

// 检查状态
console.log(window.globalSearchManager.getStatus());

// 测试搜索
window.globalSearchManager.search('智慧城市', 3).then(console.log);
```

## 📚 相关文件

- `js/services/SearchService.js` - 底层搜索服务实现
- `js/services/SearchServiceManager.js` - 全局管理器（单例）
- `js/agents/RequirementAnalysisAgent.js` - 使用示例
