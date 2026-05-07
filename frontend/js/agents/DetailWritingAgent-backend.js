// ==================== 细节撰写Agent（后端调用版本）====================
// 调用后端API撰写技术方案文档细节

/**
 * 细节撰写Agent - 后端版本
 * 功能：调用后端API撰写技术方案文档细节
 */
class DetailWritingAgent extends BaseAgent {
    constructor() {
        super('细节撰写Agent', '调用后端API撰写技术方案文档细节');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['projectData'],
            optionalFields: ['outline', 'currentSection']
        };
    }

    /**
     * 执行细节撰写（调用后端API）
     */
    async execute(inputData, context) {
        console.log('✍️ [DetailWritingAgent] execute 被调用（后端模式）');

        const { projectData, _logger } = inputData;
        const { progressCallback } = context;

        this.log('info', '开始调用后端API撰写细节');

        // 记录数据流
        if (_logger) {
            _logger.logDataFlow(
                '系统',
                '细节撰写Agent',
                'projectData',
                { name: projectData.name, currentSection: projectData.currentSection }
            );
        }

        if (progressCallback) {
            progressCallback({
                step: 'preparing',
                progress: 10,
                message: '准备撰写内容',
                detail: '加载大纲和设计方案...'
            });
        }

        try {
            const requestData = {
                ...projectData,
                // 添加AI配置
                apiProvider: localStorage.getItem('api_provider') || 'glm',
                apiKey: localStorage.getItem('api_key') || '',
                baseUrl: localStorage.getItem('api_base_url') || 'https://open.bigmodel.cn/api/paas/v4',
                model: localStorage.getItem('api_model') || 'glm-4-plus'
            };

            console.log('📡 [DetailWritingAgent] 发送请求到后端API');
            console.log('  - 后端地址: http://localhost:4000/api/detail-writing');

            if (_logger) {
                _logger.logAPICall(
                    '细节撰写Agent',
                    '后端API调用',
                    { endpoint: 'http://localhost:4000/api/detail-writing' },
                    null
                );
            }

            if (progressCallback) {
                progressCallback({
                    step: 'calling_backend',
                    progress: 30,
                    message: '调用后端AI模型',
                    detail: '撰写详细内容...'
                });
            }

            const response = await fetch('http://localhost:4000/api/detail-writing', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `后端API错误: ${response.status}`);
            }

            const result = await response.json();

            console.log('✅ [DetailWritingAgent] 后端API调用成功');

            if (_logger) {
                _logger.logAPICall(
                    '细节撰写Agent',
                    '后端API响应',
                    null,
                    { success: result.success }
                );
            }

            if (!result.success) {
                throw new Error(result.error || '后端处理失败');
            }

            const backendResult = result.result;

            if (progressCallback) {
                progressCallback({
                    step: 'completed',
                    progress: 100,
                    message: '内容撰写完成',
                    detail: '详细内容已生成'
                });
            }

            this.log('success', '细节撰写完成，已从后端获取');

            if (_logger) {
                _logger.logDataFlow(
                    '细节撰写Agent',
                    '系统',
                    'content',
                    { length: backendResult.content?.length || 0 }
                );
            }

            return backendResult.content;

        } catch (error) {
            console.error('❌ [DetailWritingAgent] 后端API调用失败:', error);

            if (_logger) {
                _logger.logAPICall(
                    '细节撰写Agent',
                    '后端API错误',
                    null,
                    { error: error.message }
                );
            }

            throw new Error(`后端API调用失败: ${error.message}`);
        }
    }
}

// 导出Agent类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DetailWritingAgent;
}
