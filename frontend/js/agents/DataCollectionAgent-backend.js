// ==================== 资料收集Agent（后端调用版本）====================
// 调用后端API生成资料收集建议

/**
 * 资料收集Agent - 后端版本
 * 功能：调用后端API生成资料收集建议和搜索关键词
 */
class DataCollectionAgent extends BaseAgent {
    constructor() {
        super('资料收集Agent', '调用后端API生成资料收集建议');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['projectData'],
            optionalFields: []
        };
    }

    /**
     * 执行资料收集（调用后端API）
     */
    async execute(inputData, context) {
        console.log('📚 [DataCollectionAgent] execute 被调用（后端模式）');

        const { projectData, _logger } = inputData;
        const { progressCallback } = context;

        this.log('info', '开始调用后端API进行资料收集');

        // 记录数据流
        if (_logger) {
            _logger.logDataFlow(
                '系统',
                '资料收集Agent',
                'projectData',
                { name: projectData.name, scenarioType: projectData.scenarioType }
            );
        }

        if (progressCallback) {
            progressCallback({
                step: 'preparing',
                progress: 10,
                message: '准备资料收集',
                detail: '分析项目需求...'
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

            console.log('📡 [DataCollectionAgent] 发送请求到后端API');
            console.log('  - 后端地址: http://localhost:4000/api/data-collection');

            if (_logger) {
                _logger.logAPICall(
                    '资料收集Agent',
                    '后端API调用',
                    { endpoint: 'http://localhost:4000/api/data-collection' },
                    null
                );
            }

            if (progressCallback) {
                progressCallback({
                    step: 'calling_backend',
                    progress: 30,
                    message: '调用后端API',
                    detail: '生成搜索关键词...'
                });
            }

            const response = await fetch('http://localhost:4000/api/data-collection', {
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

            console.log('✅ [DataCollectionAgent] 后端API调用成功');

            if (_logger) {
                _logger.logAPICall(
                    '资料收集Agent',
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
                    message: '资料收集准备完成',
                    detail: '搜索关键词已生成'
                });
            }

            this.log('success', '资料收集准备完成，已从后端获取');

            if (_logger) {
                _logger.logDataFlow(
                    '资料收集Agent',
                    '系统',
                    'searchKeywords',
                    { count: backendResult.searchKeywords?.length || 0 }
                );
            }

            return {
                searchKeywords: backendResult.searchKeywords,
                dataSource: backendResult.dataSource,
                instructions: backendResult.instructions
            };

        } catch (error) {
            console.error('❌ [DataCollectionAgent] 后端API调用失败:', error);

            if (_logger) {
                _logger.logAPICall(
                    '资料收集Agent',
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
    module.exports = DataCollectionAgent;
}
