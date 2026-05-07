# 前端项目结构说明

```
frontend/
├── index.html                    # 主入口文件
├── README.md                      # 使用说明文档
├── PROJECT_STRUCTURE.md           # 本文件 - 项目结构说明
├── config.example.json            # 配置文件示例
├── start.bat                      # Windows快速启动脚本
├── start.sh                       # Linux/Mac快速启动脚本
│
└── js/
    └── app.js                     # 主应用逻辑和所有Vue组件
```

## 文件说明

### index.html
- **作用**：应用的主入口文件
- **包含**：
  - HTML结构
  - Tailwind CSS（CDN引入）
  - Vue 3（CDN引入）
  - Font Awesome图标库
  - 自定义CSS样式
  - Vue应用挂载点

### js/app.js
- **作用**：包含所有JavaScript逻辑
- **内容**：
  - Claude API调用封装
  - 8个阶段的Vue组件
  - Vue应用主实例
  - 状态管理逻辑
  - 数据持久化

### README.md
- **作用**：完整的使用说明文档
- **包含**：
  - 快速开始指南
  - 部署方式
  - 使用说明
  - 常见问题
  - 技术栈

### config.example.json
- **作用**：配置文件示例
- **用途**：参考模板，实际配置存储在浏览器localStorage

### start.bat / start.sh
- **作用**：快速启动本地HTTP服务器
- **使用**：双击运行即可

## 轻量级设计说明

### 零构建工具
- ❌ 不需要Node.js环境（可选）
- ❌ 不需要npm/yarn
- ❌ 不需要webpack/vite
- ✅ 直接用浏览器打开即可

### CDN依赖
- Vue 3：https://unpkg.com/vue@3/dist/vue.global.js
- Tailwind CSS：https://cdn.tailwindcss.com
- Font Awesome：https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0

### 浏览器兼容性
- ✅ Chrome 80+
- ✅ Edge 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ❌ IE（不支持）

## 扩展建议

### 未来可以考虑的优化

1. **打包优化**
   - 使用Vite打包，减小文件体积
   - 移除CDN依赖，提升加载速度

2. **功能增强**
   - 添加历史项目列表
   - 支持方案版本对比
   - 添加实时保存功能
   - 支持导出PDF

3. **后端服务**
   - 添加用户认证
   - 项目云端存储
   - 协作编辑功能
   - API调用统计

4. **UI优化**
   - 添加暗黑模式
   - 响应式设计优化
   - 添加动画效果
   - 多语言支持

## 开发建议

### 调试方法
1. 打开浏览器开发者工具（F12）
2. 查看Console标签页的错误信息
3. 查看Network标签页的API请求
4. 使用Vue DevTools扩展（可选）

### 代码风格
- 组件名使用PascalCase
- 方法名使用camelCase
- CSS类名使用kebab-case
- 遵循Vue 3 Composition API风格

### 测试建议
- 在多个浏览器中测试
- 测试文件上传功能
- 测试API调用是否正常
- 测试页面刷新后数据是否保留
