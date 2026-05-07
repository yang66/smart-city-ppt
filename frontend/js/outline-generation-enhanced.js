// ==================== 阶段5: 大纲生成组件（增强版）====================
const StageOutlineGenerationEnhanced = {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">大纲生成</h2>

            <!-- 阶段说明 -->
            <div v-if="!loading && !outlineData" class="space-y-6">
                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-info-circle text-blue-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-blue-800">
                            <p class="font-medium mb-2">大纲生成说明</p>
                            <p>系统将基于方案设计结果，生成6-8章的标准大纲，每章包含3-5个小节。</p>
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
                        点击展开查看方案设计结果
                    </div>
                </div>

                <div class="bg-gray-50 rounded-lg p-6">
                    <h3 class="font-medium text-gray-900 mb-4">生成内容</h3>
                    <ul class="space-y-2 text-sm text-gray-700">
                        <li v-for="item in tasks" :key="item"><i class="fas fa-check text-green-500 mr-2"></i>{{ item }}</li>
                    </ul>
                </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading" class="space-y-4">
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-8">
                    <div class="flex flex-col items-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                        <p class="text-lg font-medium text-gray-900 mb-2">{{ loadingMessage }}</p>
                        <p class="text-sm text-gray-600">AI正在生成方案大纲...</p>
                    </div>
                </div>
            </div>

            <!-- 大纲编辑区域 -->
            <div v-if="outlineData" class="space-y-6">
                <!-- 成功提示 -->
                <div class="bg-green-50 border border-green-200 rounded-md p-4">
                    <div class="flex justify-between items-center">
                        <div class="flex">
                            <i class="fas fa-check-circle text-green-600 mt-0.5 mr-3"></i>
                            <div class="text-sm text-green-800">
                                <p class="font-medium">{{ successMessage }}</p>
                                <p class="text-xs mt-1">共 {{ outlineData.chapters?.length || 0 }} 个章节</p>
                            </div>
                        </div>
                        <button @click="toggleEditMode"
                                class="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                            <i :class="editMode ? 'fas fa-eye' : 'fas fa-edit'" class="mr-1"></i>
                            {{ editMode ? '预览模式' : '编辑模式' }}
                        </button>
                    </div>
                </div>

                <!-- 预览模式 -->
                <div v-if="!editMode" class="bg-gray-50 rounded-lg p-6 max-h-[600px] overflow-y-auto">
                    <div class="markdown-content text-sm" v-html="formatMarkdown(outlineData.markdown)"></div>
                </div>

                <!-- 编辑模式 -->
                <div v-if="editMode" class="bg-white border border-gray-200 rounded-lg p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-medium text-gray-900">
                            <i class="fas fa-sitemap mr-2 text-blue-600"></i>
                            大纲编辑
                        </h3>
                        <div class="flex items-center space-x-2 text-sm text-gray-600">
                            <span><i class="fas fa-info-circle mr-1"></i>删除章节会自动删除其下所有小节并重新编号</span>
                        </div>
                    </div>

                    <div class="space-y-4">
                        <div v-for="(chapter, cIndex) in outlineData.chapters" :key="chapter.id"
                             class="border-2 border-blue-200 rounded-lg overflow-hidden">
                            <!-- 章节标题栏 -->
                            <div class="flex items-center justify-between p-4 bg-blue-50">
                                <div class="flex items-center flex-1">
                                    <i class="fas fa-layer-group text-blue-600 mr-3"></i>
                                    <input v-model="chapter.title"
                                           class="text-lg font-semibold bg-transparent border-none flex-1 focus:outline-none"
                                           placeholder="章节标题">
                                </div>
                                <div class="flex items-center space-x-2">
                                    <button @click="addSection(cIndex)"
                                            class="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700" title="添加小节">
                                        <i class="fas fa-plus mr-1"></i>小节
                                    </button>
                                    <button @click="duplicateChapter(cIndex)"
                                            class="px-2 py-1 text-xs text-purple-600 hover:bg-purple-50 rounded" title="复制章节">
                                        <i class="fas fa-copy"></i>
                                    </button>
                                    <button @click="moveChapter(cIndex, -1)"
                                            :disabled="cIndex === 0"
                                            class="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30">
                                        <i class="fas fa-arrow-up"></i>
                                    </button>
                                    <button @click="moveChapter(cIndex, 1)"
                                            :disabled="cIndex === outlineData.chapters.length - 1"
                                            class="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30">
                                        <i class="fas fa-arrow-down"></i>
                                    </button>
                                    <button @click="deleteChapter(cIndex)"
                                            class="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded" title="删除章节">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>

                            <!-- 小节列表 -->
                            <div class="p-4 bg-white space-y-2">
                                <div v-if="!chapter.sections || chapter.sections.length === 0"
                                     class="text-center py-4 text-gray-400 text-sm">
                                    暂无小节，点击上方"小节"按钮添加
                                </div>

                                <div v-for="(section, sIndex) in chapter.sections" :key="section.id"
                                     class="flex items-center justify-between p-3 bg-gray-50 rounded border hover:shadow-sm transition-all">
                                    <div class="flex items-center flex-1">
                                        <i class="fas fa-file-alt text-gray-400 mr-3"></i>
                                        <span class="text-xs text-gray-500 mr-2">{{ chapter.number }}.{{ section.number }}</span>
                                        <input v-model="section.title"
                                               class="text-sm bg-transparent border-none flex-1 focus:outline-none"
                                               placeholder="小节标题">
                                    </div>
                                    <div class="flex items-center space-x-2">
                                        <button @click="editSectionContent(chapterIndex, sIndex)"
                                                class="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded" title="编辑内容说明">
                                            <i class="fas fa-sticky-note"></i>
                                        </button>
                                        <button @click="moveSection(chapterIndex, sIndex, -1)"
                                                :disabled="sIndex === 0"
                                                class="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30">
                                            <i class="fas fa-arrow-up"></i>
                                        </button>
                                        <button @click="moveSection(chapterIndex, sIndex, 1)"
                                                :disabled="sIndex === chapter.sections.length - 1"
                                                class="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30">
                                            <i class="fas fa-arrow-down"></i>
                                        </button>
                                        <button @click="duplicateSection(chapterIndex, sIndex)"
                                                class="px-2 py-1 text-xs text-purple-600 hover:bg-purple-50 rounded" title="复制小节">
                                            <i class="fas fa-copy"></i>
                                        </button>
                                        <button @click="deleteSection(chapterIndex, sIndex)"
                                                class="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded" title="删除小节">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 添加新章节 -->
                        <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                            <button @click="addChapter"
                                    class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                <i class="fas fa-plus mr-2"></i>添加新章节
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 编辑说明 -->
                <div v-if="editMode" class="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-lightbulb text-yellow-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-yellow-800">
                            <p class="font-medium mb-2">大纲编辑说明</p>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1">
                                <ul class="list-disc list-inside space-y-1">
                                    <li><strong>章节标题</strong>：点击章节标题直接修改</li>
                                    <li><strong>小节标题</strong>：点击小节标题直接修改</li>
                                    <li><strong>添加小节</strong>：点击章节栏的"小节"按钮</li>
                                    <li><strong>添加章节</strong>：点击底部的"添加新章节"按钮</li>
                                </ul>
                                <ul class="list-disc list-inside space-y-1">
                                    <li><strong>调整顺序</strong>：使用上下箭头调整章节/小节顺序</li>
                                    <li><strong>复制功能</strong>：可复制整个章节或单个小节</li>
                                    <li><strong>删除功能</strong>：删除章节会自动删除其下所有小节</li>
                                    <li><strong>自动编号</strong：删除后序号会自动重新编排</li>
                                </ul>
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
                <button v-if="!loading && !outlineData" @click="startGeneration"
                        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <i class="fas fa-play mr-2"></i> 开始生成
                </button>
                <button v-if="outlineData" @click="handleNext"
                        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    确认并继续 <i class="fas fa-arrow-right mr-2"></i>
                </button>
            </div>

            <!-- 内容说明编辑弹窗 -->
            <div v-if="editingSection" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white rounded-lg p-6 max-w-lg w-full mx-4">
                    <h3 class="text-lg font-semibold mb-4">编辑小节说明</h3>
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            {{ editingSection.chapterTitle }} - {{ editingSection.sectionTitle }}
                        </label>
                        <textarea v-model="editingSection.description"
                                  rows="4"
                                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                  placeholder="输入本小节的内容说明、要点或备注..."></textarea>
                    </div>
                    <div class="flex justify-end space-x-2">
                        <button @click="closeSectionEditor"
                                class="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                            取消
                        </button>
                        <button @click="saveSectionDescription"
                                class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                            保存
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
    props: {
        title: { type: String, default: '大纲生成' },
        description: { type: String, default: '智能体将生成方案大纲' },
        loadingMessage: { type: String, default: '正在生成大纲...' },
        successMessage: { type: String, default: '生成完成' },
        tasks: { type: Array, default: () => [
            '生成6-8章节框架',
            '每章设计3-5个小节',
            '提取核心要点'
        ]},
        projectData: { type: Object, required: true },
        stageName: { type: String, default: 'outlineGeneration' }
    },
    inject: ['executeStage'],
    data() {
        return {
            loading: false,
            editMode: false,
            showPreviousResult: false,
            outlineData: null,
            editingSection: null
        };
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
        }
    },
    methods: {
        restoreHistory() {
            const historyData = this.projectData?.outlineGenerationData;
            if (historyData) {
                this.outlineData = historyData;
                console.log('已恢复大纲生成的历史数据');
            }
        },

        async startGeneration() {
            this.loading = true;
            try {
                const result = await this.executeStage(this.stageName, this.projectData);
                this.parseOutline(result);
            } catch (error) {
                alert('执行失败：' + error.message);
            } finally {
                this.loading = false;
            }
        },

        parseOutline(markdown) {
            if (!markdown) {
                this.outlineData = { chapters: [], markdown: '' };
                return;
            }

            const lines = markdown.split('\n');
            const chapters = [];
            let currentChapter = null;
            let sectionId = 0;
            let chapterId = 0;

            console.log('开始解析大纲，总行数:', markdown.split('\n').length);

            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                const trimmedLine = line.trim();

                // 跳过空行
                if (!trimmedLine) continue;

                // 匹配Markdown标题
                const headerMatch = trimmedLine.match(/^(#{1,3})\s+(.*)/);

                if (headerMatch) {
                    const level = headerMatch[1].length;
                    const fullTitle = headerMatch[2].trim();

                    console.log(`发现Markdown标题 [${level}级]: ${fullTitle}`);

                    if (level === 1 || level === 2) {
                        // 章节标题 (# 或 ##)
                        if (currentChapter) {
                            chapters.push(currentChapter);
                            console.log(`  -> 保存章节 "${currentChapter.title}", 小节数: ${currentChapter.sections.length}`);
                        }

                        // 提取纯标题（去掉"第X章"前缀）
                        const pureTitle = fullTitle.replace(/^[第\d]+[章节章\s]+/, '');

                        currentChapter = {
                            id: ++chapterId,
                            title: pureTitle,
                            fullTitle: fullTitle,
                            number: chapterId,
                            sections: []
                        };
                        sectionId = 0;

                    } else if (level === 3 && currentChapter) {
                        // 小节标题 (###)
                        // 提取纯标题（去掉"X.Y "前缀）
                        const pureTitle = fullTitle.replace(/^\d+\.\d+\s*/, '');

                        currentChapter.sections.push({
                            id: ++sectionId,
                            title: pureTitle,
                            fullTitle: fullTitle,
                            number: sectionId,
                            description: ''
                        });
                        console.log(`  -> 添加小节 "${pureTitle}"`);
                    }
                }
                // 匹配带编号的小节格式（例如："1.1 建设背景"）
                else if (currentChapter && trimmedLine.match(/^\d+\.\d+\s+.+/)) {
                    const pureTitle = trimmedLine.replace(/^\d+\.\d+\s*/, '');
                    currentChapter.sections.push({
                        id: ++sectionId,
                        title: pureTitle,
                        fullTitle: trimmedLine,
                        number: sectionId,
                        description: ''
                    });
                    console.log(`  -> 发现编号小节 "${pureTitle}"`);
                }
            }

            // 保存最后一个章节
            if (currentChapter) {
                chapters.push(currentChapter);
                console.log(`保存最后章节 "${currentChapter.title}", 小节数: ${currentChapter.sections.length}`);
            }

            console.log(`解析完成！总章节数: ${chapters.length}`);
            chapters.forEach((ch, idx) => {
                console.log(`  章节${idx+1}: "${ch.title}" - ${ch.sections.length}个小节`);
            });

            this.outlineData = {
                chapters: chapters,
                markdown: markdown
            };
        },

        rebuildMarkdown() {
            if (!this.outlineData || !this.outlineData.chapters) return '';

            let markdown = '';

            this.outlineData.chapters.forEach((chapter, cIndex) => {
                // 章节标题：使用"第X章 标题"格式
                markdown += `## 第${chapter.number}章 ${chapter.title}\n\n`;

                if (chapter.sections && chapter.sections.length > 0) {
                    chapter.sections.forEach((section, sIndex) => {
                        // 小节标题：使用"X.Y 标题"格式
                        markdown += `### ${chapter.number}.${section.number} ${section.title}\n\n`;

                        // 如果有描述内容
                        if (section.description && section.description.trim()) {
                            markdown += `${section.description}\n\n`;
                        }
                    });
                }
            });

            console.log('重建markdown完成，章节数:', this.outlineData.chapters.length);
            return markdown;
        },

        addChapter() {
            const newChapter = {
                id: Date.now(),
                title: '新章节',
                number: this.outlineData.chapters.length + 1,
                sections: []
            };
            this.outlineData.chapters.push(newChapter);
            this.renumberAll();
        },

        addSection(chapterIndex) {
            const chapter = this.outlineData.chapters[chapterIndex];
            const newSection = {
                id: Date.now(),
                title: '新小节',
                number: (chapter.sections?.length || 0) + 1,
                description: ''
            };
            if (!chapter.sections) {
                chapter.sections = [];
            }
            chapter.sections.push(newSection);
        },

        deleteChapter(chapterIndex) {
            if (confirm(`确定要删除"第${this.outlineData.chapters[chapterIndex].number}章 ${this.outlineData.chapters[chapterIndex].title}"及其所有小节吗？`)) {
                this.outlineData.chapters.splice(chapterIndex, 1);
                this.renumberAll();
            }
        },

        duplicateChapter(chapterIndex) {
            const chapter = this.outlineData.chapters[chapterIndex];
            const newChapter = JSON.parse(JSON.stringify(chapter));
            newChapter.id = Date.now();
            newChapter.title = chapter.title + ' (副本)';
            newChapter.sections = chapter.sections ? chapter.sections.map(s => ({
                ...s,
                id: Date.now() + Math.random()
            })) : [];

            this.outlineData.chapters.splice(chapterIndex + 1, 0, newChapter);
            this.renumberAll();
        },

        moveChapter(chapterIndex, direction) {
            const newIndex = chapterIndex + direction;
            if (newIndex < 0 || newIndex >= this.outlineData.chapters.length) return;

            const temp = this.outlineData.chapters[chapterIndex];
            this.outlineData.chapters[chapterIndex] = this.outlineData.chapters[newIndex];
            this.outlineData.chapters[newIndex] = temp;

            this.renumberAll();
        },

        deleteSection(chapterIndex, sectionIndex) {
            const chapter = this.outlineData.chapters[chapterIndex];
            if (confirm(`确定要删除"${chapter.number}.${chapter.sections[sectionIndex].number} ${chapter.sections[sectionIndex].title}"吗？`)) {
                chapter.sections.splice(sectionIndex, 1);
                this.renumberSections(chapterIndex);
            }
        },

        duplicateSection(chapterIndex, sectionIndex) {
            const chapter = this.outlineData.chapters[chapterIndex];
            const section = chapter.sections[sectionIndex];
            const newSection = JSON.parse(JSON.stringify(section));
            newSection.id = Date.now();
            newSection.title = section.title + ' (副本)';

            chapter.sections.splice(sectionIndex + 1, 0, newSection);
            this.renumberSections(chapterIndex);
        },

        moveSection(chapterIndex, sectionIndex, direction) {
            const chapter = this.outlineData.chapters[chapterIndex];
            const newIndex = sectionIndex + direction;
            if (newIndex < 0 || newIndex >= chapter.sections.length) return;

            const temp = chapter.sections[sectionIndex];
            chapter.sections[sectionIndex] = chapter.sections[newIndex];
            chapter.sections[newIndex] = temp;

            // 重新编号该章节的小节
            this.renumberSections(chapterIndex);
        },

        editSectionContent(chapterIndex, sectionIndex) {
            const chapter = this.outlineData.chapters[chapterIndex];
            const section = chapter.sections[sectionIndex];

            this.editingSection = {
                chapterIndex: chapterIndex,
                sectionIndex: sectionIndex,
                chapterTitle: chapter.title,
                sectionTitle: section.title,
                description: section.description || ''
            };
        },

        closeSectionEditor() {
            this.editingSection = null;
        },

        saveSectionDescription() {
            if (this.editingSection) {
                const { chapterIndex, sectionIndex, description } = this.editingSection;
                this.outlineData.chapters[chapterIndex].sections[sectionIndex].description = description;
                this.closeSectionEditor();
            }
        },

        renumberAll() {
            // 重新编号所有章节和小节
            this.outlineData.chapters.forEach((chapter, cIndex) => {
                chapter.number = cIndex + 1;
                if (chapter.sections) {
                    this.renumberSections(cIndex);
                }
            });
        },

        renumberSections(chapterIndex) {
            const chapter = this.outlineData.chapters[chapterIndex];
            if (!chapter.sections) return;

            chapter.sections.forEach((section, sIndex) => {
                section.number = sIndex + 1;
            });
        },

        toggleEditMode() {
            if (this.editMode) {
                // 退出编辑模式时，重新生成markdown
                this.outlineData.markdown = this.rebuildMarkdown();
            }
            this.editMode = !this.editMode;
        },

        getPreviousStageResult() {
            const result = this.projectData?.solutionDesign;
            return result || null;
        },

        handleNext() {
            // 如果在编辑模式下，重新生成markdown
            if (this.editMode) {
                this.outlineData.markdown = this.rebuildMarkdown();
                this.editMode = false;
            }

            this.$emit('next', {
                outlineGeneration: this.outlineData.markdown,
                outlineGenerationData: this.outlineData
            });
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
