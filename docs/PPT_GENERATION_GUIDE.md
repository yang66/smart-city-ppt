# PPT直接生成功能 - 使用指南

## 功能概述

已成功为SmartCityProject添加了PPT直接生成功能！现在系统可以：

✅ **直接生成.pptx文档**（不仅仅是文本内容）
✅ **基于现有案例PPT**进行参考和复用
✅ **混合生成模式**（前端快速预览 + 后端高质量输出）
✅ **支持高级功能**（图表、样式、版式等）

---

## 已完成的模块

### 1. 前端模块

#### 核心JavaScript类

| 文件 | 功能 | 位置 |
|------|------|------|
| **PPTUtils.js** | PPT工具函数集合 | `frontend/js/ppt/utils/` |
| **StyleMapper.js** | 样式映射和转换 | `frontend/js/ppt/utils/` |
| **CaseAnalyzer.js** | 案例分析器（解析PPT） | `frontend/js/ppt/analyzers/` |
| **TemplateLibrary.js** | 模板库管理器 | `frontend/js/ppt/templates/` |
| **CaseLibrary.js** | 案例库管理器 | `frontend/js/ppt/templates/` |
| **FrontendPPTEngine.js** | 前端PPT生成引擎 | `frontend/js/ppt/engines/` |
| **PPTGenerationManager.js** | 统一生成管理器 | `frontend/js/ppt/` |

#### 配置文件

| 文件 | 用途 |
|------|------|
| **template-tech-blue/config.json** | 科技蓝模板配置 |
| **template-green/config.json** | 绿色环保模板配置 |
| **ppt-cases/cases.json** | 案例库索引文件 |

### 2. 后端模块

| 文件 | 功能 | 语言 |
|------|------|------|
| **PythonPPTEngine.py** | Python PPT生成引擎 | Python |
| **PPTGenerationService.js** | Node.js服务层 | JavaScript |
| **ppt-generation.js** | Express路由 | JavaScript |

### 3. 依赖库

#### 前端CDN（已添加到index.html）

```html
<!-- PptxGenJS - 用于生成PPT -->
<script src="https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"></script>

<!-- JSZip - 用于解析PPT -->
<script src="https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"></script>

<!-- FileSaver.js - 用于下载文件 -->
<script src="https://cdn.jsdelivr.net/npm/file-saver@2.0.5/dist/FileSaver.min.js"></script>
```

#### 后端依赖

```bash
# 需要安装的Python包
pip install python-pptx

# 需要安装的Node.js包
npm install multer
```

---

## 快速开始

### 步骤1：安装后端依赖

```bash
# 进入后端目录
cd backend

# 安装python-pptx（如果还没安装）
pip install python-pptx

# 安装multer（如果还没安装）
npm install multer
```

### 步骤2：将路由集成到server.js

在`backend/server.js`中添加以下代码：

```javascript
// 引入PPT生成路由
const pptGenerationRoutes = require('./routes/ppt-generation');

// 使用路由
app.use('/api/ppt-generation', pptGenerationRoutes);
```

### 步骤3：在前端加载PPT模块

在`index.html`中，在`app.js`之前添加以下脚本：

```html
<!-- PPT工具类 -->
<script src="js/ppt/utils/PPTUtils.js"></script>
<script src="js/ppt/utils/StyleMapper.js"></script>

<!-- PPT分析器 -->
<script src="js/ppt/analyzers/CaseAnalyzer.js"></script>

<!-- PPT模板库 -->
<script src="js/ppt/templates/TemplateLibrary.js"></script>
<script src="js/ppt/templates/CaseLibrary.js"></script>

<!-- PPT引擎 -->
<script src="js/ppt/engines/FrontendPPTEngine.js"></script>
<script src="js/ppt/PPTGenerationManager.js"></script>
```

### 步骤4：在app.js中初始化PPT生成管理器

