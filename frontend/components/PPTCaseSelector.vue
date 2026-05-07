/**
 * PPT案例选择组件
 * 用于选择模板或案例
 */

const PPTCaseSelector = {
    name: 'PPTCaseSelector',
    template: `
        <div class="ppt-case-selector">
            <div class="selector-header">
                <h3>
                    <i class="fas fa-palette"></i>
                    选择PPT模板/案例
                </h3>
                <div class="selector-actions">
                    <button @click="showUploader = true" class="btn-upload">
                        <i class="fas fa-upload"></i>
                        上传案例
                    </button>
                    <button @click="$emit('close')" class="btn-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>

            <!-- 搜索框 -->
            <div class="search-bar">
                <i class="fas fa-search search-icon"></i>
                <input
                    v-model="searchQuery"
                    type="text"
                    class="search-input"
                    placeholder="搜索模板或案例..."
                    @input="handleSearch"
                >
            </div>

            <!-- 标签页 -->
            <div class="tabs">
                <button
                    @click="activeTab = 'templates'"
                    :class="{ active: activeTab === 'templates' }"
                    class="tab-button"
                >
                    <i class="fas fa-layer-group"></i>
                    标准模板 ({{ standardTemplates.length }})
                </button>
                <button
                    @click="activeTab = 'cases'"
                    :class="{ active: activeTab === 'cases' }"
                    class="tab-button"
                >
                    <i class="fas fa-folder-open"></i>
                    我的案例 ({{ userCases.length }})
                </button>
            </div>

            <!-- 内容区域 -->
            <div class="selector-content">
                <!-- 标准模板 -->
                <div v-if="activeTab === 'templates'" class="items-grid">
                    <div
                        v-for="template in filteredTemplates"
                        :key="template.id"
                        class="item-card"
                        :class="{ selected: selectedId === template.id }"
                        @click="selectTemplate(template)"
                    >
                        <div class="item-preview">
                            <img
                                v-if="template.preview"
                                :src="template.preview"
                                :alt="template.name"
                                class="preview-image"
                            >
                            <div v-else class="preview-placeholder">
                                <i class="fas fa-file-powerpoint"></i>
                                <span>{{ template.name }}</span>
                            </div>
                            <div v-if="selectedId === template.id" class="selected-badge">
                                <i class="fas fa-check-circle"></i>
                            </div>
                        </div>
                        <div class="item-info">
                            <h4 class="item-name">{{ template.name }}</h4>
                            <p class="item-description">{{ template.description }}</p>
                            <div v-if="template.tags" class="item-tags">
                                <span
                                    v-for="(tag, index) in template.tags.slice(0, 3)"
                                    :key="index"
                                    class="tag"
                                >
                                    {{ tag }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 用户案例 -->
                <div v-if="activeTab === 'cases'" class="items-grid">
                    <div
                        v-for="caseItem in filteredCases"
                        :key="caseItem.id"
                        class="item-card case-card"
                        :class="{ selected: selectedId === caseItem.id }"
                        @click="selectCase(caseItem)"
                    >
                        <div class="item-preview">
                            <img
                                v-if="caseItem.preview"
                                :src="caseItem.preview"
                                :alt="caseItem.name"
                                class="preview-image"
                            >
                            <div v-else class="preview-placeholder">
                                <i class="fas fa-file-powerpoint"></i>
                                <span>{{ caseItem.name }}</span>
                            </div>
                            <div v-if="selectedId === caseItem.id" class="selected-badge">
                                <i class="fas fa-check-circle"></i>
                            </div>
                        </div>
                        <div class="item-info">
                            <div class="item-header">
                                <h4 class="item-name">{{ caseItem.name }}</h4>
                                <button
                                    @click.stop="deleteCase(caseItem.id)"
                                    class="btn-delete"
                                    title="删除案例"
                                >
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                            <p class="item-description">{{ caseItem.description }}</p>
                            <div v-if="caseItem.tags" class="item-tags">
                                <span
                                    v-for="(tag, index) in caseItem.tags.slice(0, 3)"
                                    :key="index"
                                    class="tag"
                                >
                                    {{ tag }}
                                </span>
                            </div>
                            <div class="item-meta">
                                <span class="meta-item">
                                    <i class="fas fa-calendar"></i>
                                    {{ formatDate(caseItem.uploadDate) }}
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- 空状态 -->
                    <div v-if="userCases.length === 0" class="empty-state">
                        <i class="fas fa-folder-open empty-icon"></i>
                        <p class="empty-text">还没有上传任何案例</p>
                        <button @click="showUploader = true" class="btn-empty">
                            <i class="fas fa-plus"></i>
                            上传第一个案例
                        </button>
                    </div>
                </div>

                <!-- 无搜索结果 -->
                <div v-if="filteredTemplates.length === 0 && filteredCases.length === 0" class="no-results">
                    <i class="fas fa-search"></i>
                    <p>没有找到匹配的模板或案例</p>
                </div>
            </div>

            <!-- 复用模式选择（仅案例） -->
            <div v-if="selectedCase && activeTab === 'cases'" class="reuse-mode">
                <h4>复用模式</h4>
                <div class="mode-options">
                    <label class="mode-option">
                        <input
                            type="radio"
                            v-model="reuseMode"
                            value="style-extract"
                        >
                        <div class="mode-content">
                            <i class="fas fa-magic"></i>
                            <div>
                                <strong>样式提取 + AI填充</strong>
                                <p>提取案例样式，AI生成新内容</p>
                            </div>
                        </div>
                    </label>
                    <label class="mode-option">
                        <input
                            type="radio"
                            v-model="reuseMode"
                            value="copy"
                        >
                        <div class="mode-content">
                            <i class="fas fa-copy"></i>
                            <div>
                                <strong>完全复制页面</strong>
                                <p>直接复制案例页面，手动编辑</p>
                            </div>
                        </div>
                    </label>
                </div>
            </div>

            <!-- 底部操作栏 -->
            <div class="selector-footer">
                <div class="selection-summary">
                    <template v-if="selectedTemplate">
                        <i class="fas fa-check-circle"></i>
                        已选择: {{ selectedTemplate.name }}
                    </template>
                    <template v-else-if="selectedCase">
                        <i class="fas fa-check-circle"></i>
                        已选择: {{ selectedCase.name }}
                        <span v-if="reuseMode" class="mode-badge">
                            {{ reuseMode === 'copy' ? '完全复制' : '样式提取' }}
                        </span>
                    </template>
                    <template v-else>
                        <span class="hint">请选择模板或案例</span>
                    </template>
                </div>
                <div class="footer-actions">
                    <button @click="$emit('close')" class="btn-cancel">取消</button>
                    <button
                        @click="confirmSelection"
                        class="btn-confirm"
                        :disabled="!selectedTemplate && !selectedCase"
                    >
                        <i class="fas fa-check"></i>
                        确认
                    </button>
                </div>
            </div>

            <!-- 上传对话框 -->
            <div v-if="showUploader" class="uploader-overlay">
                <ppt-case-uploader
                    :ppt-manager="pptManager"
                    :backend-base-url="backendBaseUrl"
                    @uploaded="handleCaseUploaded"
                    @close="showUploader = false"
                ></ppt-case-uploader>
            </div>
        </div>
    `,
    props: {
        pptManager: {
            type: Object,
            required: true
        },
        scenarioType: {
            type: String,
            default: ''
        },
        backendBaseUrl: {
            type: String,
            default: () => window.location.origin
        }
    },
    data() {
        return {
            activeTab: 'templates',
            searchQuery: '',
            standardTemplates: [],
            userCases: [],
            selectedId: null,
            selectedTemplate: null,
            selectedCase: null,
            reuseMode: 'style-extract',
            showUploader: false,
            filteredTemplates: [],
            filteredCases: []
        };
    },
    async mounted() {
        await this.loadData();
    },
    methods: {
        async loadData() {
            try {
                // 获取模板和案例
                const templates = await this.pptManager.getTemplatesAndCases();

                this.standardTemplates = templates.standardTemplates || [];
                this.userCases = templates.userCases || [];

                // 如果有场景类型，获取推荐的模板
                if (this.scenarioType) {
                    const recommended = this.pptManager.getRecommendedTemplates(this.scenarioType);
                    // 将推荐的模板移到前面
                    this.standardTemplates.sort((a, b) => {
                        const aRecommended = recommended.some(r => r.id === a.id);
                        const bRecommended = recommended.some(r => r.id === b.id);
                        return bRecommended - aRecommended;
                    });
                }

                // 初始显示所有
                this.filteredTemplates = [...this.standardTemplates];
                this.filteredCases = [...this.userCases];

            } catch (error) {
                console.error('加载模板失败:', error);
            }
        },

        handleSearch() {
            const query = this.searchQuery.toLowerCase().trim();

            if (!query) {
                this.filteredTemplates = [...this.standardTemplates];
                this.filteredCases = [...this.userCases];
                return;
            }

            // 搜索模板
            this.filteredTemplates = this.standardTemplates.filter(template => {
                return template.name.toLowerCase().includes(query) ||
                       (template.description && template.description.toLowerCase().includes(query)) ||
                       (template.tags && template.tags.some(tag => tag.toLowerCase().includes(query)));
            });

            // 搜索案例
            this.filteredCases = this.userCases.filter(caseItem => {
                return caseItem.name.toLowerCase().includes(query) ||
                       (caseItem.description && caseItem.description.toLowerCase().includes(query)) ||
                       (caseItem.tags && caseItem.tags.some(tag => tag.toLowerCase().includes(query)));
            });
        },

        selectTemplate(template) {
            this.selectedId = template.id;
            this.selectedTemplate = template;
            this.selectedCase = null;
        },

        selectCase(caseItem) {
            this.selectedId = caseItem.id;
            this.selectedCase = caseItem;
            this.selectedTemplate = null;
        },

        async deleteCase(caseId) {
            if (!confirm('确定要删除这个案例吗？')) return;

            try {
                const result = await this.pptManager.deleteCase(caseId);

                if (result.success) {
                    // 从列表中移除
                    this.userCases = this.userCases.filter(c => c.id !== caseId);
                    this.filteredCases = this.filteredCases.filter(c => c.id !== caseId);

                    // 如果删除的是当前选中的
                    if (this.selectedId === caseId) {
                        this.selectedId = null;
                        this.selectedCase = null;
                    }
                }
            } catch (error) {
                alert('删除失败: ' + error.message);
            }
        },

        handleCaseUploaded(newCase) {
            // 添加到案例列表
            this.userCases.push(newCase);
            this.filteredCases = [...this.userCases];

            // 切换到案例标签页并选中
            this.activeTab = 'cases';
            this.selectCase(newCase);
        },

        confirmSelection() {
            if (!this.selectedTemplate && !this.selectedCase) return;

            const selection = {
                type: this.selectedTemplate ? 'template' : 'case',
                id: this.selectedId,
                template: this.selectedTemplate,
                case: this.selectedCase,
                reuseMode: this.reuseMode
            };

            this.$emit('selected', selection);
            this.$emit('close');
        },

        formatDate(dateString) {
            if (!dateString) return '';

            const date = new Date(dateString);
            const now = new Date();
            const diff = now - date;

            // 小于24小时
            if (diff < 24 * 60 * 60 * 1000) {
                const hours = Math.floor(diff / (60 * 60 * 1000));
                return hours === 0 ? '刚刚' : `${hours}小时前`;
            }

            // 小于30天
            if (diff < 30 * 24 * 60 * 60 * 1000) {
                const days = Math.floor(diff / (24 * 60 * 60 * 1000));
                return `${days}天前`;
            }

            // 其他情况显示日期
            return date.toLocaleDateString('zh-CN');
        }
    },
    watch: {
        activeTab() {
            // 切换标签时清空搜索
            this.searchQuery = '';
            this.handleSearch();
        }
    }
};

// 导出组件
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTCaseSelector;
}
