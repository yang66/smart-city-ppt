# 搜索 API QPS 配置说明

## 当前配置

由于百度 API 的 QPS 限制，系统已优化为保守配置：

| 参数 | 值 | 说明 |
|------|-----|------|
| 最大并发数 | 2 | 同时最多2个请求 |
| 请求间隔 | 500ms | 每个请求之间至少间隔0.5秒 |
| 实际 QPS | ~2-3 | 平均每秒2-3个请求 |

## 百度 API 错误码说明

| 错误码 | 错误信息 | 原因 | 解决方案 |
|--------|----------|------|----------|
| 17 | Open api daily request limit reached | 每日请求限额已用完 | 等待次日重置，或升级套餐 |
| 18 | Open api qps request limit reached | QPS限制超出 | 降低并发数或增加请求间隔 |

## 如何调整参数

如果您确认您的百度 API 套餐支持更高的 QPS，可以修改以下文件：

### 文件：`js/services/SearchService.js`

#### 第 451 行（调用处）：
```javascript
// 当前配置（保守）
const results = await this._concurrentSearch(queries, 2, 500);

// 如果您的 QPS = 3，可以改为：
const results = await this._concurrentSearch(queries, 3, 350);

// 如果您的 QPS = 5，可以改为：
const results = await this._concurrentSearch(queries, 3, 200);
```

#### 第 474 行（函数定义）：
```javascript
async _concurrentSearch(queries, maxConcurrent = 2, minInterval = 500) {
    // ...
}
```

**参数说明：**
- `maxConcurrent`: 最大并发数（建议 2-3）
- `minInterval`: 请求间隔（毫秒，建议 300-500）

**QPS 计算公式：**
```
理论 QPS = 1000 / minInterval
实际 QPS = min(maxConcurrent, 1000 / minInterval)
```

**示例：**
- `maxConcurrent=2, minInterval=500` → QPS ≈ 2-3（当前配置）
- `maxConcurrent=3, minInterval=350` → QPS ≈ 3
- `maxConcurrent=3, minInterval=200` → QPS ≈ 5

## 推荐配置

### 百度 API 免费版
- **QPS**: 2-3
- **每日限额**: 有限制
- **推荐配置**: `maxConcurrent=2, minInterval=500`
- **当前状态**: ✅ 已应用

### 百度 API 付费版
- **QPS**: 根据套餐
- **每日限额**: 更高
- **推荐配置**: 根据实际 QPS 调整

### 百度 API 企业版
- **QPS**: 10+
- **每日限额**: 无限制或很高
- **推荐配置**: `maxConcurrent=5, minInterval=200`

## 其他建议

1. **使用 Wikipedia（免费，无限制）**
   - 搜索提供商选择 "Wikipedia"
   - 完全免费，无 QPS 限制
   - 适合概念性搜索

2. **使用其他搜索服务**
   - Bing Search API（微软）
   - Google Custom Search API
   - 自定义搜索 API

3. **减少搜索查询数量**
   - 修改 `buildSearchQueries` 方法，减少生成的查询数量

## 测试

修改配置后，访问测试页面验证：
```
http://localhost:8080/test-concurrent-search.html
```

观察日志输出，确保没有 QPS 超限错误。

## 故障排除

### 仍然出现 QPS 错误？

1. **进一步降低并发数**：`maxConcurrent=1`（串行）
2. **增加请求间隔**：`minInterval=1000`（每秒1个请求）
3. **检查百度 API 套餐**：确认实际 QPS 限制
4. **联系百度客服**：确认您的 API 配额

### 每日限额用完？

- 等待次日重置（通常是 00:00 UTC+8）
- 或升级百度 API 套餐
- 或临时使用 Wikipedia（无限制）

## 监控

查看代理服务器日志：
```bash
# 代理服务器日志会显示每个请求
cd D:\SmartCityProject\proxy-server
# 查看控制台输出
```

日志示例：
```
[2026-01-30T01:49:34.860Z] GET /api/search
🔍 搜索: "智慧园区 2025" (count: 3) [队列位置: 0]
📥 响应状态: 200 OK
```

如果看到错误码 18，说明仍然超出 QPS 限制，需要进一步降低并发。
