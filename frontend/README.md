# 智慧城市方案设计智能体系统 - 前端使用指南

## 📋 项目简介

这是一个轻量级的Web前端应用，用于与智慧城市方案设计智能体系统进行交互。通过简洁的界面，用户可以完成从项目初始化到最终方案输出的完整8阶段流程。

## ✨ 核心特性

- ✅ **轻量级开发**：纯HTML + Vue 3 (CDN) + Tailwind CSS，零构建工具
- ✅ **完整8阶段流程**：项目初始化 → 资料收集 → 需求分析 → 方案设计 → 大纲生成 → 细节撰写 → PPT生成 → 最终输出
- ✅ **实时API调用**：直接调用Claude API，无需后端服务器
- ✅ **状态持久化**：自动保存项目进度，刷新页面不丢失
- ✅ **文件上传**：支持拖拽上传多种文件格式
- ✅ **Markdown渲染**：智能格式化展示生成内容
- ✅ **文档导出**：一键下载Markdown格式方案文档

## 🚀 快速开始

### 方法一：直接打开（推荐用于本地测试）

1. **下载项目文件**
   ```bash
   cd D:\SmartCityProject\frontend
   ```

2. **直接用浏览器打开**
   - 双击 `index.html` 文件
   - 或右键 → 打开方式 → 选择浏览器（Chrome/Edge/Firefox）

3. **配置API Key**
   - 首次打开会自动弹出配置窗口
   - 输入您的Claude API Key（格式：`sk-ant-xxx`）
   - 点击"保存"

4. **开始使用**
   - 填写项目名称和场景类型（必填）
   - 按照界面引导完成各阶段操作

### 方法二：本地HTTP服务器（推荐用于生产）

#### 使用Python启动

```bash
# Python 3
cd D:\SmartCityProject\frontend
python -m http.server 8000
```

#### 使用Node.js启动

```bash
# 安装http-server（首次使用）
npm install -g http-server

# 启动服务
cd D:\SmartCityProject\frontend
http-server -p 8000
```

#### 使用PHP启动

```bash
cd D:\SmartCityProject\frontend
php -S localhost:8000
```

然后在浏览器访问：`http://localhost:8000`

### 方法三：部署到云服务器

#### 部署到Vercel（推荐）

1. **安装Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **部署**
   ```bash
   cd D:\SmartCityProject\frontend
   vercel
   ```

3. **访问**
   - Vercel会自动分配一个域名
   - 例如：`https://smart-city-frontend.vercel.app`

#### 部署到GitHub Pages

1. **创建GitHub仓库并推送代码**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/your-username/smart-city-frontend.git
   git push -u origin main
   ```

2. **启用GitHub Pages**
   - 进入仓库Settings
   - 找到Pages选项
   - Source选择：Deploy from a branch
   - Branch选择：main / root
   - 点击Save

3. **访问**
   - `https://your-username.github.io/smart-city-frontend`

#### 部署到Netlify

1. **访问Netlify**
   - 登录 https://www.netlify.com
   - 点击"Add new site" → "Deploy manually"

2. **拖拽部署**
   - 将 `frontend` 文件夹拖入上传区域
   - 等待部署完成

3. **访问**
   - Netlify会自动分配域名

## 📖 使用说明

### 阶段1：项目初始化

**必填项：**
- 项目名称
- 场景类型（8种可选）

**可选项：**
- 预算范围
- 交付时间
- 核心干系人
- 方案解决对策

**场景类型说明：**
1. **智慧城市一网统管**：城市级治理，10万+设备，CIM L4可视化
2. **智慧园区**：园区级，1k-5k设备，BIM L3可视化
3. **商业综合体**：商业级，3k-8k设备，BIM L3+客流热力
4. **智慧后勤**：机构级，500-2k设备，数据大屏
5. **智慧物业**：物业级，500-3k设备，轻量BIM+APP
6. **智慧社区**：社区级，100-2k设备，轻量BIM L2
7. **智慧农业**：农场级，1k-10k设备，GIS+视频，设备分散
8. **智慧医疗**：医院级，5k-20k设备，BIM+病房视图

### 阶段2：资料收集（可选）

**支持上传的文件类型：**
- PDF文档
- Word文档
- Excel表格
- CAD图纸
- 音频录音

**操作方式：**
- 拖拽文件到上传区域
- 或点击"选择文件"按钮

**可以跳过：**
- 如果没有资料文件，点击"跳过"按钮

### 阶段3：需求分析

智能体将：
- 综合分析项目信息
- 执行全网搜索（行业趋势、同类案例）
- 生成核心信息总结报告
- 生成项目理解描述

**预计耗时：** 30-60秒

### 阶段4：方案设计

智能体将设计：
- 5层系统架构（感知层、网络层、平台层、应用层、展示层）
- 万物互联引擎集成方案
- 3-5个核心应用系统
- 技术选型建议

**预计耗时：** 60-90秒

### 阶段5：大纲生成

智能体将生成：
- 6-8章节的标准大纲
- 每章3-5个小节
- 方案亮点摘要

**预计耗时：** 30-60秒

### 阶段6：细节撰写

智能体将逐章撰写：
- 采用总-分结构 + 观点前置
- 每章3-5个分支论点
- 标注信息来源（专属/通用）
- 标注核心技术融合点

