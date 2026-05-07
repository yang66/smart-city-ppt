/**
 * PPT增强模板选择器组件
 * 支持模板选择、字体配置、实时预览
 */

const PPTEnhancedSelector = {
    name: 'PPTEnhancedSelector',
    props: {
        projectData: { type: Object, default: () => ({}) },
        backendBaseUrl: { type: String, default: 'http://localhost:4000' }
    },
    emits: ['close', 'selected'],
    template: `
        <div class="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <!-- 标题栏 -->
            <div class="flex justify-between items-center p-6 border-b bg-gradient-to-r from-blue-600 to-blue-800 text-white">
                <div>
                    <h3 class="text-2xl font-bold">PPT 生成配置</h3>
                    <p class="text-blue-100 text-sm mt-1">选择模板风格、字体并预览效果</p>
                </div>
                <button @click="$emit('close')" class="text-white hover:text-blue-200 transition-colors">
                    <i class="fas fa-times text-xl"></i>
                </button>
            </div>

            <!-- 内容区 -->
            <div class="flex-1 overflow-hidden flex">
                <!-- 左侧：配置面板 -->
                <div class="w-1/2 p-6 border-r overflow-y-auto bg-gray-50">
                    <!-- 1. 模板选择 -->
                    <div class="mb-8">
                        <h4 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <i class="fas fa-palette mr-2 text-blue-600"></i>
                            选择模板风格
                        </h4>
                        <div v-if="loading.templates" class="flex items-center justify-center py-8">
                            <i class="fas fa-spinner fa-spin text-blue-600 text-2xl mr-3"></i>
                            <span class="text-gray-600">加载模板中...</span>
                        </div>
                        <div v-else-if="templates.length > 0" class="grid grid-cols-2 gap-4">
                            <div v-for="template in templates" :key="template.id"
                                 @click="selectedTemplateId = template.id"
                                 :class="[
                                    'template-card cursor-pointer rounded-lg border-2 p-4 transition-all',
                                    selectedTemplateId === template.id
                                        ? 'border-blue-600 bg-blue-50 shadow-lg'
                                        : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
                                 ]">
                                <!-- 色彩预览 -->
                                <div class="flex space-x-2 mb-3">
                                    <div class="w-8 h-8 rounded-full border-2 border-white shadow"
                                         :style="{ backgroundColor: template.colors.primary }"
                                         :title="'主色'"></div>
                                    <div class="w-8 h-8 rounded-full border-2 border-white shadow"
                                         :style="{ backgroundColor: template.colors.accent }"
                                         :title="'强调色'"></div>
                                </div>
                                <h5 class="font-semibold text-gray-900 mb-1">{{ template.name }}</h5>
                                <p class="text-xs text-gray-500">{{ template.description }}</p>
                            </div>
                        </div>
                        <div v-else class="text-center text-gray-500 py-8">
                            <i class="fas fa-exclamation-circle text-4xl mb-3"></i>
                            <p>暂无可用模板</p>
                        </div>
                    </div>

                    <!-- 2. 字体选择 -->
                    <div class="mb-8">
                        <h4 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <i class="fas fa-font mr-2 text-blue-600"></i>
                            选择字体
                        </h4>
                        <div v-if="loading.fonts" class="flex items-center justify-center py-4">
                            <i class="fas fa-spinner fa-spin text-blue-600 text-xl mr-2"></i>
                            <span class="text-gray-600">加载字体中...</span>
                        </div>
                        <div v-else-if="fonts.length > 0" class="grid grid-cols-2 gap-3">
                            <div v-for="font in fonts" :key="font.id"
                                 @click="selectedFontId = font.id"
                                 :class="[
                                    'font-card cursor-pointer rounded-lg border-2 p-3 text-center transition-all',
                                    selectedFontId === font.id
                                        ? 'border-blue-600 bg-blue-50'
                                        : 'border-gray-200 bg-white hover:border-blue-300'
                                 ]">
                                <span class="font-medium">{{ font.name }}</span>
                            </div>
                        </div>
                        <div v-else class="text-center text-gray-500 py-4">
                            <p>暂无可用字体</p>
                        </div>
                    </div>

                    <!-- 3. 图表选项 -->
                    <div class="mb-6">
                        <h4 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <i class="fas fa-chart-bar mr-2 text-blue-600"></i>
                            图表选项
                        </h4>
                        <label class="flex items-center space-x-3 cursor-pointer">
                            <input type="checkbox" v-model="enableCharts"
                                   class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500">
                            <span class="text-gray-700">自动生成数据图表（基于内容检测）</span>
                        </label>
                    </div>
                </div>

                <!-- 右侧：预览面板 -->
                <div class="w-1/2 p-6 bg-white overflow-y-auto">
                    <h4 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <i class="fas fa-eye mr-2 text-blue-600"></i>
                        实时预览
                        <button v-if="!previewGenerated" @click="generatePreview"
                                class="ml-auto px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                            <i class="fas fa-sync-alt mr-2"></i>生成预览
                        </button>
                        <span v-else class="ml-auto text-xs text-green-600">
                            <i class="fas fa-check-circle mr-1"></i>预览已更新
                        </span>
                    </h4>

                    <!-- 预览内容 -->
                    <div class="border rounded-lg bg-gray-50 p-6">
                        <div v-if="loading.preview" class="flex flex-col items-center justify-center py-16">
                            <i class="fas fa-spinner fa-spin text-blue-600 text-4xl mb-4"></i>
                            <p class="text-gray-600">生成预览中...</p>
                        </div>
                        <div v-else-if="previewError" class="text-center py-8">
                            <i class="fas fa-exclamation-triangle text-red-500 text-4xl mb-3"></i>
                            <p class="text-red-600">{{ previewError }}</p>
                            <button @click="generatePreview"
                                    class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                重试
                            </button>
                        </div>
                        <div v-else class="space-y-4">
                            <!-- 模板信息 -->
                            <div class="bg-white rounded-lg p-4 border">
                                <h5 class="font-semibold text-gray-900 mb-2">当前配置</h5>
                                <div class="space-y-2 text-sm">
                                    <p><span class="text-gray-600">模板：</span>
                                        <span class="font-medium">{{ getSelectedTemplateName() }}</span>
                                    </p>
                                    <p><span class="text-gray-600">字体：</span>
                                        <span class="font-medium">{{ getSelectedFontName() }}</span>
                                    </p>
                                    <p><span class="text-gray-600">图表：</span>
                                        <span class="font-medium">{{ enableCharts ? '启用' : '禁用' }}</span>
                                    </p>
                                </div>
                            </div>

                            <!-- 色彩方案 -->
                            <div class="bg-white rounded-lg p-4 border">
                                <h5 class="font-semibold text-gray-900 mb-3">色彩方案</h5>
                                <div class="flex space-x-4">
                                    <div class="flex-1">
                                        <p class="text-xs text-gray-500 mb-2">主色</p>
                                        <div class="h-16 rounded-lg shadow-inner"
                                             :style="{ backgroundColor: getSelectedTemplateColors()?.primary }"></div>
                                    </div>
                                    <div class="flex-1">
                                        <p class="text-xs text-gray-500 mb-2">强调色</p>
                                        <div class="h-16 rounded-lg shadow-inner"
                                             :style="{ backgroundColor: getSelectedTemplateColors()?.accent }"></div>
                                    </div>
                                </div>
                            </div>

                            <!-- 下载预览文件 -->
                            <div v-if="previewUrl" class="bg-white rounded-lg p-4 border">
                                <h5 class="font-semibold text-gray-900 mb-2">预览文件</h5>
                                <a :href="previewUrl" download
                                   class="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                                    <i class="fas fa-download mr-2"></i>
                                    下载预览 PPT
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 底部操作栏 -->
            <div class="flex justify-between items-center p-4 border-t bg-gray-50">
                <button @click="$emit('close')"
                        class="px-6 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors">
                    取消
                </button>
                <button @click="handleConfirm"
                        :disabled="!selectedTemplateId || loading.preview"
                        class="px-8 py-2 bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg hover:from-blue-700 hover:to-blue-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg">
                    <i class="fas fa-check mr-2"></i>
                    确认并生成 PPT
                </button>
            </div>
        </div>
    `,
    data() {
        return {
            templates: [],
            fonts: [],
            selectedTemplateId: 'modern_business',
            selectedFontId: 'microsoft_yahei',
            enableCharts: true,
            loading: {
                templates: false,
                fonts: false,
                preview: false
            },
            previewUrl: null,
            previewGenerated: false,
            previewError: null
        };
    },
    async mounted() {
        await this.loadTemplates();
        await this.loadFonts();
    },
    methods: {
        async loadTemplates() {
            this.loading.templates = true;
            try {
                const response = await fetch(`${this.backendBaseUrl}/api/ppt-enhanced/templates`);
                const data = await response.json();
                if (data.success) {
                    this.templates = data.templates;
                } else {
                    console.error('加载模板失败:', data.error);
                }
            } catch (error) {
                console.error('加载模板出错:', error);
            } finally {
                this.loading.templates = false;
            }
        },

        async loadFonts() {
            this.loading.fonts = true;
            try {
                const response = await fetch(`${this.backendBaseUrl}/api/ppt-enhanced/fonts`);
                const data = await response.json();
                if (data.success) {
                    this.fonts = data.fonts;
                } else {
                    console.error('加载字体失败:', data.error);
                }
            } catch (error) {
                console.error('加载字体出错:', error);
            } finally {
                this.loading.fonts = false;
            }
        },

        async generatePreview() {
            this.loading.preview = true;
            this.previewError = null;
            try {
                const response = await fetch(`${this.backendBaseUrl}/api/ppt-enhanced/preview`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        template_id: this.selectedTemplateId,
                        font_id: this.selectedFontId
                    })
                });
                const data = await response.json();
                if (data.success) {
                    this.previewUrl = `${this.backendBaseUrl}${data.preview_url}`;
                    this.previewGenerated = true;
                } else {
                    this.previewError = data.error || '预览生成失败';
                }
            } catch (error) {
                console.error('生成预览出错:', error);
                this.previewError = error.message;
            } finally {
                this.loading.preview = false;
            }
        },

        handleConfirm() {
            this.$emit('selected', {
                templateId: this.selectedTemplateId,
                fontId: this.selectedFontId,
                enableCharts: this.enableCharts
            });
            this.$emit('close');
        },

        getSelectedTemplateName() {
            const template = this.templates.find(t => t.id === this.selectedTemplateId);
            return template ? template.name : '未选择';
        },

        getSelectedFontName() {
            const font = this.fonts.find(f => f.id === this.selectedFontId);
            return font ? font.name : '未选择';
        },

        getSelectedTemplateColors() {
            const template = this.templates.find(t => t.id === this.selectedTemplateId);
            return template ? template.colors : null;
        }
    },
    watch: {
        selectedTemplateId() {
            this.previewGenerated = false;
        },
        selectedFontId() {
            this.previewGenerated = false;
        }
    }
};

// 导出组件
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTEnhancedSelector;
}
