# PPT组件使用示例

本文档展示如何在Vue应用中使用PPT生成相关的组件。

## 组件列表

1. **PPTCaseUploader** - 案例上传组件
2. **PPTCaseSelector** - 案例选择组件
3. **PPTPreviewModal** - PPT预览弹窗
4. **PPTGenerateButton** - PPT生成按钮

---

## 1. 在index.html中引入组件

在`index.html`的`<head>`标签中，app.js之前添加：

```html
<!-- PPT组件 -->
<script src="components/PPTCaseUploader.vue"></script>
<script src="components/PPTCaseSelector.vue"></script>
<script src="components/PPTPreviewModal.vue"></script>
<script src="components/PPTGenerateButton.vue"></script>
```

---

## 2. 在Vue应用中注册组件

```javascript
const { createApp } = Vue;

createApp({
    data() {
        return {
            // PPT管理器
            pptManager: null,

            // PPT相关状态
            showCaseSelector: false,
            showPreviewModal: false,
            pptPreviews: [],
            pptContent: null,
            selectedTemplate: null,

            // 生成状态
            pptGenerating: false,
            pptGenerated: false,
            pptDownloadUrl: null
        };
    },

    async mounted() {
        // 初始化PPT管理器
        if (typeof PPTGenerationManager !== 'undefined') {
            this.pptManager = new PPTGenerationManager();
            await this.pptManager.init();
        }
    },

    methods: {
        // 打开案例选择器
        openCaseSelector() {
            this.showCaseSelector = true;
        },

        // 案例选择完成
        handleCaseSelected(selection) {
            console.log('已选择:', selection);

            if (selection.type === 'template') {
                this.selectedTemplate = selection.template;
            } else {
                this.selectedTemplate = selection.case;
            }

            this.showCaseSelector = false;
        },

        // 生成PPT
        async handleGeneratePPT(options) {
            if (!this.pptManager) {
                alert('PPT管理器未初始化');
                return;
            }

            this.pptGenerating = true;

            try {
                // 准备PPT内容
                const content = this.preparePPTContent();

                // 生成PPT
                const result = await this.pptManager.generatePPT({
                    mode: options.quality || 'preview',
                    template: options.template || this.selectedTemplate?.id,
                    content: content,
                    projectData: this.projectData,
                    progressCallback: (progress) => {
                        console.log(`生成进度: ${progress.progress}% - ${progress.message}`);
                    }
                });

                if (result.success) {
                    if (result.mode === 'preview') {
                        // 预览模式：生成预览图
                        this.pptPreviews = await this.pptManager.generatePreviews(content, this.selectedTemplate);
                        this.showPreviewModal = true;
                    } else {
                        // 最终模式：直接下载
                        this.pptDownloadUrl = result.downloadUrl;
                        this.pptGenerated = true;

                        // 自动下载
                        window.location.href = result.downloadUrl;
                    }
                }
            } catch (error) {
                alert('PPT生成失败: ' + error.message);
            } finally {
                this.pptGenerating = false;
            }
        },

        // 准备PPT内容
        preparePPTContent() {
            // 如果已经有内容，直接返回
            if (this.pptContent) {
                return this.pptContent;
            }

            // 否则从项目数据生成
            return {
                title: this.projectData.name || '智慧城市解决方案',
                slides: [
                    {
                        type: 'title',
                        title: this.projectData.name || '项目概述',
                        subtitle: this.projectData.scenarioType || '构建智慧城市新生态',
                        footer: '智慧城市系统'
                    },
                    {
                        type: 'content',
                        title: '解决方案概述',
                        content: [
                            {
                                type: 'bullet',
                                points: [
                                    '智能化数据分析',
                                    '可视化展示',
                                    '自动化报告生成'
                                ]
                            }
                        ]
                    }
                ]
            };
        },

        // 下载PPT
        downloadPPT() {
            if (this.pptDownloadUrl) {
                window.location.href = this.pptDownloadUrl;
            }
        },

        // 预览最终版
        async previewFinalVersion() {
            if (!this.pptManager || !this.pptContent) return;

            try {
                const result = await this.pptManager.generatePPT({
                    mode: 'final',
                    template: this.selectedTemplate?.id,
                    content: this.pptContent,
                    projectData: this.projectData
                });

                if (result.success) {
                    window.location.href = result.downloadUrl;
                }
            } catch (error) {
                alert('生成失败: ' + error.message);
            }
        }
    }
}).mount('#app');
```

---

## 3. 在HTML模板中使用组件

### 3.1 案例上传按钮

```html
<button @click="showCaseUploader = true" class="btn-upload">
    <i class="fas fa-upload"></i>
    上传PPT案例
</button>

<ppt-case-uploader
    v-if="showCaseUploader"
    :ppt-manager="pptManager"
    @uploaded="handleCaseUploaded"
    @close="showCaseUploader = false"
></ppt-case-uploader>
```

### 3.2 案例选择按钮

```html
<button @click="openCaseSelector" class="btn-select">
    <i class="fas fa-palette"></i>
    选择模板
</button>

<ppt-case-selector
    v-if="showCaseSelector"
    :ppt-manager="pptManager"
    :scenario-type="projectData.scenarioType"
    @selected="handleCaseSelected"
    @close="showCaseSelector = false"
></ppt-case-selector>
```

### 3.3 PPT生成按钮

```html
<ppt-generate-button
    :ppt-manager="pptManager"
    :ppt-content="pptContent"
    :project-data="projectData"
    :loading="pptGenerating"
    button-text="生成PPT文档"
    @generate="handleGeneratePPT"
></ppt-generate-button>
```

### 3.4 PPT预览弹窗

