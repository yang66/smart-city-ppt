// ==================== 资料收集Agent ====================
// 负责文档的AI分析和合并

/**
 * 资料收集Agent
 * 功能：分析上传的PDF/Word/Excel/TXT等文档，提取关键信息
 */
class DataCollectionAgent extends BaseAgent {
    constructor() {
        super('资料收集Agent', '负责分析上传的PDF/Word/Excel/TXT等文档，提取关键信息');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['files'],
            optionalFields: ['apiKey', 'provider', 'baseUrl', 'model']
        };
    }

    /**
     * 执行文档分析
     * @param {Object} inputData - 输入数据
     * @param {Array} inputData.files - 文件列表
     * @param {Object} context - 上下文
     * @returns {Promise<Object>} 分析结果
     */
    async execute(inputData, context = {}) {
        const { files } = inputData;
        const { progressCallback } = context;

        this.log('info', `开始分析 ${files.length} 个文件`);

        const results = [];
        const total = files.length;

        for (let i = 0; i < total; i++) {
            const file = files[i];
            const progress = Math.round(((i + 1) / total) * 100);

            // 更新进度
            if (progressCallback) {
                progressCallback({
                    step: 'analyzing',
                    progress: progress,
                    message: `正在分析文件 ${i + 1}/${total}: ${file.name}`,
                    detail: `提取文档内容并调用AI分析...`
                });
            }

            this.log('info', `分析文件 ${i + 1}/${total}: ${file.name}`);

            try {
                // 提取文件内容
                const content = await this.extractFileContent(file);

                // 调用AI分析
                const analysis = await this.analyzeContent(content, file, context);

                results.push({
                    file: file,
                    content: content,
                    analysis: analysis,
                    analyzed: true
                });

                this.log('success', `文件 ${file.name} 分析完成`);

            } catch (error) {
                this.log('error', `文件 ${file.name} 分析失败: ${error.message}`);
                results.push({
                    file: file,
                    content: '',
                    analysis: null,
                    analyzed: false,
                    error: error.message
                });
            }
        }

        // 合并所有分析结果
        const mergedAnalysis = this.mergeAnalyses(results);

        this.log('success', `所有文件分析完成，共 ${results.filter(r => r.analyzed).length}/${total} 个成功`);

        return {
            files: results,
            mergedAnalysis: mergedAnalysis,
            successCount: results.filter(r => r.analyzed).length,
            totalCount: total
        };
    }

    /**
     * 提取文件内容（简化版，实际使用时需要相应的库）
     */
    async extractFileContent(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsText(file, 'UTF-8');
        });
    }

    /**
     * 调用AI分析内容
     */
    async analyzeContent(content, file, context) {
        const { rootInstance } = context;

        if (!rootInstance) {
            throw new Error('缺少rootInstance上下文，无法调用AI');
        }

        // 构建分析提示词
        const prompt = this.buildAnalysisPrompt(content, file);

        // 调用AI API（通过rootInstance）
        const result = await rootInstance.callAI(prompt);

        return result;
    }

    /**
     * 构建文档分析提示词
     */
    buildAnalysisPrompt(content, file) {
        const maxContentLength = 8000;
        const truncatedContent = content.length > maxContentLength
            ? content.substring(0, maxContentLength) + '\n\n[内容过长，已截断...]'
            : content;

        return `请分析以下文档，提取关键信息：

文件名：${file.name}
文件大小：${(file.size / 1024).toFixed(2)} KB

文档内容：
${truncatedContent}

请按以下格式输出分析结果：

## 文档分析报告

### 1. 文档概述
- 文档类型和性质
- 主要内容领域
- 文档目的和价值

### 2. 核心信息提取
- 关键数据和信息点
- 重要概念和定义
- 数字和指标（如有）

### 3. 主要发现
- 文档中的关键发现
- 重要结论或观点

### 4. 对项目的影响
- 该文档对智慧城市项目设计的参考价值
- 可采用的关键信息

### 5. 信息来源评估
- 信息可信度
- 信息时效性

请确保分析结果详细、准确、有价值。`;
    }

    /**
     * 合并所有分析结果
     */
    mergeAnalyses(results) {
        let mergedContent = '';
        const sortedResults = results.sort((a, b) => {
            const timeA = new Date(a.file.lastModified || 0).getTime();
            const timeB = new Date(b.file.lastModified || 0).getTime();
            return timeB - timeA; // 最新的在前
        });

        sortedResults.forEach((result, index) => {
            if (index > 0) {
                mergedContent += '\n\n' + '='.repeat(100) + '\n\n';
            }

            mergedContent += `【文档 ${index + 1}】${result.file.name}\n`;
            mergedContent += `文件大小：${(result.file.size / 1024).toFixed(2)} KB\n`;
            mergedContent += `修改时间：${result.file.lastModified || '未知'}\n\n`;

            if (result.analyzed && result.analysis) {
                mergedContent += result.analysis;
            }
        });

        return mergedContent;
    }
}

// 导出Agent类（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.DataCollectionAgent = DataCollectionAgent;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataCollectionAgent;
}
