// ==================== 大纲生成Agent ====================
// 负责生成方案文档大纲

/**
 * 大纲生成Agent
 * 功能：生成6-8章的方案文档大纲
 */
class OutlineGenerationAgent extends BaseAgent {
    constructor() {
        super('大纲生成Agent', '生成6-8章的方案文档大纲');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['projectData', 'requirementAnalysis', 'solutionDesign'],
            optionalFields: []
        };
    }

    /**
     * 执行大纲生成
     */
    async execute(inputData, context = {}) {
        const { projectData, requirementAnalysis, solutionDesign } = inputData;
        const { progressCallback } = context;

        this.log('info', '开始生成方案大纲');

        if (progressCallback) {
            progressCallback({
                step: 'generating',
                progress: 50,
                message: '生成方案大纲',
                detail: '创建6-8章结构...'
            });
        }

        const prompt = this.buildOutlinePrompt(projectData, requirementAnalysis, solutionDesign);
        const { rootInstance } = context;

        if (!rootInstance) {
            throw new Error('缺少rootInstance上下文，无法调用AI');
        }

        const result = await rootInstance.callAI(prompt);

        if (progressCallback) {
            progressCallback({
                step: 'completed',
                progress: 100,
                message: '大纲生成完成',
                detail: '方案大纲已生成'
            });
        }

        this.log('success', '大纲生成完成');

        return {
            outline: result,
            chapters: this.extractChapters(result)
        };
    }

    /**
     * 构建大纲提示词
     */
    buildOutlinePrompt(projectData, requirementAnalysis, solutionDesign) {
        return `基于以下信息，生成完整的智慧城市方案文档大纲：

## 项目信息
项目名称：${projectData.name}
场景类型：${projectData.scenarioType}

## 前期成果
已完成需求分析和方案设计，现在需要生成详细的方案文档大纲。

请生成6-8章的完整大纲，每章包含3-5个小节：

### 标准大纲结构
**第一章：项目概述**
1.1 项目背景
1.2 建设目标
1.3 建设范围
1.4 建设原则

**第二章：需求分析**
2.1 业务需求
2.2 用户需求
2.3 技术需求
2.4 数据需求

**第三章：总体设计**
3.1 设计原则
3.2 总体架构
3.3 技术路线
3.4 关键技术

**第四章：系统设计**
4.1 感知层设计
4.2 网络层设计
4.3 数据层设计
4.4 平台层设计
4.5 应用层设计

**第五章：功能设计**
5.1 应用系统1
5.2 应用系统2
5.3 应用系统3
5.4 综合管理

**第六章：实施计划**
6.1 建设阶段
6.2 进度计划
6.3 资源配置
6.4 风险管理

**第七章：运维保障**
7.1 运维体系
7.2 安全保障
7.3 培训计划
7.4 持续优化

**第八章：预期效果**
8.1 业务效果
8.2 经济效益
8.3 社会效益

请根据${projectData.scenarioType}的特点，调整和细化大纲内容，确保：
1. 章节结构完整
2. 逻辑清晰
3. 覆盖全面
4. 可操作性强`;
    }

    /**
     * 提取章节信息
     */
    extractChapters(outline) {
        const chapters = [];
        const lines = outline.split('\n');
        let currentChapter = null;

        for (const line of lines) {
            const chapterMatch = line.match(/^第(\d+)章[：:]\s*(.+)/);
            if (chapterMatch) {
                if (currentChapter) {
                    chapters.push(currentChapter);
                }
                currentChapter = {
                    number: chapterMatch[1],
                    title: chapterMatch[2],
                    sections: []
                };
            } else if (currentChapter && line.match(/^\d+\.\d+/)) {
                currentChapter.sections.push(line.trim());
            }
        }

        if (currentChapter) {
            chapters.push(currentChapter);
        }

        return chapters;
    }
}

// 导出Agent类（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.OutlineGenerationAgent = OutlineGenerationAgent;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OutlineGenerationAgent;
}
