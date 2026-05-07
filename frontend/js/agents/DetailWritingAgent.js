// ==================== 细节撰写Agent ====================
// 负责撰写方案的详细内容

/**
 * 细节撰写Agent
 * 功能：逐章撰写方案的详细内容
 */
class DetailWritingAgent extends BaseAgent {
    constructor() {
        super('细节撰写Agent', '逐章撰写方案的详细内容');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['outline', 'projectData'],
            optionalFields: ['solutionDesign']
        };
    }

    /**
     * 执行细节撰写
     */
    async execute(inputData, context = {}) {
        const { outline, projectData, solutionDesign } = inputData;
        const { progressCallback } = context;

        this.log('info', '开始撰写方案细节');

        // 提取章节
        const chapters = this.extractChapters(outline);
        const totalChapters = chapters.length;
        const fullDocument = [];

        for (let i = 0; i < totalChapters; i++) {
            const chapter = chapters[i];
            const progress = Math.round(((i + 1) / totalChapters) * 100);

            if (progressCallback) {
                progressCallback({
                    step: 'writing',
                    progress: progress,
                    message: `撰写第${i + 1}章：${chapter.title}`,
                    detail: '生成详细内容...'
                });
            }

            this.log('info', `撰写第${i + 1}/${totalChapters}章：${chapter.title}`);

            // 撰写单章内容
            const chapterContent = await this.writeChapter(chapter, projectData, solutionDesign, context);
            fullDocument.push(`# ${chapter.title}\n\n${chapterContent}`);
        }

        if (progressCallback) {
            progressCallback({
                step: 'completed',
                progress: 100,
                message: '方案撰写完成',
                detail: '所有章节已生成'
            });
        }

        this.log('success', `方案细节撰写完成，共 ${totalChapters} 章`);

        return {
            fullDocument: fullDocument.join('\n\n---\n\n'),
            chapters: chapters.length,
            content: fullDocument
        };
    }

    /**
     * 撰写单章内容
     */
    async writeChapter(chapter, projectData, solutionDesign, context) {
        const prompt = `请撰写以下章节的详细内容：

## 章节：${chapter.title}

### 项目背景
项目名称：${projectData.name}
场景类型：${projectData.scenarioType}

### 要求
- 内容详实，专业准确
- 结合${projectData.scenarioType}特点
- 包含具体的技术方案和实施细节
- 字数要求：2000-3000字

### 输出格式
请直接输出该章节的完整内容，使用Markdown格式。`;

        const { rootInstance } = context;
        if (!rootInstance) {
            throw new Error('缺少rootInstance上下文，无法调用AI');
        }

        return await rootInstance.callAI(prompt);
    }

    /**
     * 提取章节
     */
    extractChapters(outline) {
        const chapters = [];
        const lines = outline.split('\n');

        for (const line of lines) {
            const match = line.match(/^第(\d+)章[：:]\s*(.+)/);
            if (match) {
                chapters.push({
                    number: match[1],
                    title: match[2]
                });
            }
        }

        // 如果没有提取到章节，返回默认章节
        if (chapters.length === 0) {
            return [
                { number: '1', title: '项目概述' },
                { number: '2', title: '需求分析' },
                { number: '3', title: '总体设计' },
                { number: '4', title: '系统设计' },
                { number: '5', title: '功能设计' },
                { number: '6', title: '实施计划' }
            ];
        }

        return chapters;
    }
}

// 导出Agent类（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.DetailWritingAgent = DetailWritingAgent;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DetailWritingAgent;
}
