# PPT生成功能集成说明

## 快速集成步骤

### 第一步：安装Python依赖

```bash
pip install python-pptx
```

### 第二步：更新server.js

在`backend/server.js`中添加：

```javascript
// 引入PPT生成路由
const pptGenerationRoutes = require('./routes/ppt-generation');

// 使用路由（在其他app.use()之后）
app.use('/api/ppt-generation', pptGenerationRoutes);
```

### 第三步：更新index.html

在`</head>`之前添加以下脚本：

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

### 第四步：在app.js中启用PPT文件生成

在第7阶段（PPT生成阶段）添加一个复选框，让用户选择是否生成PPT文件：

```javascript
// 在data()中添加
data() {
    return {
        // ... 其他数据
        generatePPTFile: localStorage.getItem('generate_ppt_file') === 'true'
    };
},

// 在方法中添加
methods: {
    // 切换PPT文件生成
    togglePPTFileGeneration() {
        this.generatePPTFile = !this.generatePPTFile;
        localStorage.setItem('generate_ppt_file', this.generatePPTFile.toString());
    }
}
```

### 第五步：处理生成的PPT文件

当PPT生成完成后，检查是否有PPT文件可以下载：

```javascript
// 在handleStageComplete方法中
async handleStageComplete(data) {
    // ... 现有代码

    // 检查是否有PPT文件
    if (data.pptFile || data.pptDownloadUrl) {
        // 显示下载按钮或自动下载
        this.showPPTDownloadButton = true;
        this.pptDownloadUrl = data.pptDownloadUrl;
        this.pptFilename = data.pptFilename || 'presentation.pptx';
    }
}
```

---

## 使用示例

### 示例1：在PPT生成阶段添加下载按钮

在HTML模板中添加：

```html
<!-- 在第7阶段（PPT生成）显示下载按钮 -->
<div v-if="currentStage === 6 && pptDownloadUrl" class="ppt-download-section">
    <div class="success-message">
        <i class="fas fa-check-circle"></i>
        <span>PPT文件生成成功！</span>
    </div>
    <button @click="downloadPPT" class="btn-download">
        <i class="fas fa-download"></i>
        下载PPT文件
    </button>
</div>
```

在methods中添加：

```javascript
methods: {
    downloadPPT() {
        if (this.pptDownloadUrl) {
            // 创建临时链接下载
            const link = document.createElement('a');
            link.href = this.pptDownloadUrl;
            link.download = this.pptFilename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }
}
```

### 示例2：手动生成PPT文件

如果用户想要重新生成PPT，可以调用：

```javascript
async regeneratePPT() {
    try {
        const agent = this.agents['PPT生成Agent'];

        const result = await agent.generatePPTFile(
            this.projectData.pptContent,
            this.projectData,
            (progress) => {
                console.log(`PPT生成进度: ${progress.progress}% - ${progress.message}`);
            }
        );

        if (result.success) {
            this.pptDownloadUrl = result.downloadUrl;
            this.pptFilename = result.filename;
            alert('PPT文件生成成功！');
        }
    } catch (error) {
        alert('PPT生成失败: ' + error.message);
    }
}
```

---

## localStorage配置项

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `generate_ppt_file` | 是否在生成PPT内容时同时生成PPT文件 | `'false'` |
| `ppt_template` | 使用的PPT模板ID | `'template-tech-blue'` |

---

## API端点说明

### 检查环境
```
GET /api/ppt-generation/check-env
```

返回Python环境状态。

### 上传案例
```
POST /api/ppt-generation/upload-case
Content-Type: multipart/form-data

Fields:
- file: PPT文件
- metadata: JSON字符串（包含name, description, tags, scenarioType等）
```

### 获取案例列表
```
GET /api/ppt-generation/cases
```

### 生成最终版PPT
```
POST /api/ppt-generation/generate-final
Content-Type: application/json

Body:
{
  "content": { "title": "...", "slides": [...] },
  "styleConfig": { "colors": {...}, "fonts": {...} }
}
```

---

## 故障排除

### 问题1：Python环境未找到

**错误信息**：`启动Python失败: python: command not found`

**解决方案**：
1. 确保已安装Python 3.x
2. 将Python添加到系统PATH
3. Windows用户：确保安装时勾选"Add Python to PATH"

### 问题2：python-pptx未安装

**错误信息**：`ModuleNotFoundError: No module named 'pptx'`

**解决方案**：
```bash
pip install python-pptx
```

### 问题3：CORS错误

**错误信息**：`CORS policy: No 'Access-Control-Allow-Origin' header`

**解决方案**：
在`backend/server.js`中确保CORS配置正确：

```javascript
const cors = require('cors');
app.use(cors());
```

---

## 测试步骤

1. 启动后端服务
2. 打开前端应用
3. 完成1-6阶段
4. 在第7阶段（PPT生成）前，设置`generate_ppt_file = 'true'`
5. 运行PPT生成Agent
6. 检查是否有下载按钮出现
7. 点击下载，验证PPT文件

---

## 高级功能

### 自定义模板

创建自定义模板：

1. 在`frontend/templates/ppt-standard/`下创建新文件夹
2. 添加`config.json`文件
3. 在`cases.json`中注册新模板

### 使用案例样式

1. 上传现有PPT作为案例
2. 系统自动提取样式
3. 生成新PPT时选择该案例
4. 应用案例的样式到新内容

---

**版本**: 1.0.0
**最后更新**: 2026-02-03