```html
<ppt-preview-modal
    :show="showPreviewModal"
    :slides="pptPreviews"
    :content="pptContent"
    :style-config="selectedTemplate"
    :ppt-manager="pptManager"
    @close="showPreviewModal = false"
    @final-generated="handleFinalGenerated"
></ppt-preview-modal>
```

### 3.5 完整示例：第7阶段（PPT生成阶段）

```html
<!-- 第7阶段：PPT生成 -->
<div v-if="currentStage === 6" class="ppt-generation-stage">
    <div class="stage-header">
        <h2>第7阶段：PPT生成</h2>
        <div class="stage-actions">
            <button @click="openCaseSelector" class="btn-template">
                <i class="fas fa-palette"></i>
                {{ selectedTemplate ? selectedTemplate.name : '选择模板' }}
            </button>
        </div>
    </div>

    <!-- PPT内容展示 -->
    <div v-if="pptContent" class="ppt-content">
        <h3>PPT大纲</h3>
        <div class="markdown-content" v-html="renderMarkdown(pptContent)"></div>
    </div>

    <!-- 操作按钮 -->
    <div class="stage-actions">
        <ppt-generate-button
            :ppt-manager="pptManager"
            :ppt-content="pptContent"
            :project-data="projectData"
            :loading="pptGenerating"
            button-text="生成PPT文档"
            @generate="handleGeneratePPT"
        ></ppt-generate-button>

        <!-- 下载按钮（生成后显示） -->
        <button
            v-if="pptGenerated && pptDownloadUrl"
            @click="downloadPPT"
            class="btn-download"
        >
            <i class="fas fa-download"></i>
            下载PPT文件
        </button>

        <!-- 重新生成按钮 -->
        <button
            v-if="pptGenerated"
            @click="previewFinalVersion"
            class="btn-regenerate"
        >
            <i class="fas fa-redo"></i>
            重新生成
        </button>
    </div>
</div>

<!-- 弹窗组件 -->
<ppt-case-selector
    v-if="showCaseSelector"
    :ppt-manager="pptManager"
    :scenario-type="projectData.scenarioType"
    @selected="handleCaseSelected"
    @close="showCaseSelector = false"
></ppt-case-selector>

<ppt-preview-modal
    :show="showPreviewModal"
    :slides="pptPreviews"
    :content="pptContent"
    :style-config="selectedTemplate"
    :ppt-manager="pptManager"
    @close="showPreviewModal = false"
    @final-generated="handleFinalGenerated"
></ppt-preview-modal>
```

---

## 4. 组件样式

在`<style>`标签中添加：

```css
/* PPT生成按钮组件样式 */
.ppt-generate-button {
    position: relative;
    display: inline-block;
}

.btn-config {
    padding: 8px 12px;
    background: #6c757d;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    margin-right: 8px;
}

.btn-generate {
    padding: 10px 20px;
    background: #0070C0;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
}

.btn-generate:disabled {
    background: #cccccc;
    cursor: not-allowed;
}

.config-panel {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 8px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    z-index: 1000;
    min-width: 300px;
}

/* 案例选择器样式 */
.ppt-case-selector {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}

.modal-container {
    background: white;
    border-radius: 8px;
    max-width: 900px;
    width: 90%;
    max-height: 80vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

/* 预览弹窗样式 */
.ppt-preview-modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
}

.preview-content {
    display: flex;
    gap: 16px;
}

.slides-thumbnails {
    width: 150px;
    overflow-y: auto;
}

.slide-preview {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
}

/* 其他样式... */
```

---

## 5. 完整工作流程示例

```javascript
// 在Vue应用的methods中添加
methods: {
    // 完整的PPT生成流程
    async completePPTGenerationStage() {
        // 1. 选择模板（如果还没选）
        if (!this.selectedTemplate) {
            this.openCaseSelector();
            return;
        }

        // 2. 准备内容
        const content = this.preparePPTContent();

        // 3. 生成预览
        this.pptGenerating = true;

        try {
            const result = await this.pptManager.generatePPT({
                mode: 'preview',
                template: this.selectedTemplate.id,
                content: content,
                projectData: this.projectData
            });

            if (result.success) {
                // 4. 显示预览
                this.pptPreviews = await this.pptManager.generatePreviews(
                    content,
                    this.selectedTemplate
                );
                this.showPreviewModal = true;

                // 5. 标记阶段完成
                this.markStageComplete();
            }
        } catch (error) {
            alert('生成失败: ' + error.message);
        } finally {
            this.pptGenerating = false;
        }
    },

    // 标记阶段完成
    markStageComplete() {
        this.stages[6].status = 'completed';
        this.currentStage = 7;
        this.syncProjectDataToStorage();
    }
}
```

---

## 6. 事件处理

### 案例上传完成

```javascript
methods: {
    handleCaseUploaded(newCase) {
        console.log('新案例已上传:', newCase);
        // 刷新案例列表
        this.loadCases();
    }
}
```

### 最终版生成完成

```javascript
methods: {
    handleFinalGenerated(result) {
        console.log('最终版已生成:', result);
        this.pptDownloadUrl = result.downloadUrl;
        this.pptGenerated = true;
        this.showPreviewModal = false;
    }
}
```

---

## 7. 常见问题

### Q1: 组件未定义？

**A:** 确保在index.html中正确引入了组件脚本，并且在app.js之前。

### Q2: PPT管理器未初始化？

**A:** 确保在Vue的mounted钩子中初始化了PPTGenerationManager。

### Q3: 样式显示不正常？

**A:** 确保在index.html中添加了组件的样式CSS。

---

**文档版本**: 1.0.0
**最后更新**: 2026-02-03