```javascript
// 在Vue应用的data中添加
data() {
    return {
        // ... 其他数据
        pptManager: null,
        pptTemplates: [],
        pptCases: []
    };
},

// 在mounted钩子中初始化
async mounted() {
    // ... 其他初始化代码

    // 初始化PPT生成管理器
    this.pptManager = new PPTGenerationManager();
    await this.pptManager.init();

    // 加载模板和案例
    const templates = await this.pptManager.getTemplatesAndCases();
    this.pptTemplates = templates.standardTemplates;
    this.pptCases = templates.userCases;
}
```

---

## API使用示例

### 1. 生成PPT（前端预览）

```javascript
const result = await this.pptManager.generatePPT({
    mode: 'preview',           // 预览模式
    template: 'template-tech-blue',
    content: {
        title: '智慧城市解决方案',
        slides: [
            {
                type: 'title',
                title: '项目概述',
                subtitle: '构建智慧城市新生态'
            },
            {
                type: 'content',
                title: '解决方案',
                content: [
                    {
                        type: 'bullet',
                        points: ['要点1', '要点2', '要点3']
                    }
                ]
            }
        ]
    },
    projectData: this.projectData
});

// 下载预览版
if (result.success) {
    saveAs(result.blob, result.filename);
}
```

### 2. 生成PPT（后端最终版）

```javascript
const result = await this.pptManager.generatePPT({
    mode: 'final',              // 最终版模式
    template: 'template-tech-blue',
    content: pptContent,
    projectData: this.projectData
});

// 获取下载链接
if (result.success) {
    window.location.href = result.downloadUrl;
}
```

### 3. 上传案例

```javascript
const file = document.getElementById('fileInput').files[0];

const result = await this.pptManager.uploadCase(file, {
    name: '我的成功案例',
    description: '这是一个智慧交通项目的成功案例',
    tags: ['智慧交通', 'IoT', '大数据'],
    scenarioType: 'smart-transport'
});

if (result.success) {
    console.log('案例上传成功:', result.case);
}
```

### 4. 根据场景类型获取推荐模板

```javascript
const recommended = this.pptManager.getRecommendedTemplates('smart-transport');
console.log('推荐模板:', recommended);
```

---

## PPT内容结构

### 基本结构

```javascript
const pptContent = {
    title: '演示文稿标题',
    slides: [
        // 幻灯片数组
    ]
};
```

### 支持的版式类型

#### 1. 标题页（title）

```javascript
{
    type: 'title',
    title: '主标题',
    subtitle: '副标题',
    footer: '页脚文字'
}
```

#### 2. 内容页（content）

```javascript
{
    type: 'content',
    title: '页面标题',
    content: [
        {
            type: 'bullet',
            points: ['要点1', '要点2', '要点3']
        },
        {
            type: 'text',
            text: '普通文本内容'
        }
    ]
}
```

#### 3. 双栏布局（two-column）

```javascript
{
    type: 'two-column',
    title: '页面标题',
    content: [
        {
            type: 'text',
            text: '左栏内容'
        },
        {
            type: 'text',
            text: '右栏内容'
        }
    ]
}
```

#### 4. 图表页（chart）

```javascript
{
    type: 'chart',
    title: '数据分析',
    chart: {
        type: 'bar',  // 'bar', 'pie', 'line'
        data: {
            labels: ['2024', '2025', '2026'],
            datasets: [{
                label: '投资额',
                data: [1000, 1500, 2000]
            }]
        }
    }
}
```

#### 5. 章节分隔页（section-divider）

```javascript
{
    type: 'section-divider',
    sectionNumber: '01',
    title: '章节标题'
}
```

---

## 样式配置结构

```javascript
const styleConfig = {
    colors: {
        primary: '#0070C0',
        secondary: '#00B0F0',
        accent: '#FFC000',
        background: '#FFFFFF',
        text: '#363636'
    },
    fonts: {
        title: {
            name: 'Microsoft YaHei',
            size: 32,
            bold: true
        },
        body: {
            name: 'Microsoft YaHei',
            size: 18,
            bold: false
        }
    },
    layouts: [
        // 版式定义
    ]
};
```

