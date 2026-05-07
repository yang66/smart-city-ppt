/**
 * PPT案例上传组件
 * 用于上传用户自己的PPT案例
 */

const PPTCaseUploader = {
    name: 'PPTCaseUploader',
    template: `
        <div class="ppt-case-uploader">
            <div class="uploader-header">
                <h3>
                    <i class="fas fa-upload"></i>
                    上传PPT案例
                </h3>
                <button @click="$emit('close')" class="btn-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="uploader-body">
                <!-- 上传区域 -->
                <div
                    v-if="!currentCase"
                    class="upload-area"
                    :class="{ 'drag-over': isDragOver }"
                    @drop.prevent="handleDrop"
                    @dragover.prevent="isDragOver = true"
                    @dragleave.prevent="isDragOver = false"
                >
                    <i class="fas fa-cloud-upload-alt upload-icon"></i>
                    <p class="upload-text">拖拽PPT文件到此处</p>
                    <p class="upload-hint">或</p>
                    <button @click="$refs.fileInput.click()" class="btn-select">
                        <i class="fas fa-folder-open"></i>
                        选择文件
                    </button>
                    <input
                        ref="fileInput"
                        type="file"
                        accept=".pptx"
                        class="file-input"
                        @change="handleFileSelect"
                    >
                    <p class="upload-note">仅支持.pptx格式</p>
                </div>

                <!-- 分析进度 -->
                <div v-if="uploading" class="upload-progress">
                    <div class="progress-header">
                        <i class="fas fa-spinner fa-spin"></i>
                        <span>正在分析案例文件...</span>
                    </div>
                    <progress :value="progress" max="100" class="progress-bar"></progress>
                    <p class="progress-text">{{ progress }}%</p>
                </div>

                <!-- 案例信息编辑 -->
                <div v-if="currentCase && !uploading" class="case-form">
                    <div class="form-group">
                        <label>案例名称 *</label>
                        <input
                            v-model="currentCase.name"
                            type="text"
                            class="form-input"
                            placeholder="例如：智慧交通成功案例"
                        >
                    </div>

                    <div class="form-group">
                        <label>案例描述</label>
                        <textarea
                            v-model="currentCase.description"
                            class="form-textarea"
                            rows="3"
                            placeholder="简要描述这个案例的特点和适用场景..."
                        ></textarea>
                    </div>

                    <div class="form-group">
                        <label>
                            场景类型
                            <button @click="showScenarioManager = !showScenarioManager" class="label-action" title="管理场景类型">
                                <i class="fas fa-cog"></i>
                            </button>
                        </label>
                        <div class="scenario-type-input">
                            <select
                                v-model="currentCase.scenarioType"
                                class="form-input"
                                @change="handleScenarioTypeChange"
                            >
                                <option value="">请选择场景类型...</option>
                                <option v-for="type in allScenarioTypes" :key="type.value" :value="type.label">
                                    {{ type.label }}
                                </option>
                                <option value="__custom__">+ 自定义类型</option>
                            </select>
                            <input
                                v-if="showCustomScenarioInput"
                                v-model="customScenarioValue"
                                class="form-input custom-scenario-input"
                                placeholder="请输入自定义场景类型..."
                                @blur="handleCustomScenarioInput"
                            >
                            <small class="input-hint">💡 选择"自定义类型"可输入新的场景类型</small>
                        </div>

                        <!-- 场景类型管理面板 -->
                        <div v-if="showScenarioManager" class="scenario-manager">
                            <div class="scenario-manager-header">
                                <h5>场景类型管理</h5>
                                <button @click="showScenarioManager = false" class="btn-close-mini">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>

                            <!-- 添加新场景类型 -->
                            <div class="add-scenario-form">
                                <div class="input-group-single">
                                    <input
                                        v-model="newScenarioTypeName"
                                        class="form-input"
                                        placeholder="输入场景类型名称"
                                        @keyup.enter="addScenarioType"
                                    >
                                    <button @click="addScenarioType" class="btn-add" :disabled="!newScenarioTypeName || !newScenarioTypeName.trim()">
                                        <i class="fas fa-plus"></i>
                                        添加
                                    </button>
                                </div>
                            </div>

                            <!-- 场景类型列表 -->
                            <div class="scenario-list">
                                <div
                                    v-for="(type, index) in allScenarioTypes"
                                    :key="type.value"
                                    class="scenario-item"
                                    :class="{ 'is-default': type.isDefault }"
                                >
                                    <div class="scenario-info">
                                        <span class="scenario-name">{{ type.label }}</span>
                                    </div>
                                    <button
                                        v-if="!type.isDefault"
                                        @click="removeScenarioType(index)"
                                        class="btn-remove"
                                        title="删除"
                                    >
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>标签</label>
                        <div class="tags-input">
                            <span
                                v-for="(tag, index) in currentCase.tags"
                                :key="index"
                                class="tag-item"
                            >
                                {{ tag }}
                                <i class="fas fa-times" @click="removeTag(index)"></i>
                            </span>
                            <input
                                v-model="newTag"
                                @keyup.enter="addTag"
                                @blur="addTag"
                                class="tag-input"
                                placeholder="输入标签后按回车"
                            >
                        </div>
                    </div>

                    <!-- 分析结果展示 -->
                    <div v-if="analysisResult" class="analysis-result">
                        <h4>
                            <i class="fas fa-chart-pie"></i>
                            样式分析结果
                        </h4>
                        <div class="analysis-grid">
                            <div class="analysis-item">
                                <span class="label">主色调:</span>
                                <span
                                    class="color-preview"
                                    :style="{ backgroundColor: analysisResult.colors?.accent1 }"
                                ></span>
                                <span class="color-value">{{ analysisResult.colors?.accent1 }}</span>
                            </div>
                            <div class="analysis-item">
                                <span class="label">幻灯片数:</span>
                                <span class="value">{{ analysisResult.basicInfo?.slideCount }} 张</span>
                            </div>
                            <div class="analysis-item">
                                <span class="label">字体:</span>
                                <span class="value">{{ analysisResult.fonts?.major }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button @click="reset" class="btn-cancel">
                            <i class="fas fa-redo"></i>
                            重新上传
                        </button>
                        <button @click="saveCase" class="btn-save" :disabled="!isValid">
                            <i class="fas fa-save"></i>
                            保存案例
                        </button>
                    </div>
                </div>

                <!-- 错误提示 -->
                <div v-if="error" class="error-message">
                    <i class="fas fa-exclamation-circle"></i>
                    {{ error }}
                    <button @click="error = ''" class="error-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <!-- 成功提示 -->
                <div v-if="success" class="success-message">
                    <i class="fas fa-check-circle"></i>
                    {{ success }}
                </div>
            </div>
        </div>
    `,
    props: {
        pptManager: {
            type: Object,
            required: true
        },
        backendBaseUrl: {
            type: String,
            default: () => window.location.origin
        }
    },
    data() {
        return {
            isDragOver: false,
            uploading: false,
            progress: 0,
            currentCase: null,
            analysisResult: null,
            newTag: '',
            error: '',
            success: '',
            uploadedFile: null,  // 保存上传的文件对象
            showScenarioManager: false,  // 显示场景类型管理面板
            newScenarioTypeName: '',  // 新场景类型名称
            customScenarioTypes: [],  // 用户自定义的场景类型
            showCustomScenarioInput: false,  // 显示自定义场景类型输入框
            customScenarioValue: ''  // 自定义场景类型值
        };
    },
    computed: {
        isValid() {
            return this.currentCase && this.currentCase.name.trim().length > 0;
        },
        // 所有场景类型（默认 + 自定义）
        allScenarioTypes() {
            const defaultTypes = [
                { value: 'smart-transport', label: '智慧交通', isDefault: true },
                { value: 'smart-healthcare', label: '智慧医疗', isDefault: true },
                { value: 'smart-education', label: '智慧教育', isDefault: true },
                { value: 'smart-government', label: '智慧政务', isDefault: true },
                { value: 'smart-environment', label: '智慧环保', isDefault: true },
                { value: 'smart-energy', label: '智慧能源', isDefault: true },
                { value: 'smart-security', label: '智慧安防', isDefault: true },
                { value: 'smart-building', label: '智慧建筑', isDefault: true },
                { value: 'smart-community', label: '智慧社区', isDefault: true },
                { value: 'smart-agriculture', label: '智慧农业', isDefault: true },
                { value: 'smart-logistics', label: '智慧物流', isDefault: true },
                { value: 'smart-tourism', label: '智慧旅游', isDefault: true },
                { value: 'smart-finance', label: '智慧金融', isDefault: true },
                { value: 'smart-manufacturing', label: '智慧制造', isDefault: true },
                { value: 'smart-retail', label: '智慧零售', isDefault: true },
                { value: 'general', label: '通用', isDefault: true }
            ];

            return [...defaultTypes, ...this.customScenarioTypes];
        }
    },
    methods: {
        handleDrop(event) {
            this.isDragOver = false;
            const files = event.dataTransfer.files;

            if (files.length === 0) return;

            const file = files[0];
            this.processFile(file);
        },

        handleFileSelect(event) {
            const files = event.target.files;

            if (files.length === 0) return;

            const file = files[0];
            this.processFile(file);
        },

        handleScenarioTypeChange(value) {
            if (value === '__custom__') {
                this.showCustomScenarioInput = true;
                this.customScenarioValue = '';
                // 临时清空当前选择
                this.currentCase.scenarioType = '';
            } else {
                this.showCustomScenarioInput = false;
                this.customScenarioValue = '';
            }
        },

        handleCustomScenarioInput() {
            const value = this.customScenarioValue.trim();
            if (value && this.currentCase) {
                this.currentCase.scenarioType = value;
                this.showCustomScenarioInput = false;
                this.customScenarioValue = '';
            }
        },

        async processFile(file) {
            // 验证文件
            if (!file.name.toLowerCase().endsWith('.pptx')) {
                this.error = '只支持.pptx格式的文件';
                return;
            }

            this.error = '';
            this.uploading = true;
            this.progress = 0;

            // 保存文件对象
            this.uploadedFile = file;

            try {
                // 分析文件（前端）
                const analyzer = new CaseAnalyzer();
                this.progress = 20;

                const analysis = await analyzer.analyze(file, {
                    extractColors: true,
                    extractFonts: true,
                    generatePreview: true
                });

                this.progress = 60;
                this.analysisResult = analysis;

                // 创建案例对象
                this.currentCase = {
                    name: file.name.replace('.pptx', ''),
                    description: '',
                    tags: this.generateTags(analysis),
                    scenarioType: '通用',
                    originalFileName: file.name,
                    fileSize: file.size
                };

                this.progress = 100;

                // 短暂延迟后隐藏进度条
                setTimeout(() => {
                    this.uploading = false;
                }, 500);

            } catch (error) {
                console.error('文件分析失败:', error);
                this.error = '文件分析失败: ' + error.message;
                this.uploading = false;
                this.progress = 0;
            }
        },

        generateTags(analysis) {
            const tags = [];

            // 基于颜色生成标签
            const colors = analysis.colors || {};
            if (colors.accent1) {
                const color = colors.accent1.toLowerCase();
                if (color.includes('0070c0') || color.includes('00b0f0') || color.includes('0000ff')) {
                    tags.push('蓝色');
                } else if (color.includes('2e7d32') || color.includes('66bb6a') || color.includes('00ff00')) {
                    tags.push('绿色');
                } else if (color.includes('ff0000')) {
                    tags.push('红色');
                }
            }

            // 添加通用标签
            if (tags.length === 0) {
                tags.push('自定义');
            }

            return tags;
        },

        addTag() {
            const tag = this.newTag.trim();

            if (!tag) return;

            if (this.currentCase.tags.includes(tag)) {
                this.newTag = '';
                return;
            }

            this.currentCase.tags.push(tag);
            this.newTag = '';
        },

        removeTag(index) {
            this.currentCase.tags.splice(index, 1);
        },

        async saveCase() {
            if (!this.isValid) return;

            // 优先使用uploadedFile，如果没有再尝试从fileInput获取
            let file = this.uploadedFile;

            if (!file) {
                // 尝试从fileInput获取（兼容点击按钮选择的情况）
                const fileInput = this.$refs.fileInput;
                if (fileInput && fileInput.files && fileInput.files.length > 0) {
                    file = fileInput.files[0];
                }
            }

            if (!file) {
                this.error = '请先选择文件';
                return;
            }

            this.uploading = true;
            this.progress = 0;

            try {
                this.progress = 20;

                // 上传到服务器
                const formData = new FormData();
                formData.append('file', file);
                formData.append('metadata', JSON.stringify({
                    name: this.currentCase.name,
                    description: this.currentCase.description,
                    tags: this.currentCase.tags,
                    scenarioType: this.currentCase.scenarioType
                }));

                this.progress = 40;

                const response = await fetch(`${this.backendBaseUrl}/api/ppt-generation/upload-case`, {
                    method: 'POST',
                    body: formData
                });

                this.progress = 80;

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || '上传失败');
                }

                const result = await response.json();

                if (!result.success) {
                    throw new Error(result.error || '上传失败');
                }

                this.progress = 100;

                // 成功
                this.success = '案例上传成功！';

                // 通知父组件刷新案例列表
                this.$emit('uploaded', result.case);

                // 3秒后关闭
                setTimeout(() => {
                    this.$emit('close');
                }, 2000);

            } catch (error) {
                console.error('上传失败:', error);
                this.error = '上传失败: ' + error.message;
                this.uploading = false;
                this.progress = 0;
            }
        },

        reset() {
            this.currentCase = null;
            this.analysisResult = null;
            this.error = '';
            this.success = '';
            this.progress = 0;
            this.uploading = false;
            this.uploadedFile = null;  // 清空保存的文件

            // 清空文件输入
            if (this.$refs.fileInput) {
                this.$refs.fileInput.value = '';
            }
        },

        // 加载自定义场景类型
        loadCustomScenarioTypes() {
            try {
                const saved = localStorage.getItem('customScenarioTypes');
                if (saved) {
                    this.customScenarioTypes = JSON.parse(saved);
                }
            } catch (error) {
                console.error('加载自定义场景类型失败:', error);
            }
        },

        // 保存自定义场景类型
        saveCustomScenarioTypes() {
            try {
                localStorage.setItem('customScenarioTypes', JSON.stringify(this.customScenarioTypes));
            } catch (error) {
                console.error('保存自定义场景类型失败:', error);
            }
        },

        // 添加场景类型
        addScenarioType() {
            const name = this.newScenarioTypeName.trim();

            // 验证
            if (!name) {
                this.error = '请输入场景类型名称';
                return;
            }

            // 使用名称同时作为 value 和 label
            const value = name;
            const label = name;

            // 检查是否已存在
            const exists = this.allScenarioTypes.some(t => t.value === value || t.label === label);
            if (exists) {
                this.error = '该场景类型已存在';
                return;
            }

            // 添加到自定义列表
            this.customScenarioTypes.push({ value, label, isDefault: false });
            this.saveCustomScenarioTypes();

            // 清空输入
            this.newScenarioTypeName = '';
            this.error = '';

            // 显示成功提示
            this.success = '场景类型添加成功';
            setTimeout(() => { this.success = ''; }, 2000);
        },

        // 删除场景类型
        removeScenarioType(index) {
            // 找到在customScenarioTypes中的实际索引
            const defaultTypesCount = this.allScenarioTypes.length - this.customScenarioTypes.length;
            const actualIndex = index - defaultTypesCount;

            if (actualIndex >= 0 && actualIndex < this.customScenarioTypes.length) {
                const removed = this.customScenarioTypes.splice(actualIndex, 1)[0];
                this.saveCustomScenarioTypes();

                // 如果当前选中的是被删除的类型，重置为通用
                if (this.currentCase && this.currentCase.scenarioType === removed.label) {
                    this.currentCase.scenarioType = '通用';
                }

                // 显示成功提示
                this.success = '场景类型已删除';
                setTimeout(() => { this.success = ''; }, 2000);
            }
        }
    },
    mounted() {
        // 加载自定义场景类型
        this.loadCustomScenarioTypes();
    }
};

// 导出组件
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTCaseUploader;
}