**注意：** 每章撰写完成后需要确认

**预计耗时：** 3-5分钟（取决于章节数量）

### 阶段7：PPT生成

智能体将生成：
- 10-15页PPT结构
- 每页标题和要点
- 图表建议
- 布局推荐

**预计耗时：** 30-60秒

### 阶段8：最终输出

生成3个文档：
1. **完整方案细节文档**（.md格式）
2. **方案核心信息总览表**（.md格式）
3. **实施关键节点提示表**（.md格式）

**下载方式：**
- 点击每份文档的"下载"按钮

## 🔧 配置说明

### API配置

**Claude API Key获取：**
1. 访问 https://console.anthropic.com
2. 注册/登录账号
3. 进入API Keys页面
4. 点击"Create Key"
5. 复制生成的Key（格式：`sk-ant-xxx`）

**配置方式：**
- 点击右上角设置图标 ⚙️
- 输入API Key
- 输入Base URL（可选，默认：`https://api.anthropic.com`）
- 点击"保存"

**API Key存储：**
- 存储在浏览器localStorage
- 不会上传到服务器
- 仅用于调用Claude API

### 自定义Base URL（可选）

如果您使用代理或第三方API服务，可以自定义Base URL：

**示例：**
- 国内代理：`https://your-proxy.com`
- 其他服务：`https://your-service.com`

## 💾 数据存储

### 本地存储

**sessionStorage（会话级）：**
- 项目当前阶段
- 项目所有数据
- 阶段完成状态

**特点：**
- 刷新页面不丢失
- 关闭浏览器标签页后清除

**localStorage（持久级）：**
- Claude API Key
- API Base URL

**特点：**
- 永久保存
- 除非手动清除浏览器缓存

### 下载内容

所有生成的文档以Markdown格式下载：
- `完整方案细节文档.md`
- `方案核心信息总览表.md`
- `实施关键节点提示表.md`

## 🎨 界面说明

### 进度指示器

顶部显示8个阶段的进度：
- 🔵 蓝色：当前阶段
- 🟢 绿色：已完成阶段
- ⚪ 灰色：待完成阶段

**导航：**
- 点击已完成的阶段可以返回查看
- 不能跳到未完成的阶段

### 阶段内容区

每个阶段包含：
- 标题和说明
- 输入表单或展示内容
- 操作按钮（上一步/下一步）

### 加载状态

执行API调用时显示：
- 旋转加载动画
- 加载提示文字

### API配置弹窗

首次使用或点击设置图标时显示：
- API Key输入框（密码类型）
- Base URL输入框（可选）
- 保存/取消按钮

## 🐛 常见问题

### Q1: 页面无法打开或显示空白

**A:** 检查浏览器是否支持ES6+
- 推荐使用Chrome 80+、Edge 80+、Firefox 75+、Safari 13+
- 不支持IE浏览器

### Q2: API调用失败

**A:** 检查以下几点：
1. API Key是否正确（格式：`sk-ant-xxx`）
2. 网络连接是否正常
3. 是否有足够的API额度
4. Base URL是否正确

### Q3: 文件上传失败

**A:** 检查以下几点：
1. 文件大小是否超过限制（建议<10MB）
2. 文件格式是否支持
3. 浏览器是否支持File API

### Q4: 下载的文件无法打开

**A:** Markdown文件需要用支持的工具打开：
- VS Code
- Typora
- 记事本（纯文本）
- 在线Markdown编辑器

### Q5: 页面刷新后数据丢失

**A:** 检查以下几点：
1. 是否在同一个浏览器标签页中刷新
2. 浏览器是否禁用了sessionStorage
3. 是否使用了隐私/无痕模式

### Q6: 阶段无法继续

**A:** 确保每一步都正确完成：
1. 必填项是否都已填写
2. 上一个阶段是否已标记为完成（绿色）
3. 是否有错误提示

## 📊 技术栈

- **HTML5**：页面结构
- **Vue 3 (CDN)**：前端框架
- **Tailwind CSS (CDN)**：样式框架
- **Font Awesome**：图标库
- **Claude API**：AI能力

## 🔐 安全说明

### API Key安全

- ✅ API Key仅存储在本地浏览器
- ✅ 不会上传到任何服务器
- ✅ 仅用于直接调用Claude API
- ⚠️ 请勿在公共电脑上保存API Key
- ⚠️ 定期更换API Key

### 数据隐私

- ✅ 项目数据仅存储在本地浏览器
- ✅ 不会上传到任何服务器
- ⚠️ 调用Claude API时会发送项目信息给Anthropic
- ⚠️ 请勿在上传文件中包含敏感信息

## 📝 更新日志

### v1.0.0 (2025-01-27)

初始版本发布：
- ✅ 完整的8阶段流程
- ✅ Claude API集成
- ✅ 文件上传功能
- ✅ 状态持久化
- ✅ Markdown渲染
- ✅ 文档下载

## 📞 技术支持

如有问题，请：
1. 查看本文档的"常见问题"部分
2. 检查浏览器控制台错误信息
3. 确认API配置是否正确

## 📄 许可证

本项目仅供学习和内部使用。

---

**祝您使用愉快！** 🎉