---

## 后端API端点

| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/ppt-generation/check-env` | GET | 检查Python环境 |
| `/api/ppt-generation/upload-case` | POST | 上传案例 |
| `/api/ppt-generation/cases` | GET | 获取案例列表 |
| `/api/ppt-generation/generate-final` | POST | 生成最终版PPT |
| `/api/ppt-generation/download/:fileId` | GET | 下载PPT文件 |
| `/api/ppt-generation/save-cases-config` | POST | 保存案例配置 |
| `/api/ppt-generation/cases/:caseId` | DELETE | 删除案例 |

---

## 目录结构

```
SmartCityProject/
├── docs/
│   └── plans/
│       └── 2026-02-03-ppt-generation-design.md    # 设计文档
├── frontend/
│   ├── index.html                                 # 已更新（添加CDN）
│   ├── templates/
│   │   └── ppt-cases/                             # 案例库
│   │       ├── cases.json                         # 案例索引
│   │       ├── template-tech-blue/                # 科技蓝模板
│   │       │   └── config.json
│   │       └── template-green/                    # 绿色模板
│   │           └── config.json
│   └── js/
│       └── ppt/                                   # PPT模块
│           ├── PPTGenerationManager.js            # 主管理器
│           ├── utils/                             # 工具类
│           │   ├── PPTUtils.js
│           │   └── StyleMapper.js
│           ├── analyzers/                         # 分析器
│           │   └── CaseAnalyzer.js
│           ├── templates/                         # 模板库
│           │   ├── TemplateLibrary.js
│           │   └── CaseLibrary.js
│           └── engines/                           # 生成引擎
│               └── FrontendPPTEngine.js
└── backend/
    ├── routes/
    │   └── ppt-generation.js                      # API路由
    ├── services/
    │   └── ppt/
    │       ├── PPTGenerationService.js            # 服务层
    │       └── engines/
    │           └── PythonPPTEngine.py             # Python引擎
    └── server.js                                  # 需要更新（添加路由）
```

---

## 下一步工作

### 必要步骤

1. **安装Python依赖**
   ```bash
   pip install python-pptx
   ```

2. **集成路由到server.js**
   ```javascript
   const pptGenerationRoutes = require('./routes/ppt-generation');
   app.use('/api/ppt-generation', pptGenerationRoutes);
   ```

3. **在前端加载脚本**
   - 在index.html中添加script标签
   - 在app.js中初始化PPTGenerationManager

### 可选增强

- [ ] 开发案例管理UI界面（上传、预览、选择）
- [ ] 添加实际预览图生成（使用python-pptx）
- [ ] 实现PPT页面复制功能
- [ ] 添加更多图表类型支持
- [ ] 优化错误处理和用户提示
- [ ] 添加使用统计和分析

---

## 常见问题

### Q1: Python环境检查失败？

**A:** 确保已安装Python 3.x和python-pptx库：

```bash
python --version
pip install python-pptx
```

### Q2: PPT生成失败？

**A:** 检查以下几点：
- Python环境是否正确配置
- python-pptx是否安装成功
- 查看浏览器控制台和后端日志

### Q3: 如何自定义模板？

**A:** 编辑`frontend/templates/ppt-standard/template-xxx/config.json`文件，修改颜色、字体等配置。

### Q4: 如何添加新的标准模板？

**A:**
1. 在`frontend/templates/ppt-standard/`下创建新文件夹
2. 添加`config.json`配置文件
3. 在`cases.json`中注册新模板

---

## 技术支持

如有问题，请查看：
- 设计文档：`docs/plans/2026-02-03-ppt-generation-design.md`
- 代码注释：每个JS文件都有详细的JSDoc注释

---

**版本**: 1.0.0
**更新日期**: 2026-02-03
**作者**: Claude (SmartCityProject Development Team)
