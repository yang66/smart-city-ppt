/**
 * PPT生成按钮组件
 * 用于触发PPT生成和显示状态
 */

const PPTGenerateButton = {
    name: 'PPTGenerateButton',
    template: `
        <div class="ppt-generate-button">
            <!-- 配置按钮 -->
            <button @click="showConfig = !showConfig" class="btn-config" title="配置">
                <i class="fas fa-cog"></i>
            </button>

            <!-- 主按钮 -->
            <button
                @click="handleClick"
                class="btn-generate"
                :class="{ 'with-icon': showIcon }"
                :disabled="loading || !canGenerate"
            >
                <i v-if="loading" class="fas fa-spinner fa-spin"></i>
                <i v-else-if="showIcon" class="fas fa-file-powerpoint"></i>
                <span>{{ buttonText }}</span>
            </button>

            <!-- 配置面板 -->
            <div v-if="showConfig" class="config-panel">
                <div class="config-header">
                    <h4>PPT生成配置</h4>
                    <button @click="showConfig = false" class="btn-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="config-body">
                    <!-- 生成模式 -->
                    <div class="config-item">
                        <label class="config-label">
                            <input
                                type="checkbox"
                                v-model="generatePPTFile"
                                @change="saveConfig"
                            >
                            <span>生成PPT文件</span>
                        </label>
                        <p class="config-hint">勾选后将生成可下载的.pptx文件</p>
                    </div>

                    <!-- 模板选择 -->
                    <div class="config-item">
                        <label class="config-label">PPT模板</label>
                        <select v-model="selectedTemplate" @change="saveConfig" class="config-select">
                            <option value="">自动选择</option>
                            <option v-for="template in templates" :key="template.id" :value="template.id">
                                {{ template.name }}
                            </option>
                        </select>
                    </div>

                    <!-- 高级选项 -->
                    <div class="config-item">
                        <label class="config-label">
                            <input
                                type="checkbox"
                                v-model="advancedMode"
                                @change="saveConfig"
                            >
                            <span>高级模式</span>
                        </label>
                        <p class="config-hint">显示更多生成选项</p>
                    </div>

                    <!-- 高级选项内容 -->
                    <div v-if="advancedMode" class="advanced-options">
                        <div class="config-item">
                            <label class="config-label">生成质量</label>
                            <div class="quality-options">
                                <label class="quality-option">
                                    <input type="radio" v-model="quality" value="preview" @change="saveConfig">
                                    <span>快速预览</span>
                                </label>
                                <label class="quality-option">
                                    <input type="radio" v-model="quality" value="final" @change="saveConfig">
                                    <span>高质量</span>
                                </label>
                            </div>
                        </div>

                        <div class="config-item">
                            <label class="config-label">
                                <input
                                    type="checkbox"
                                    v-model="includeCharts"
                                    @change="saveConfig"
                                >
                                <span>包含图表</span>
                            </label>
                        </div>

                        <div class="config-item">
                            <label class="config-label">
                                <input
                                    type="checkbox"
                                    v-model="includeAnimations"
                                    @change="saveConfig"
                                >
                                <span>包含动画效果</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 状态提示 -->
            <div v-if="status" class="status-tooltip" :class="status.type">
                <i class="fas" :class="statusIcon"></i>
                <span>{{ status.message }}</span>
            </div>
        </div>
    `,
    props: {
        loading: {
            type: Boolean,
            default: false
        },
        pptContent: {
            type: [String, Object],
            default: null
        },
        projectData: {
            type: Object,
            default: null
        },
        pptManager: {
            type: Object,
            default: null
        },
        showIcon: {
            type: Boolean,
            default: true
        },
        buttonText: {
            type: String,
            default: '生成PPT'
        },
        canGenerate: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            showConfig: false,
            generatePPTFile: false,
            selectedTemplate: '',
            advancedMode: false,
            quality: 'preview',
            includeCharts: true,
            includeAnimations: false,
            templates: [],
            status: null
        };
    },
    computed: {
        statusIcon() {
            if (!this.status) return '';
            switch (this.status.type) {
                case 'success': return 'fa-check-circle';
                case 'error': return 'fa-exclamation-circle';
                case 'info': return 'fa-info-circle';
                default: return 'fa-check-circle';
            }
        }
    },
    async mounted() {
        await this.loadConfig();
        await this.loadTemplates();
    },
    methods: {
        async loadConfig() {
            // 从localStorage加载配置
            this.generatePPTFile = localStorage.getItem('generate_ppt_file') === 'true';
            this.selectedTemplate = localStorage.getItem('ppt_template') || '';
            this.advancedMode = localStorage.getItem('ppt_advanced_mode') === 'true';
            this.quality = localStorage.getItem('ppt_quality') || 'preview';
            this.includeCharts = localStorage.getItem('ppt_include_charts') !== 'false';
            this.includeAnimations = localStorage.getItem('ppt_include_animations') === 'true';
        },

        saveConfig() {
            // 保存配置到localStorage
            localStorage.setItem('generate_ppt_file', this.generatePPTFile.toString());
            localStorage.setItem('ppt_template', this.selectedTemplate);
            localStorage.setItem('ppt_advanced_mode', this.advancedMode.toString());
            localStorage.setItem('ppt_quality', this.quality);
            localStorage.setItem('ppt_include_charts', this.includeCharts.toString());
            localStorage.setItem('ppt_include_animations', this.includeAnimations.toString());

            // 显示保存提示
            this.showStatus('配置已保存', 'success');
        },

        async loadTemplates() {
            if (!this.pptManager) return;

            try {
                const templates = await this.pptManager.getTemplatesAndCases();
                this.templates = templates.standardTemplates || [];
            } catch (error) {
                console.error('加载模板失败:', error);
            }
        },

        handleClick() {
            if (this.loading || !this.canGenerate) return;

            // 触发生成事件
            this.$emit('generate', {
                generatePPTFile: this.generatePPTFile,
                template: this.selectedTemplate,
                quality: this.quality,
                includeCharts: this.includeCharts,
                includeAnimations: this.includeAnimations
            });
        },

        showStatus(message, type = 'info') {
            this.status = { message, type };

            // 3秒后自动隐藏
            setTimeout(() => {
                this.status = null;
            }, 3000);
        }
    }
};

// 导出组件
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTGenerateButton;
}
