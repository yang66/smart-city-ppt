# 搜索服务快速测试指南

## 🚀 5分钟快速测试

### 步骤1：刷新浏览器（30秒）

1. 访问 http://localhost:8080
2. 按 `Ctrl + F5` 强制刷新页面
3. 按 `F12` 打开开发者工具，切换到 Console 标签

---

### 步骤2：验证全局管理器（30秒）

在控制台粘贴以下代码并按回车：

```javascript
// 检查全局管理器是否存在
console.log('✅ 全局管理器:', window.globalSearchManager);
console.log('✅ 配置状态:', window.globalSearchManager.getStatus());
```

**预期输出**:
```
✅ 全局管理器: SearchServiceManager { ... }
✅ 配置状态: { isConfigured: false, provider: 'none', hasApiKey: false, hasEndpoint: false }
```

---

### 步骤3：配置Wikipedia搜索（30秒）

```javascript
// 配置Wikipedia（不需要API Key）
window.globalSearchManager.configure('wikipedia', '', '');
console.log('✅ Wikipedia已配置');
```

---

### 步骤4：测试搜索功能（2分钟）

```javascript
// 测试中文搜索
window.globalSearchManager.search('智慧城市', 3)
    .then(results => {
        console.log('✅ 搜索成功！');
        console.log('找到', results.length, '条结果');
        results.forEach((item, i) => {
            console.log(`${i+1}. ${item.title}`);
            console.log(`   ${item.url}`);
        });
    })
    .catch(error => {
        console.error('❌ 搜索失败:', error);
    });
```

**预期结果**:
- ✅ 成功：显示3条Wikipedia搜索结果
- ❌ 失败：显示网络错误（可能是网络问题）

---

### 步骤5：测试智能体集成（2分钟）

在控制台执行：

```javascript
// 检查智能体是否能访问全局管理器
const searchManager = SearchServiceManager.getInstance();
console.log('✅ 智能体可以访问全局管理器');
console.log('✅ 配置状态:', searchManager.getStatus());

// 测试智能搜索
searchManager.smartSearch('智慧城市', '行业趋势', '2025')
    .then(results => {
        console.log('✅ 智能搜索成功！');
        console.log('找到', results.length, '条结果');
    })
    .catch(error => {
        console.error('❌ 智能搜索失败:', error);
    });
```

---

## 📊 测试结果检查清单

### ✅ 成功标志

- [ ] 控制台显示 `SearchServiceManager` 对象
- [ ] 配置状态显示 `provider: 'wikipedia'`
- [ ] 搜索返回结果数组
- [ ] 结果包含 `title`, `url`, `snippet` 字段
- [ ] 智能搜索也能正常工作

### ❌ 常见问题

#### 问题1：`SearchServiceManager is not defined`
**原因**: 页面未刷新或JS加载失败
**解决**: 强制刷新（Ctrl+F5）

#### 问题2：搜索返回空数组
**原因**: 网络无法访问Wikipedia
**解决**: 检查网络连接，或使用VPN

#### 问题3：搜索超时
**原因**: 网络连接慢
**解决**: 增加超时时间或重试

---

## 🎯 完整测试脚本

复制以下完整脚本到控制台，一次性完成所有测试：

```javascript
(async function testSearchMigration() {
    console.log('=== 搜索服务迁移测试 ===\n');

    // 1. 检查全局管理器
    console.log('1️⃣ 检查全局管理器...');
    const manager = window.globalSearchManager;
    if (!manager) {
        console.error('❌ 全局管理器未找到！请刷新页面。');
        return;
    }
    console.log('✅ 全局管理器存在\n');

    // 2. 配置Wikipedia
    console.log('2️⃣ 配置Wikipedia搜索...');
    manager.configure('wikipedia', '', '');
    console.log('✅ 配置完成\n');

    // 3. 检查配置状态
    console.log('3️⃣ 检查配置状态...');
    const status = manager.getStatus();
    console.log('状态:', status);
    console.log('✅ 状态检查完成\n');

    // 4. 测试基本搜索
    console.log('4️⃣ 测试基本搜索...');
    try {
        const results = await manager.search('智慧城市', 3);
        console.log(`✅ 搜索成功，找到 ${results.length} 条结果`);
        if (results.length > 0) {
            console.log('第一条结果:', results[0]);
        }
    } catch (error) {
        console.error('❌ 搜索失败:', error.message);
    }
    console.log();

    // 5. 测试智能搜索
    console.log('5️⃣ 测试智能搜索...');
    try {
        const smartResults = await manager.smartSearch('智慧城市', '物联网', '2025');
        console.log(`✅ 智能搜索成功，找到 ${smartResults.length} 条结果`);
    } catch (error) {
        console.error('❌ 智能搜索失败:', error.message);
    }
    console.log();

    // 6. 测试getInstance()
    console.log('6️⃣ 测试getInstance()...');
    const instance = SearchServiceManager.getInstance();
    console.log('✅ getInstance()返回:', instance === manager ? '相同实例' : '不同实例');
    console.log();

    console.log('=== 测试完成 ===');
})();
```

---

## 🔍 查看详细日志

如果需要查看详细的搜索日志，在控制台执行：

```javascript
// 启用详细日志
localStorage.setItem('debug', 'true');

// 重新测试搜索
window.globalSearchManager.search('人工智能', 3).then(console.log);
```

---

## 📝 报告问题

如果测试失败，请记录以下信息：

1. **浏览器版本**: Chrome/Firefox/Edge + 版本号
2. **错误信息**: 控制台显示的错误
3. **配置状态**: `window.globalSearchManager.getStatus()` 的输出
4. **网络状态**: 能否访问 https://zh.wikipedia.org

---

## ✨ 测试成功后

测试成功后，你可以：

1. ✅ 在前端界面配置搜索服务
2. ✅ 运行需求分析Agent测试集成
3. ✅ 在其他智能体中使用搜索功能
4. ✅ 享受统一的搜索服务管理！

---

**测试时间**: 约5分钟
**难度**: ⭐ 简单
**需要准备**: 浏览器 + 网络连接
