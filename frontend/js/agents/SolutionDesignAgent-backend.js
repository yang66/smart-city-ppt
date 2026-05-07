// ==================== 方案设计Agent（后端调用版本）====================
// 调用后端API生成5层架构设计和应用系统方案

/**
 * 方案设计Agent - 后端版本
 * 功能：调用后端API生成5层架构设计和应用系统方案
 */
class SolutionDesignAgent extends BaseAgent {
    constructor() {
        super('方案设计Agent', '调用后端API生成5层架构设计和应用系统方案');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['projectData'],
            optionalFields: ['requirementAnalysis', 'projectUnderstandingReports']
        };
    }

    /**
     * 执行方案设计（调用后端API）
     */
    async execute(inputData, context) {
        console.log('🎨 [SolutionDesignAgent] execute 被调用（后端模式）');
        console.log('  - inputData keys:', Object.keys(inputData));

        const { projectData, _logger } = inputData;
        const { progressCallback } = context;

        // 兼容两种数据格式
        let requirementAnalysis = inputData.requirementAnalysis;
        if (!requirementAnalysis && projectData?.requirementAnalysis) {
            requirementAnalysis = projectData.requirementAnalysis;
        }
        if (!requirementAnalysis && projectData?.mergedAnalysisContent) {
            requirementAnalysis = projectData.mergedAnalysisContent;
        }

        this.log('info', '开始调用后端API进行方案设计');

        // 记录数据流
        if (_logger) {
            _logger.logDataFlow(
                '系统',
                '方案设计Agent',
                'projectData',
                { name: projectData.name, hasAnalysis: !!requirementAnalysis }
            );
        }

        // 准备数据
        if (progressCallback) {
            progressCallback({
                step: 'preparing',
                progress: 10,
                message: '准备方案设计',
                detail: '整合需求分析结果...'
            });
        }

        try {
            // 准备请求数据 - 确保传递所有关键字段
            const requestData = {
                // 基本项目信息
                name: projectData.name,
                scenarioType: projectData.scenarioType,
                budget: projectData.budget,
                location: projectData.location,
                timeline: projectData.timeline,
                stakeholders: projectData.stakeholders,
                solutionStrategy: projectData.solutionStrategy,
                // 重要：文档分析内容（mergedAnalysisContent）
                mergedAnalysisContent: projectData.mergedAnalysisContent || '',
                // 需求分析结果
                requirementAnalysis: requirementAnalysis || '',
                // 网络搜索结果（如果有的话）
                webSearchResults: projectData.webSearchResults || inputData.webSearchResults || '',
                // 添加AI配置
                apiProvider: localStorage.getItem('api_provider') || 'glm',
                apiKey: localStorage.getItem('api_key') || '',
                baseUrl: localStorage.getItem('api_base_url') || 'https://open.bigmodel.cn/api/paas/v4',
                model: localStorage.getItem('api_model') || 'glm-4-plus'
            };

            console.log('📡 [SolutionDesignAgent] 请求数据关键字段检查:');
            console.log('  - mergedAnalysisContent长度:', requestData.mergedAnalysisContent.length);
            console.log('  - webSearchResults长度:', requestData.webSearchResults.length);
            console.log('  - requirementAnalysis长度:', requestData.requirementAnalysis.length);

            console.log('📡 [SolutionDesignAgent] 发送请求到后端API');
            console.log('  - 后端地址: http://localhost:4000/api/solution-design');
            console.log('  - 项目名称:', projectData.name);

            // 记录API调用
            if (_logger) {
                _logger.logAPICall(
                    '方案设计Agent',
                    '后端API调用',
                    { endpoint: 'http://localhost:4000/api/solution-design' },
                    null
                );
            }

            // 更新进度
            if (progressCallback) {
                progressCallback({
                    step: 'calling_backend',
                    progress: 30,
                    message: '调用后端AI模型',
                    detail: '生成5层架构设计...'
                });
            }

            // 保存请求数据到localStorage（供监控器使用）
            const monitorData = {
                timestamp: new Date().toISOString(),
                apiConfig: {
                    provider: requestData.apiProvider,
                    baseUrl: requestData.baseUrl,
                    model: requestData.model
                },
                projectInfo: {
                    name: requestData.name,
                    scenarioType: requestData.scenarioType,
                    budget: requestData.budget,
                    location: requestData.location,
                    timeline: requestData.timeline,
                    stakeholders: requestData.stakeholders,
                    solutionStrategy: requestData.solutionStrategy
                },
                contentSizes: {
                    mergedAnalysisContent: (requestData.mergedAnalysisContent || '').length,
                    requirementAnalysis: (requestData.requirementAnalysis || '').length,
                    webSearchResults: (requestData.webSearchResults || '').length
                },
                contentPreviews: {
                    mergedAnalysisContent: (requestData.mergedAnalysisContent || '').substring(0, 500),
                    requirementAnalysis: (requestData.requirementAnalysis || '').substring(0, 500)
                },
                fullRequestData: requestData  // 完整请求数据
            };
            localStorage.setItem('smartcity_backend_request_data', JSON.stringify(monitorData));
            console.log('📊 [监控] 请求数据已保存到localStorage');

            // 调用后端API
            const response = await fetch('http://localhost:4000/api/solution-design', {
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

            console.log('✅ [SolutionDesignAgent] 后端API调用成功');

            // 保存响应数据到localStorage（供监控器使用）
            if (result.success && result.result) {
                const responseMonitorData = {
                    timestamp: new Date().toISOString(),
                    success: true,
                    solutionDesignLength: (result.result.solutionDesign || '').length,
                    solutionDesignPreview: (result.result.solutionDesign || '').substring(0, 1000),
                    fullResponse: result.result
                };
                localStorage.setItem('smartcity_backend_response_data', JSON.stringify(responseMonitorData));
                localStorage.setItem('smartcity_solution_design', result.result.solutionDesign || '');
                console.log('📊 [监控] 响应数据已保存到localStorage，方案设计长度:', responseMonitorData.solutionDesignLength);
            }

            // 记录API响应
            if (_logger) {
                _logger.logAPICall(
                    '方案设计Agent',
                    '后端API响应',
                    null,
                    { success: result.success }
                );
            }

            if (!result.success) {
                throw new Error(result.error || '后端处理失败');
            }

            const backendResult = result.result;

            // 完成进度
            if (progressCallback) {
                progressCallback({
                    step: 'completed',
                    progress: 100,
                    message: '方案设计完成',
                    detail: '5层架构设计已生成'
                });
            }

            this.log('success', '方案设计完成，已从后端获取');

            // 记录数据流
            if (_logger) {
                _logger.logDataFlow(
                    '方案设计Agent',
                    '系统',
                    'solutionDesign',
                    { length: backendResult.solutionDesign?.length || 0 }
                );
            }

            return {
                solutionDesign: backendResult.solutionDesign,
                architecture: backendResult.architecture
            };

        } catch (error) {
            console.error('❌ [SolutionDesignAgent] 后端API调用失败:', error);

            if (_logger) {
                _logger.logAPICall(
                    '方案设计Agent',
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
    module.exports = SolutionDesignAgent;
}
