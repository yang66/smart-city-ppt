// ==================== PPT生成Agent ====================
// 负责生成演示文稿内容

/**
 * PPT生成Agent
 * 功能：生成10-15页的PPT内容结构
 */
class PPTGenerationAgent extends BaseAgent {
    constructor() {
        super('PPT生成Agent', '生成10-15页的演示文稿内容结构');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['fullDocument', 'projectData'],
            optionalFields: ['outline']
        };
    }

    /**
     * 执行PPT生成
     */
    async execute(inputData, context = {}) {
        const { fullDocument, projectData, outline } = inputData;
        const { progressCallback } = context;

        this.log('info', '开始生成PPT内容');

        if (progressCallback) {
            progressCallback({
                step: 'generating',
                progress: 50,
                message: '生成PPT结构',
                detail: '创建10-15页演示内容...'
            });
        }

        const prompt = this.buildPPTPrompt(fullDocument, projectData);
        const { rootInstance } = context;

        if (!rootInstance) {
            throw new Error('缺少rootInstance上下文，无法调用AI');
        }

        const result = await rootInstance.callAI(prompt);

        if (progressCallback) {
            progressCallback({
                step: 'completed',
                progress: 100,
                message: 'PPT内容生成完成',
                detail: '演示文稿结构已创建'
            });
        }

        this.log('success', 'PPT内容生成完成');

        return {
            pptContent: result,
            slides: this.extractSlides(result)
        };
    }

    /**
     * 构建PPT提示词
     */
    buildPPTPrompt(fullDocument, projectData) {
        return `基于以下方案文档，生成10-15页的PPT内容结构：

## 项目信息
项目名称：${projectData.name}
场景类型：${projectData.scenarioType}

## 方案文档摘要
${fullDocument.substring(0, 5000)}...

## PPT结构要求
请按以下结构生成PPT内容：

**第1页：封面**
- 项目名称
- 方案主题
- 日期

**第2页：目录**
- 展示主要内容章节

**第3页：项目背景**
- 项目概述
- 建设目标
- 建设意义

**第4页：需求分析**
- 业务需求
- 用户需求
- 核心痛点

**第5页：总体架构**
- 5层架构图
- 技术路线
- 关键技术

**第6页：感知层设计**
- 设备接入
- 数据采集
- 边缘计算

**第7页：数据中台**
- 数据治理
- 数据服务
- 数据应用

**第8页：应用系统（一）**
- 核心应用1
- 核心应用2

**第9页：应用系统（二）**
- 核心应用3
- 综合管理

**第10页：实施计划**
- 建设阶段
- 进度安排
- 里程碑

**第11页：预期效果**
- 业务效果
- 经济效益
- 社会效益

**第12页：成功案例**
- 类似案例
- 经验借鉴

**第13页：团队实力**
- 技术团队
- 实施经验
- 资质认证

**第14页：服务保障**
- 售后服务
- 培训支持
- 持续优化

**第15页：结束语**
- 感谢语
- 联系方式

每页PPT应包含：
- **标题**：简明扼要
- **要点**：3-5个关键点
- **内容**：简要说明
- **备注**：演讲提示

请以结构化格式输出，便于制作PPT。`;
    }

    /**
     * 提取幻灯片
     */
    extractSlides(pptContent) {
        const slides = [];
        const lines = pptContent.split('\n');
        let currentSlide = null;

        for (const line of lines) {
            const slideMatch = line.match(/^第(\d+)页[：:]\s*(.+)/);
            if (slideMatch) {
                if (currentSlide) {
                    slides.push(currentSlide);
                }
                currentSlide = {
                    number: slideMatch[1],
                    title: slideMatch[2],
                    points: []
                };
            } else if (currentSlide && line.trim().startsWith('-')) {
                currentSlide.points.push(line.trim().substring(1).trim());
            }
        }

        if (currentSlide) {
            slides.push(currentSlide);
        }

        return slides;
    }
}

// 导出Agent类（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.PPTGenerationAgent = PPTGenerationAgent;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTGenerationAgent;
}
