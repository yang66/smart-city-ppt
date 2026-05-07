// ==================== 阶段2: 资料收集组件（增强版）====================
const StageDataCollectionEnhanced = {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">资料收集</h2>

            <div class="space-y-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        上传项目资料（可选）
                    </label>
                    <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors"
                         @drop.prevent="handleDrop"
                         @dragover.prevent>
                        <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600 mb-2">拖拽文件到此处</p>
                        <p class="text-sm text-gray-500">支持 PDF、Word (.docx)、Excel (.xlsx)、TXT、MD 等格式</p>
                        <input type="file" ref="fileInput" multiple class="hidden" @change="handleFileSelect">
                        <button @click="$refs.fileInput.click()"
                                class="mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
                            选择文件
                        </button>
                    </div>
                </div>

                <div v-if="localData.files.length > 0" class="space-y-4">
                    <h3 class="text-sm font-medium text-gray-700">已上传文件 ({{ localData.files.length }}个)</h3>

                    <div v-for="(file, index) in localData.files" :key="index"
                         class="bg-white border border-gray-200 rounded-lg p-4">
                        <div class="flex items-start justify-between mb-3">
                            <div class="flex items-center">
                                <i :class="getFileIcon(file.type)" class="text-2xl mr-3"></i>
                                <div>
                                    <p class="text-sm font-medium text-gray-900">{{ file.name }}</p>
                                    <p class="text-xs text-gray-500">
                                        {{ formatFileSize(file.size) }}
                                        <span v-if="file.lastModified" class="ml-2">
                                            · {{ formatDate(file.lastModified) }}
                                        </span>
                                    </p>
                                </div>
                            </div>
                            <div class="flex items-center space-x-2">
                                <span v-if="file.analyzed" class="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-md">
                                    <i class="fas fa-check mr-1"></i>已分析
                                </span>
                                <span v-else-if="file.analyzing" class="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-md">
                                    <i class="fas fa-spinner fa-spin mr-1"></i>分析中
                                </span>
                                <span v-else class="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-md">
                                    未分析
                                </span>
                                <button @click="removeFile(index)" class="text-red-500 hover:text-red-700 p-1">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>

                        <!-- 文件分析部分 -->
                        <div class="mt-3 pt-3 border-t border-gray-200">
                            <div class="flex items-center justify-between mb-2">
                                <h4 class="text-sm font-medium text-gray-700">
                                    <i class="fas fa-search mr-1"></i>文件分析
                                </h4>
                                <div class="space-x-2">
                                    <button v-if="!file.analyzing && !file.analyzed"
                                            @click="analyzeFile(index)"
                                            class="text-xs px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                        <i class="fas fa-magic mr-1"></i>AI分析
                                    </button>
                                    <button v-if="file.analyzed"
                                            @click="editAnalysis(index)"
                                            class="text-xs px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
                                        <i class="fas fa-edit mr-1"></i>编辑
                                    </button>
                                    <button v-if="file.showAnalysis || file.analyzed"
                                            @click="toggleAnalysis(index)"
                                            class="text-xs px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
                                        {{ file.showAnalysis ? '收起' : '展开' }}
                                    </button>
                                </div>
                            </div>

                            <!-- 分析结果显示/编辑 -->
                            <div v-if="file.showAnalysis || file.editing" class="mt-2">
                                <div v-if="file.editing" class="space-y-2">
                                    <textarea v-model="file.analysisResult"
                                              rows="6"
                                              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                              placeholder="在此输入或编辑文件分析结果..."></textarea>
                                    <div class="flex justify-end space-x-2">
                                        <button @click="cancelEdit(index)"
                                                class="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                                            取消
                                        </button>
                                        <button @click="saveAnalysis(index)"
                                                class="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                            保存
                                        </button>
                                    </div>
                                </div>
                                <div v-else class="bg-blue-50 rounded-md p-3">
                                    <div v-if="file.analysisResult" class="text-sm text-gray-700 whitespace-pre-wrap max-h-64 overflow-y-auto">{{ file.analysisResult }}</div>
                                    <div v-else class="text-sm text-gray-500">暂无分析结果，点击"AI分析"开始分析</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 批量操作 -->
                <div v-if="localData.files.length > 0" class="bg-gray-50 rounded-lg p-4">
                    <h3 class="text-sm font-medium text-gray-700 mb-3">批量操作</h3>
                    <div class="flex flex-wrap gap-2">
                        <button @click="analyzeAllFiles"
                                :disabled="!hasUnanalyzedFiles"
                                class="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed">
                            <i class="fas fa-magic mr-2"></i>AI分析全部
                        </button>
                        <button @click="expandAllAnalyses"
                                class="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300">
                            <i class="fas fa-expand-alt mr-2"></i>展开全部
                        </button>
                        <button @click="collapseAllAnalyses"
                                class="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300">
                            <i class="fas fa-compress-alt mr-2"></i>收起全部
                        </button>
                    </div>
                </div>

                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-info-circle text-blue-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-blue-800">
                            <p class="font-medium mb-2">✨ 智能文件分析</p>
                            <div class="space-y-2">
                                <div>
                                    <p class="font-medium text-blue-900">支持的文件格式：</p>
                                    <ul class="list-disc list-inside space-y-1 mt-1">
                                        <li><strong>PDF</strong> - 文本型PDF（不支持扫描版）</li>
                                        <li><strong>Word</strong> - 仅支持.docx格式（不支持旧版.doc）</li>
                                        <li><strong>Excel</strong> - 支持.xlsx和.xls格式</li>
                                        <li><strong>文本</strong> - .txt, .md, .json, .csv等</li>
                                    </ul>
                                </div>
                                <div class="bg-blue-100 rounded p-2 mt-2">
                                    <p class="text-xs text-blue-900">⚠️ 注意事项：</p>
                                    <ul class="list-disc list-inside text-xs mt-1 space-y-1">
                                        <li>PDF文件需包含可提取的文本（非图片）</li>
                                        <li>Word文件必须是.docx格式（.doc需先转换）</li>
                                        <li>文件大小建议不超过10MB</li>
                                    </ul>
                                </div>
                                <p class="mt-2 text-xs">💡 点击"AI分析"即可自动提取文档内容并调用您的智能体分析</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="mt-8 flex justify-between">
                <button @click="$emit('back')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                    <i class="fas fa-arrow-left mr-2"></i> 上一步
                </button>
                <div class="space-x-3">
                    <button @click="handleSkip" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                        跳过
                    </button>
                    <button @click="handleNext" class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        下一步 <i class="fas fa-arrow-right mr-2"></i>
                    </button>
                </div>
            </div>
        </div>
    `,
    props: ['projectData'],
    inject: ['rootInstance'],
    data() {
        return {
            localData: {
                files: []
            },
            analyzingCount: 0
        };
    },
    computed: {
        hasUnanalyzedFiles() {
            return this.localData.files.some(f => !f.analyzed && !f.analyzing);
        }
    },
    mounted() {
        // 初始化文件数据
        this.loadFilesFromProjectData();
    },
    watch: {
        // 监听projectData变化（用于后退恢复）
        'projectData.files': {
            handler(newFiles) {
                if (newFiles && newFiles.length > 0) {
                    console.log('检测到文件数据变化，重新加载:', newFiles.length);
                    this.loadFilesFromProjectData();
                }
            },
            deep: true
        }
    },
    methods: {
        loadFilesFromProjectData() {
            if (this.projectData?.files && this.projectData.files.length > 0) {
                console.log('从projectData恢复文件，数量:', this.projectData.files.length);

                // 深拷贝文件数据，避免直接引用
                this.localData.files = this.projectData.files.map(f => {
                    // 创建新的文件对象，确保所有属性都存在
                    return {
                        name: f.name || '未知文件',
                        size: f.size || 0,
                        type: f.type || 'application/octet-stream',
                        analyzed: f.analyzed || false,
                        analyzing: false,
                        analysisResult: f.analysisResult || '',
                        showAnalysis: false,
                        editing: false,
                        lastModified: f.lastModified || null,
                        uploadTime: f.uploadTime || null,
                        // 保留原始文件对象的引用（如果有）
                        _originalFile: f._originalFile || f
                    };
                });

                // 按时间排序
                this.sortFilesByTime();

                console.log('文件恢复完成，当前文件数:', this.localData.files.length);
            } else {
                console.log('projectData中没有文件');
                this.localData.files = [];
            }
        },

        handleDrop(e) {
            const files = Array.from(e.dataTransfer.files);
            this.addFiles(files);
        },
        handleFileSelect(e) {
            const files = Array.from(e.target.files);
            this.addFiles(files);
        },
        addFiles(files) {
            const enhancedFiles = files.map(file => ({
                _originalFile: file,  // 保存原始File对象
                file: file,
                name: file.name,
                size: file.size,
                type: file.type || this.getMimeType(file.name),
                analyzed: false,
                analyzing: false,
                analysisResult: '',
                showAnalysis: false,
                editing: false,
                // 获取文件时间信息
                lastModified: file.lastModified ? new Date(file.lastModified).toISOString() : new Date().toISOString(),
                uploadTime: new Date().toISOString()
            }));
            this.localData.files.push(...enhancedFiles);

            // 按最后修改时间排序（最新的在前）
            this.sortFilesByTime();

            console.log('添加文件完成，当前总数:', this.localData.files.length);
        },

        sortFilesByTime() {
            this.localData.files.sort((a, b) => {
                const timeA = new Date(a.lastModified || a.uploadTime).getTime();
                const timeB = new Date(b.lastModified || b.uploadTime).getTime();
                return timeB - timeA; // 降序，最新的在前
            });
            console.log('文件按时间排序完成');
        },
        getMimeType(filename) {
            const ext = filename.split('.').pop().toLowerCase();
            const mimeTypes = {
                'txt': 'text/plain',
                'md': 'text/markdown',
                'pdf': 'application/pdf',
                'doc': 'application/msword',
                'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'xls': 'application/vnd.ms-excel',
                'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            };
            return mimeTypes[ext] || 'application/octet-stream';
        },
        removeFile(index) {
            if (confirm('确定要删除这个文件吗？')) {
                this.localData.files.splice(index, 1);
            }
        },
        async analyzeFile(index) {
            const fileData = this.localData.files[index];

            // 检查文件是否存在
            const fileToRead = fileData._originalFile || fileData.file;
            if (!fileToRead) {
                alert(`文件"${fileData.name}"不可用。请重新上传该文件。`);
                return;
            }

            fileData.analyzing = true;

            try {
                let content = '';
                const filename = fileData.name.toLowerCase();

                console.log(`开始分析文件: ${filename}, 原始文件存在: ${!!fileData._originalFile}`);

                // 根据文件类型选择读取方法
                if (filename.endsWith('.pdf')) {
                    content = await this.readPDFFile(fileToRead);
                } else if (filename.endsWith('.docx') || filename.endsWith('.doc')) {
                    content = await this.readWordFile(fileToRead);
                } else if (filename.endsWith('.xlsx') || filename.endsWith('.xls')) {
                    content = await this.readExcelFile(fileToRead);
                } else {
                    // 文本文件
                    content = await this.readFileContent(fileToRead);
                }

                if (!content || content.trim().length === 0) {
                    throw new Error('文件内容为空');
                }

                // 调用AI分析
                const analysis = await this.callAIForAnalysis(fileData.name, content);
                fileData.analysisResult = analysis;
                fileData.analyzed = true;
                fileData.analyzing = false;
                fileData.showAnalysis = true;

                console.log(`文件 "${filename}" 分析完成`);

            } catch (error) {
                console.error('分析失败:', error);
                alert(`文件分析失败: ${error.message}\n\n请手动输入分析结果。`);
                fileData.analyzing = false;
                fileData.editing = true;
                fileData.showAnalysis = true;
                fileData.analysisResult = `【${fileData.name}】\n\n⚠️ 自动分析失败\n\n请手动分析此文件并在此输入分析结果。\n\n建议包含以下内容：\n1. 文档标题和主题\n2. 关键信息提取\n3. 与项目相关的重要数据\n4. 需求和约束条件\n5. 其他重要信息\n\n错误信息：${error.message}`;
            }
        },

        // 读取PDF文件
        async readPDFFile(file) {
            try {
                const arrayBuffer = await file.arrayBuffer();

                // 验证PDF文件（检查文件头）
                const header = new Uint8Array(arrayBuffer.slice(0, 4));
                const pdfSignature = '%PDF';
                let isValidPDF = true;

                for (let i = 0; i < 4; i++) {
                    if (String.fromCharCode(header[i]) !== pdfSignature[i]) {
                        isValidPDF = false;
                        break;
                    }
                }

                if (!isValidPDF) {
                    throw new Error('文件不是有效的PDF格式。请确认文件未损坏且为标准PDF格式。');
                }

                // 加载PDF文档
                const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                const pdf = await loadingTask.promise;

                let fullText = '';
                const totalPages = pdf.numPages;

                // 限制最大页数（避免过大的文件）
                if (totalPages > 100) {
                    throw new Error(`PDF文件过大（${totalPages}页），仅支持100页以下的文档`);
                }

                // 读取所有页面
                for (let i = 1; i <= totalPages; i++) {
                    try {
                        const page = await pdf.getPage(i);
                        const textContent = await page.getTextContent();
                        const pageText = textContent.items.map(item => item.str).join(' ');
                        fullText += `\n--- 第 ${i} 页 ---\n${pageText}\n`;
                    } catch (pageError) {
                        console.warn(`读取第${i}页失败:`, pageError);
                        fullText += `\n--- 第 ${i} 页 ---\n[读取失败]\n`;
                    }
                }

                const finalText = fullText.trim();

                if (!finalText || finalText.length < 10) {
                    throw new Error('PDF文件内容为空或无法提取文本。可能是扫描版PDF或图片PDF，不包含可提取的文本。');
                }

                return finalText;

            } catch (error) {
                console.error('PDF读取错误:', error);

                if (error.message.includes('Invalid PDF structure')) {
                    throw new Error('PDF文件结构无效或已损坏。请尝试重新保存PDF文件。');
                } else if (error.message.includes('password')) {
                    throw new Error('PDF文件受密码保护，暂不支持加密PDF。请先移除密码保护。');
                } else if (error.name === 'UnexpectedResponseException') {
                    throw new Error('无法解析PDF文件。请确认文件格式正确且未损坏。');
                } else {
                    throw error;
                }
            }
        },

        // 读取Word文件
        async readWordFile(file) {
            try {
                const arrayBuffer = await file.arrayBuffer();
                const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });

                // 检查是否有消息（可能是警告）
                if (result.messages && result.messages.length > 0) {
                    console.warn('Word文件解析警告:', result.messages);
                }

                const text = result.value.trim();

                if (!text || text.length < 5) {
                    throw new Error('Word文件内容为空或无法提取文本。');
                }

                return text;

            } catch (error) {
                console.error('Word读取错误:', error);

                // 检查文件扩展名
                const filename = file.name.toLowerCase();

                if (filename.endsWith('.doc')) {
                    throw new Error('不支持旧的.doc格式（Word 97-2003）。请将文件转换为.docx格式（Word 2007+）。\n\n转换方法：\n1. 用Word打开.doc文件\n2. 选择"另存为"\n3. 保存为.docx格式');
                } else if (error.message.includes('not a valid .docx file')) {
                    throw new Error('文件不是有效的.docx格式。请确认文件格式正确且未损坏。');
                } else if (error.message.includes('corrupt')) {
                    throw new Error('Word文件已损坏。请尝试重新保存文件。');
                } else {
                    throw error;
                }
            }
        },

        // 读取Excel文件
        async readExcelFile(file) {
            const arrayBuffer = await file.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            let fullText = '';

            workbook.SheetNames.forEach((sheetName, index) => {
                const worksheet = workbook.Sheets[sheetName];
                const sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                fullText += `\n--- 工作表 ${index + 1}: ${sheetName} ---\n`;
                sheetData.forEach(row => {
                    fullText += row.join('\t') + '\n';
                });
            });

            return fullText.trim();
        },
        readFileContent(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = (e) => reject(new Error('文件读取失败'));
                reader.readAsText(file);
            });
        },
        async callAIForAnalysis(filename, content) {
            // 从localStorage获取API配置
            const apiProvider = localStorage.getItem('api_provider') || 'glm';
            const apiKey = localStorage.getItem('api_key') || '';
            const apiBaseUrl = localStorage.getItem('api_base_url');
            const apiModel = localStorage.getItem('api_model') || 'glm-4-flash';

            if (!apiKey) {
                throw new Error('请先配置API密钥（在设置中）');
            }

            // 限制内容长度（避免超过token限制）
            const maxLength = 10000;
            const truncatedContent = content.length > maxLength
                ? content.substring(0, maxLength) + '\n\n... (内容过长，已截断)'
                : content;

            const prompt = `请分析以下项目资料文件，提取重要信息：

文件名：${filename}

文件内容：
${truncatedContent}

请按照以下格式输出分析结果：

## 文件基本信息
- 文件主题：
- 文档类型：

## 关键信息提取
1.
2.
3.

## 项目相关信息
- 需求和目标：
- 技术要点：
- 约束条件：
- 其他重要信息：

## 与项目的关联性
简要说明该文件与当前项目的关联程度和重要性。`;

            // 文件分析功能：直接调用API（不通过后端队列）
            // 原因：文件分析是顺序执行，自然间隔足够，直接调用更快
            const messages = [{ role: 'user', content: prompt }];
            const config = {
                provider: apiProvider,
                apiKey: apiKey,
                baseUrl: apiBaseUrl,
                model: apiModel
            };

            // 使用UnifiedAPI直接调用
            const result = await UnifiedAPI.call(messages, config);
            return result;
        },
        getRootInstance() {
            // 通过inject获取根实例
            return this.rootInstance;
        },
        editAnalysis(index) {
            const fileData = this.localData.files[index];
            fileData.editing = true;
            fileData.showAnalysis = true;
        },
        saveAnalysis(index) {
            const fileData = this.localData.files[index];
            fileData.editing = false;
            fileData.analyzed = true;
        },
        cancelEdit(index) {
            const fileData = this.localData.files[index];
            fileData.editing = false;
            if (!fileData.analyzed) {
                fileData.showAnalysis = false;
            }
        },
        toggleAnalysis(index) {
            this.localData.files[index].showAnalysis = !this.localData.files[index].showAnalysis;
        },
        async analyzeAllFiles() {
            // 检查文件列表
            if (!this.localData.files || this.localData.files.length === 0) {
                alert('没有可分析的文件。请先上传文件。');
                return;
            }

            // 检查是否有需要分析的文件
            const needsAnalysis = this.localData.files.filter(f => !f.analyzed && !f.analyzing);
            if (needsAnalysis.length === 0) {
                alert('所有文件都已分析完成。');
                return;
            }

            console.log(`开始分析 ${needsAnalysis.length} 个文件`);

            for (let i = 0; i < this.localData.files.length; i++) {
                if (!this.localData.files[i].analyzed && !this.localData.files[i].analyzing) {
                    await this.analyzeFile(i);
                    // 不再需要等待，后端队列会自动控制请求间隔（10秒）
                }
            }

            console.log('所有文件分析完成');
        },
        expandAllAnalyses() {
            this.localData.files.forEach(f => {
                if (f.analyzed || f.analysisResult) {
                    f.showAnalysis = true;
                }
            });
        },
        collapseAllAnalyses() {
            this.localData.files.forEach(f => {
                f.showAnalysis = false;
            });
        },
        handleSkip() {
            this.$emit('next', { files: [] });
        },
        handleNext() {
            // 准备要传递的文件数据，保留原始文件对象引用
            const filesData = this.localData.files.map(f => ({
                name: f.name,
                size: f.size,
                type: f.type,
                analysisResult: f.analysisResult || '',
                analyzed: f.analyzed,
                lastModified: f.lastModified,
                uploadTime: f.uploadTime,
                // 保留原始File对象的引用，以便后退时能重新读取
                _originalFile: f._originalFile || f
            }));

            console.log('资料收集完成，传递文件数据:', filesData.length);

            this.$emit('next', { files: filesData });
        },
        getFileIcon(type) {
            if (type.includes('pdf')) return 'fas fa-file-pdf text-red-500';
            if (type.includes('word') || type.includes('document')) return 'fas fa-file-word text-blue-500';
            if (type.includes('excel') || type.includes('sheet') || type.includes('spreadsheet')) return 'fas fa-file-excel text-green-500';
            if (type.includes('text') || type.includes('markdown')) return 'fas fa-file-alt text-gray-600';
            return 'fas fa-file text-gray-500';
        },
        formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
        },

        formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

            if (diffDays === 0) {
                // 今天，显示时间
                return '今天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
            } else if (diffDays === 1) {
                return '昨天';
            } else if (diffDays < 7) {
                return `${diffDays}天前`;
            } else {
                return date.toLocaleDateString('zh-CN');
            }
        }
    }
};
