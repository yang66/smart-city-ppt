// ==================== 阶段6: 细节撰写组件（增强版）====================
const StageDetailWritingEnhanced = {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">细节撰写</h2>

            <!-- 阶段说明 -->
            <div v-if="!loading && !currentResult" class="space-y-6">
                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-info-circle text-blue-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-blue-800">
                            <p class="font-medium mb-2">细节撰写流程</p>
                            <ol class="list-decimal list-inside space-y-1">
                                <li>选择撰写方式：AI生成或导入已有文档</li>
                                <li>如选择导入，支持Word、PDF、Markdown、TXT格式</li>
                                <li>可以导入多份文档，系统会为您管理</li>
                                <li>编辑和优化内容</li>
                            </ol>
                        </div>
                    </div>
                </div>

                <!-- 选择撰写方式 -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- AI生成方式 -->
                    <div class="bg-white border-2 border-blue-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
                         @click="startAIWriting">
                        <div class="flex items-center mb-3">
                            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                                <i class="fas fa-robot text-blue-600 text-xl"></i>
                            </div>
                            <div>
                                <h3 class="text-lg font-semibold text-gray-900">AI智能撰写</h3>
                                <p class="text-sm text-gray-500">基于大纲自动生成</p>
                            </div>
                        </div>
                        <p class="text-sm text-gray-600 mb-3">系统将根据您之前生成的大纲，自动撰写完整的方案细节。</p>
                        <div class="flex items-center text-xs text-gray-500">
                            <i class="fas fa-clock mr-1"></i>
                            <span>预计耗时：1-3分钟</span>
                        </div>
                    </div>

                    <!-- 导入文档方式 -->
                    <div class="bg-white border-2 border-green-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div class="flex items-center mb-3">
                            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                                <i class="fas fa-file-import text-green-600 text-xl"></i>
                            </div>
                            <div>
                                <h3 class="text-lg font-semibold text-gray-900">导入已有文档</h3>
                                <p class="text-sm text-gray-500">支持多格式导入</p>
                            </div>
                        </div>

                        <!-- 导入区域 -->
                        <div class="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-green-500 transition-colors"
                             @drop.prevent="handleFileDrop"
                             @dragover.prevent>
                            <i class="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-2"></i>
                            <p class="text-sm text-gray-600 mb-2">拖拽文件到此处或</p>
                            <input type="file" ref="fileInput" class="hidden" @change="handleFileSelect"
                                   accept=".docx,.doc,.pdf,.md,.txt">
                            <button @click="$refs.fileInput.click()"
                                    class="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700">
                                选择文件
                            </button>
                            <p class="text-xs text-gray-500 mt-2">支持 Word、PDF、Markdown、TXT</p>
                        </div>
                    </div>
                </div>

                <!-- 上一步骤结果参考 -->
                <div v-if="getPreviousStageResult()" class="bg-purple-50 border border-purple-200 rounded-lg p-5">
                    <div class="flex items-center justify-between mb-3">
                        <h3 class="text-base font-semibold text-purple-900">
                            <i class="fas fa-history mr-2"></i>
                            上一步骤结果参考
                        </h3>
                        <button @click="showPreviousResult = !showPreviousResult"
                                class="text-xs px-2 py-1 bg-white border border-purple-300 rounded-md hover:bg-purple-50">
                            {{ showPreviousResult ? '收起' : '展开' }}
                        </button>
                    </div>
                    <div v-if="showPreviousResult" class="bg-white rounded-md p-4 max-h-64 overflow-y-auto">
                        <div class="text-sm text-gray-700 whitespace-pre-wrap">{{ getPreviousStageResult() }}</div>
                    </div>
                    <div v-else class="text-sm text-purple-600">
                        <i class="fas fa-info-circle mr-1"></i>
                        点击展开查看大纲生成结果
                    </div>
                </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading" class="space-y-4">
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-8">
                    <div class="flex flex-col items-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                        <p class="text-lg font-medium text-gray-900 mb-2">{{ loadingMessage }}</p>
                        <p class="text-sm text-gray-600">AI正在撰写方案细节...</p>
                    </div>
                </div>
            </div>

            <!-- 内容管理区域 -->
            <div v-if="documents.length > 0" class="space-y-6">
                <!-- 成功提示 -->
                <div class="bg-green-50 border border-green-200 rounded-md p-4">
                    <div class="flex justify-between items-center">
                        <div class="flex">
                            <i class="fas fa-check-circle text-green-600 mt-0.5 mr-3"></i>
                            <div class="text-sm text-green-800">
                                <p class="font-medium">已导入 {{ documents.length }} 份文档</p>
                            </div>
                        </div>
                        <div class="flex items-center space-x-2">
                            <button @click="showDocumentManager = !showDocumentManager"
                                    class="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                                <i class="fas fa-folder-open mr-1"></i>
                                {{ showDocumentManager ? '隐藏文档列表' : '管理文档' }}
                            </button>
                            <button @click="toggleEditMode"
                                    class="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                                <i :class="editMode ? 'fas fa-eye' : 'fas fa-edit'" class="mr-1"></i>
                                {{ editMode ? '预览模式' : '编辑模式' }}
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 文档管理器 -->
                <div v-if="showDocumentManager" class="bg-white border border-gray-200 rounded-lg p-5">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-900">
                            <i class="fas fa-folder mr-2 text-yellow-600"></i>
                            文档列表
                        </h3>
                        <div class="flex items-center space-x-2">
                            <button @click="importAdditional"
                                    class="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">
                                <i class="fas fa-plus mr-1"></i>导入更多
                            </button>
                        </div>
                    </div>

                    <div class="space-y-3">
                        <div v-for="(doc, index) in documents" :key="doc.id"
                             class="border rounded-lg overflow-hidden transition-all"
                             :class="currentDocumentId === doc.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:shadow-md'">
                            <div class="flex items-center justify-between p-4">
                                <div class="flex items-center flex-1">
                                    <input type="radio"
                                           :id="'doc-' + doc.id"
                                           :value="doc.id"
                                           v-model="currentDocumentId"
                                           class="w-4 h-4 text-blue-600 mr-3">
                                    <label :for="'doc-' + doc.id" class="cursor-pointer flex-1">
                                        <div class="flex items-center">
                                            <i :class="getFileIcon(doc.type)" class="text-2xl mr-3"></i>
                                            <div>
                                                <p class="text-sm font-medium text-gray-900">{{ doc.name }}</p>
                                                <p class="text-xs text-gray-500">
                                                    {{ formatFileSize(doc.content.length) }} ·
                                                    {{ doc.source === 'ai' ? 'AI生成' : '导入文档' }}
                                                    <span v-if="doc.selectedForPPT" class="ml-2 text-green-600">
                                                        <i class="fas fa-check-circle mr-1"></i>PPT参考
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                    </label>
                                </div>
                                <div class="flex items-center space-x-2">
                                    <button @click="selectForPPT(doc.id)"
                                            class="px-2 py-1 text-xs"
                                            :class="doc.selectedForPPT ? 'bg-green-600 text-white' : 'text-green-600 hover:bg-green-50 rounded'"
                                            title="选择为PPT参考">
                                        <i class="fas fa-presentation"></i>
                                    </button>
                                    <button @click="exportDocument(doc.id)"
                                            class="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded" title="导出">
                                        <i class="fas fa-download"></i>
                                    </button>
                                    <button @click="duplicateDocument(index)"
                                            class="px-2 py-1 text-xs text-purple-600 hover:bg-purple-50 rounded" title="复制">
                                        <i class="fas fa-copy"></i>
                                    </button>
                                    <button @click="deleteDocument(index)"
                                            class="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded" title="删除">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                        <div class="flex">
                            <i class="fas fa-lightbulb text-yellow-600 mt-0.5 mr-2"></i>
                            <div class="text-sm text-yellow-800">
                                <p class="font-medium">提示</p>
                                <ul class="list-disc list-inside mt-1 space-y-1">
                                    <li>选择单选按钮可以切换当前查看的文档</li>
                                    <li>点击PPT图标可以选择该文档作为PPT生成的参考</li>
                                    <li>只能选择一份文档作为PPT参考</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 当前文档内容 -->
                <div class="bg-white border border-gray-200 rounded-lg p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-900">
                            <i class="fas fa-file-alt mr-2 text-blue-600"></i>
                            {{ currentDocument?.name || '文档内容' }}
                        </h3>
                        <div class="flex items-center space-x-2">
                            <button v-if="!editMode" @click="exportDocument(currentDocumentId)"
                                    class="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                <i class="fas fa-download mr-1"></i>导出
                            </button>
                            <button v-if="currentDocument?.selectedForPPT"
                                    class="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md">
                                <i class="fas fa-presentation mr-1"></i>PPT参考
                            </button>
                        </div>
                    </div>

                    <!-- 预览模式 -->
                    <div v-if="!editMode" class="markdown-content text-sm max-h-[500px] overflow-y-auto bg-gray-50 p-4 rounded-md"
                         v-html="formatMarkdown(currentDocument?.content || '')"></div>

                    <!-- 编辑模式 -->
                    <div v-if="editMode" class="space-y-3 max-h-[500px] overflow-y-auto">
                        <div v-for="(section, index) in contentItems" :key="section.id"
                             class="border rounded-lg overflow-hidden"
                             :style="{ marginLeft: (section.level - 1) * 20 + 'px' }">
                            <div class="flex items-center justify-between p-3 bg-gray-50 border-b">
                                <div class="flex items-center flex-1">
                                    <button @click="toggleSection(index)"
                                            class="mr-2 text-gray-500 hover:text-gray-700">
                                        <i :class="section.collapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-down'"></i>
                                    </button>
                                    <span class="font-medium text-gray-900">{{ section.title }}</span>
                                </div>
                                <div class="flex items-center space-x-1">
                                    <button @click="section.editing = !section.editing"
                                            class="px-2 py-1 text-xs"
                                            :class="section.editing ? 'bg-green-600 text-white' : 'text-blue-600 hover:bg-blue-50 rounded'">
                                        <i :class="section.editing ? 'fas fa-check' : 'fas fa-edit'"></i>
                                    </button>
                                    <button @click="deleteSection(index)"
                                            class="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                            <div v-if="!section.collapsed" class="p-3 bg-white">
                                <textarea v-if="section.editing"
                                          v-model="section.content"
                                          rows="6"
                                          class="w-full px-3 py-2 border border-blue-300 rounded-md text-sm"></textarea>
                                <div v-else class="text-sm text-gray-700 whitespace-pre-wrap max-h-48 overflow-y-auto bg-gray-50 p-3 rounded">
                                    {{ section.content || '（暂无内容）' }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 底部按钮 -->
            <div class="mt-8 flex justify-between">
                <button @click="$emit('back')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                    <i class="fas fa-arrow-left mr-2"></i> 上一步
                </button>
                <button v-if="documents.length > 0" @click="handleNext"
                        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    确认并继续 <i class="fas fa-arrow-right mr-2"></i>
                </button>
            </div>

            <!-- 导入格式选择弹窗 -->
            <div v-if="showImportFormatModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                    <h3 class="text-lg font-semibold mb-4">选择导入格式</h3>
                    <div class="space-y-2">
                        <button v-for="format in importFormats" :key="format.value"
                                @click="handleImportFormat(format.value)"
                                class="w-full text-left px-4 py-3 border rounded-md hover:bg-gray-50 transition-colors">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="font-medium">{{ format.label }}</p>
                                    <p class="text-xs text-gray-500">{{ format.description }}</p>
                                </div>
                                <i :class="format.icon" class="text-gray-400"></i>
                            </div>
                        </button>
                    </div>
                    <div class="mt-4 flex justify-end">
                        <button @click="showImportFormatModal = false"
                                class="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                            取消
                        </button>
                    </div>
                </div>
            </div>

            <!-- 导出格式选择弹窗 -->
            <div v-if="showExportFormatModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                    <h3 class="text-lg font-semibold mb-4">选择导出格式</h3>
                    <div class="space-y-2">
                        <button v-for="format in exportFormats" :key="format.value"
                                @click="handleExportFormat(format.value)"
                                class="w-full text-left px-4 py-3 border rounded-md hover:bg-gray-50 transition-colors">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="font-medium">{{ format.label }}</p>
                                    <p class="text-xs text-gray-500">{{ format.description }}</p>
                                </div>
                                <i :class="format.icon" class="text-gray-400"></i>
                            </div>
                        </button>
                    </div>
                    <div class="mt-4 flex justify-end">
                        <button @click="showExportFormatModal = false"
                                class="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                            取消
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
    props: {
        title: { type: String, default: '细节撰写' },
        description: { type: String, default: '智能体将逐章撰写方案' },
        loadingMessage: { type: String, default: '正在撰写...' },
        successMessage: { type: String, default: '撰写完成' },
        projectData: { type: Object, required: true },
        stageName: { type: String, default: 'detailWriting' }
    },
    inject: ['executeStage'],
    data() {
        return {
            loading: false,
            editMode: false,
            showDocumentManager: true,
            showPreviousResult: false,
            showImportFormatModal: false,
            showExportFormatModal: false,
            currentDocumentId: null,
            documents: [],
            contentItems: [],
            importFormats: [
                { value: 'docx', label: 'Word 文档', description: '.docx格式，支持富文本', icon: 'fas fa-file-word text-blue-500' },
                { value: 'pdf', label: 'PDF 文档', description: '.pdf格式，通用文档', icon: 'fas fa-file-pdf text-red-500' },
                { value: 'md', label: 'Markdown', description: '.md格式，纯文本标记', icon: 'fas fa-file-code text-gray-500' },
                { value: 'txt', label: '纯文本', description: '.txt格式，纯文本', icon: 'fas fa-file-alt text-gray-600' }
            ],
            exportFormats: [
                { value: 'docx', label: 'Word 文档', description: '.docx格式，支持富文本', icon: 'fas fa-file-word text-blue-500' },
                { value: 'pdf', label: 'PDF 文档', description: '.pdf格式，通用文档', icon: 'fas fa-file-pdf text-red-500' },
                { value: 'md', label: 'Markdown', description: '.md格式，纯文本标记', icon: 'fas fa-file-code text-gray-500' },
                { value: 'txt', label: '纯文本', description: '.txt格式，纯文本', icon: 'fas fa-file-alt text-gray-600' }
            ],
            pendingExportDocId: null
        };
    },
    computed: {
        currentDocument() {
            return this.documents.find(d => d.id === this.currentDocumentId);
        },
        currentResult() {
            return this.currentDocument?.content || null;
        }
    },
    mounted() {
        this.restoreHistory();
    },
    watch: {
        'projectData': {
            handler() {
                this.restoreHistory();
            },
            deep: true
        },
        currentDocumentId(newId) {
            if (newId) {
                this.loadDocument(newId);
            }
        }
    },
    methods: {
        restoreHistory() {
            const historyData = this.projectData?.detailWritingDocuments;
            if (historyData && historyData.length > 0) {
                this.documents = historyData;
                if (this.documents.length > 0) {
                    this.currentDocumentId = this.documents[0].id;
                }
                console.log('已恢复细节撰写的历史文档');
            }
        },

        async startAIWriting() {
            this.loading = true;
            try {
                const result = await this.executeStage(this.stageName, this.projectData);
                this.addDocument({
                    id: Date.now(),
                    name: 'AI生成方案细节',
                    type: 'ai',
                    source: 'ai',
                    content: result,
                    selectedForPPT: true,
                    createdAt: new Date().toISOString()
                });
            } catch (error) {
                alert('执行失败：' + error.message);
            } finally {
                this.loading = false;
            }
        },

        importAdditional() {
            this.showImportFormatModal = true;
        },

        handleFileDrop(e) {
            const files = Array.from(e.dataTransfer.files);
            if (files.length > 0) {
                this.processImportFile(files[0]);
            }
        },

        handleFileSelect(e) {
            const files = Array.from(e.target.files);
            if (files.length > 0) {
                this.processImportFile(files[0]);
            }
        },

        handleImportFormat(format) {
            this.showImportFormatModal = false;
            // 创建文件输入
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = this.getAcceptType(format);
            input.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.processImportFile(file, format);
                }
            };
            input.click();
        },

        getAcceptType(format) {
            const types = {
                'docx': '.docx',
                'pdf': '.pdf',
                'md': '.md,.markdown',
                'txt': '.txt'
            };
            return types[format] || '*.*';
        },

        async processImportFile(file, format = null) {
            if (!format) {
                format = this.detectFileType(file);
            }

            try {
                let content = '';

                switch (format) {
                    case 'docx':
                        content = await this.readWordFile(file);
                        break;
                    case 'pdf':
                        content = await this.readPDFFile(file);
                        break;
                    case 'md':
                    case 'txt':
                        content = await this.readTextFile(file);
                        break;
                    default:
                        alert('不支持的文件格式');
                        return;
                }

                this.addDocument({
                    id: Date.now(),
                    name: file.name,
                    type: format,
                    source: 'import',
                    content: content,
                    selectedForPPT: false,
                    createdAt: new Date().toISOString()
                });
            } catch (error) {
                alert('导入失败：' + error.message);
            }
        },

        detectFileType(file) {
            const name = file.name.toLowerCase();
            if (name.endsWith('.docx') || name.endsWith('.doc')) return 'docx';
            if (name.endsWith('.pdf')) return 'pdf';
            if (name.endsWith('.md') || name.endsWith('.markdown')) return 'md';
            if (name.endsWith('.txt')) return 'txt';
            return 'txt';
        },

        async readWordFile(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const arrayBuffer = e.target.result;
                        const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
                        resolve(result.value);
                    } catch (error) {
                        reject(error);
                    }
                };
                reader.onerror = () => reject(new Error('读取文件失败'));
                reader.readAsArrayBuffer(file);
            });
        },

        async readPDFFile(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const arrayBuffer = e.target.result;
                        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
                        let text = '';

                        for (let i = 1; i <= pdf.numPages; i++) {
                            const page = await pdf.getPage(i);
                            const textContent = await page.getTextContent();
                            const pageText = textContent.items.map(item => item.str).join(' ');
                            text += pageText + '\n\n';
                        }

                        resolve(text.trim());
                    } catch (error) {
                        reject(error);
                    }
                };
                reader.onerror = () => reject(new Error('读取文件失败'));
                reader.readAsArrayBuffer(file);
            });
        },

        async readTextFile(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = () => reject(new Error('读取文件失败'));
                reader.readAsText(file, 'UTF-8');
            });
        },

        addDocument(doc) {
            this.documents.push(doc);
            this.currentDocumentId = doc.id;
        },

        loadDocument(docId) {
            const doc = this.documents.find(d => d.id === docId);
            if (doc) {
                this.parseContent(doc.content);
            }
        },

        parseContent(text) {
            if (!text) {
                this.contentItems = [];
                return;
            }

            const lines = text.split('\n');
            const sections = [];
            let currentSection = null;
            let currentContent = [];
            let sectionIndex = 0;

            for (let line of lines) {
                const headerMatch = line.match(/^(#{1,6})\s+(.*)/);
                if (headerMatch) {
                    if (currentSection) {
                        currentSection.content = currentContent.join('\n').trim();
                        sections.push(currentSection);
                    }

                    const level = headerMatch[1].length;
                    currentSection = {
                        id: sectionIndex++,
                        level: level,
                        title: line.trim(),
                        content: '',
                        editing: false,
                        collapsed: false
                    };
                    currentContent = [];
                } else {
                    currentContent.push(line);
                }
            }

            if (currentSection) {
                currentSection.content = currentContent.join('\n').trim();
                sections.push(currentSection);
            }

            if (sections.length === 0) {
                sections.push({
                    id: 0,
                    level: 1,
                    title: '# 整体内容',
                    content: text,
                    editing: false,
                    collapsed: false
                });
            }

            this.contentItems = sections;
        },

        rebuildContent() {
            return this.contentItems.map(section => {
                return `${section.title}\n\n${section.content}`;
            }).join('\n\n');
        },

        toggleEditMode() {
            this.editMode = !this.editMode;
            if (this.editMode) {
                this.parseContent(this.currentDocument?.content || '');
            }
        },

        toggleSection(index) {
            this.contentItems[index].collapsed = !this.contentItems[index].collapsed;
        },

        deleteSection(index) {
            if (confirm('确定要删除这个章节吗？')) {
                this.contentItems.splice(index, 1);
            }
        },

        selectForPPT(docId) {
            // 取消其他文档的选择
            this.documents.forEach(doc => {
                doc.selectedForPPT = (doc.id === docId);
            });
        },

        duplicateDocument(index) {
            const doc = this.documents[index];
            const newDoc = JSON.parse(JSON.stringify(doc));
            newDoc.id = Date.now();
            newDoc.name = doc.name + ' (副本)';
            newDoc.selectedForPPT = false;
            this.documents.push(newDoc);
        },

        deleteDocument(index) {
            if (confirm('确定要删除这个文档吗？')) {
                const docId = this.documents[index].id;
                this.documents.splice(index, 1);

                // 如果删除的是当前文档，切换到第一个文档
                if (docId === this.currentDocumentId && this.documents.length > 0) {
                    this.currentDocumentId = this.documents[0].id;
                }
            }
        },

        exportDocument(docId) {
            this.pendingExportDocId = docId;
            this.showExportFormatModal = true;
        },

        handleExportFormat(format) {
            this.showExportFormatModal = false;
            const doc = this.documents.find(d => d.id === this.pendingExportDocId);
            if (!doc) return;

            const content = doc.content;
            const filename = doc.name.replace(/\.[^/.]+$/, '') + '.' + format;

            let blob, type;

            switch (format) {
                case 'docx':
                    // 简单的Word文档导出（实际应该使用docx库）
                    blob = new Blob([content], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
                    break;
                case 'pdf':
                    blob = new Blob([content], { type: 'application/pdf' });
                    break;
                case 'md':
                    blob = new Blob([content], { type: 'text/markdown' });
                    break;
                case 'txt':
                default:
                    blob = new Blob([content], { type: 'text/plain' });
                    break;
            }

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
            URL.revokeObjectURL(url);
        },

        getPreviousStageResult() {
            const result = this.projectData?.outlineGeneration;
            return result || null;
        },

        handleNext() {
            // 如果在编辑模式下，检查内容是否真的被修改
            if (this.editMode && this.currentDocument) {
                const currentContent = this.rebuildContent();
                const isModified = currentContent.trim() !== this.currentDocument.content.trim();

                if (isModified) {
                    const confirmed = confirm('您有未保存的编辑内容，是否保存后继续？\n\n点击"确定"保存修改\n点击"取消"放弃修改');
                    if (confirmed) {
                        this.currentDocument.content = currentContent;
                        this.editMode = false;
                    } else {
                        // 不保存，恢复原始内容
                        this.loadDocument(this.currentDocumentId);
                        this.editMode = false;
                    }
                } else {
                    // 内容未修改，直接退出编辑模式
                    this.editMode = false;
                }
            }

            // 传递所有文档和选择信息
            this.$emit('next', {
                detailWritingDocuments: this.documents,
                detailWriting: this.currentDocument?.content || ''
            });
        },

        getFileIcon(type) {
            const icons = {
                'ai': 'fas fa-robot text-blue-500',
                'docx': 'fas fa-file-word text-blue-500',
                'pdf': 'fas fa-file-pdf text-red-500',
                'md': 'fas fa-file-code text-gray-500',
                'txt': 'fas fa-file-alt text-gray-600'
            };
            return icons[type] || 'fas fa-file text-gray-500';
        },

        formatFileSize(bytes) {
            if (!bytes) return '0 B';
            const k = 1024;
            const sizes = ['B', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
        },

        formatMarkdown(text) {
            if (!text) return '';
            return text
                .replace(/^### (.*$)/gim, '<h3>$1</h3>')
                .replace(/^## (.*$)/gim, '<h2>$1</h2>')
                .replace(/^# (.*$)/gim, '<h1>$1</h1>')
                .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
                .replace(/\n/gim, '<br>');
        }
    }
};
