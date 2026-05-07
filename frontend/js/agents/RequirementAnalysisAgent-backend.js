// ==================== 需求分析Agent（后端调用版本）====================
// 调用后端Python Agent执行4步分析流程和生成两份报告

/**
 * 需求分析Agent - 后端版本
 * 功能：调用后端Python Agent执行4步分析流程，生成项目核心信息总结报告和项目理解描述报告
 */
class RequirementAnalysisAgent extends BaseAgent {
    constructor() {
        super('需求分析Agent', '调用后端Python Agent，执行4步分析流程，生成两份项目理解报告');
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
     * 执行需求分析（调用后端Python Agent）
     */
    async execute(inputData, context) {
        console.log('🔍 [RequirementAnalysisAgent] execute 被调用（后端模式）');
        console.log('  - inputData keys:', Object.keys(inputData));
        console.log('  - inputData.projectData存在:', !!inputData.projectData);

        const { projectData, _logger } = inputData;
        const { progressCallback } = context;

        this.log('info', '开始调用后端Python Agent进行需求分析');

        // 记录数据流：接收项目数据
        if (_logger) {
            _logger.logDataFlow(
                '系统',
                '需求分析Agent',
                'projectData',
                projectData
            );
        }

        // 步骤1: 准备数据
        if (progressCallback) {
            progressCallback({
                step: 'preparing',
                progress: 10,
                message: '准备分析数据',
                detail: '整合项目信息...'
            });
        }

        // 步骤2: 调用后端API
        if (progressCallback) {
            progressCallback({
                step: 'calling_backend',
                progress: 20,
                message: '调用后端Python Agent',
                detail: '启动4步分析流程...'
            });
        }

        try {
            // 准备请求数据
            // DeepSeek使用OpenAI兼容接口，需要映射provider
            let apiProvider = localStorage.getItem('api_provider') || 'glm';
            let baseUrl = localStorage.getItem('api_base_url') || '';
            let model = localStorage.getItem('api_model') || 'glm-4-plus';

            // 如果是DeepSeek，映射到openai
            if (baseUrl.includes('deepseek.com') || apiProvider === 'deepseek') {
                apiProvider = 'openai';
            }

            const requestData = {
                ...projectData,
                // 添加AI配置（从localStorage获取）
                apiProvider: apiProvider,
                apiKey: localStorage.getItem('api_key') || '',
                baseUrl: baseUrl,
                model: model
            };

            console.log('📡 [RequirementAnalysisAgent] 发送请求到后端API');
            console.log('  - 后端地址: http://localhost:4000/api/requirement-analysis');
            console.log('  - 项目名称:', projectData.name);
            console.log('  - AI提供商:', requestData.apiProvider);

            // 记录API调用前
            if (_logger) {
                _logger.logAPICall(
                    '需求分析Agent',
                    '后端API调用',
                    { endpoint: 'http://localhost:4000/api/requirement-analysis' },
                    null
                );
            }

            // 更新进度 - Python Agent正在工作
            if (progressCallback) {
                progressCallback({
                    step: 'python_agent_working',
                    progress: 40,
                    message: 'Python Agent正在分析',
                    detail: '执行4步分析流程：网络搜索 → 场景识别 → 报告生成...'
                });
            }

            // 调用后端API
            const response = await fetch('http://localhost:4000/api/requirement-analysis', {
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

            console.log('✅ [RequirementAnalysisAgent] 后端API调用成功');
            console.log('  - 返回数据:', result);

            // 记录API调用后
            if (_logger) {
                _logger.logAPICall(
                    '需求分析Agent',
                    '后端API响应',
                    null,
                    { success: result.success, hasResult: !!result.result }
                );
            }

            if (!result.success) {
                throw new Error(result.error || '后端处理失败');
            }

            // 解析后端返回的结果
            const backendResult = result.result;

            // 进度更新
            if (progressCallback) {
                progressCallback({
                    step: 'parsing',
                    progress: 90,
                    message: '解析分析结果',
                    detail: '整理生成的报告...'
                });
            }

            // 完成进度
            if (progressCallback) {
                progressCallback({
                    step: 'completed',
                    progress: 100,
                    message: '分析完成',
                    detail: 'Python Agent已生成两份报告'
                });
            }

            this.log('success', '需求分析完成，已从后端获取两份报告');

            // 记录数据流：Agent输出到系统
            if (_logger) {
                _logger.logDataFlow(
                    '需求分析Agent',
                    '系统',
                    'analysisReports',
                    {
                        report1Length: backendResult.report1?.length || 0,
                        report2Length: backendResult.report2?.length || 0,
                        rawResultLength: backendResult.rawResult?.length || 0,
                        metadata: backendResult.metadata
                    }
                );
            }

            return {
                rawResult: backendResult.rawResult,
                report1: backendResult.report1,
                report2: backendResult.report2,
                projectData: projectData,
                metadata: backendResult.metadata
            };

        } catch (error) {
            console.error('❌ [RequirementAnalysisAgent] 后端API调用失败:', error);

            if (_logger) {
                _logger.logAPICall(
                    '需求分析Agent',
                    '后端API错误',
                    null,
                    { error: error.message }
                );
            }

            throw new Error(`后端Python Agent调用失败: ${error.message}`);
        }
    }

    /**
     * 执行需求分析（流式版本）
     * 使用 Server-Sent Events (SSE) 逐步接收生成的内容
     */
    async executeStream(inputData, context) {
        console.log('🔍 [RequirementAnalysisAgent] executeStream 被调用（流式模式）');

        const { projectData, _logger } = inputData;
        const { progressCallback, streamCallback } = context;

        this.log('info', '开始调用后端Python Agent（流式输出）');

        // 步骤1: 准备数据
        if (progressCallback) {
            progressCallback({
                step: 'preparing',
                progress: 10,
                message: '准备分析数据',
                detail: '整合项目信息...'
            });
        }

        try {
            // 准备请求数据
            let apiProvider = localStorage.getItem('api_provider') || 'glm';
            let baseUrl = localStorage.getItem('api_base_url') || '';
            let model = localStorage.getItem('api_model') || 'glm-4-plus';

            if (baseUrl.includes('deepseek.com') || apiProvider === 'deepseek') {
                apiProvider = 'openai';
            }

            const requestData = {
                ...projectData,
                apiProvider: apiProvider,
                apiKey: localStorage.getItem('api_key') || '',
                baseUrl: baseUrl,
                model: model
            };

            console.log('📡 [RequirementAnalysisAgent] 发送流式请求到后端API');
            console.log('  - 后端地址: http://localhost:4000/api/requirement-analysis-stream');

            // 更新进度
            if (progressCallback) {
                progressCallback({
                    step: 'python_agent_working',
                    progress: 30,
                    message: 'Python Agent正在分析（流式输出）',
                    detail: '正在生成内容，将逐步显示...'
                });
            }

            // 调用流式API
            const response = await fetch('http://localhost:4000/api/requirement-analysis-stream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                throw new Error(`后端API错误: ${response.status}`);
            }

            // 处理 SSE 流
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullContent = '';
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    console.log('✅ [RequirementAnalysisAgent] 流式读取完成');
                    break;
                }

                // 解码数据
                const chunk = decoder.decode(value, { stream: true });
                buffer += chunk;

                // 按行分割 SSE 数据
                const lines = buffer.split('\n\n');
                buffer = lines.pop() || ''; // 保留未完成的行

                for (let line of lines) {
                    if (!line.trim()) continue;

                    // 解析 SSE 格式
                    const lines_data = line.split('\n');
                    let event = '';
                    let data = '';

                    for (let l of lines_data) {
                        if (l.startsWith('event:')) {
                            event = l.substring(6).trim();
                        } else if (l.startsWith('data:')) {
                            data = l.substring(5).trim();
                        }
                    }

                    if (data) {
                        try {
                            const parsed = JSON.parse(data);

                            if (event === 'chunk' && parsed.content) {
                                // 内容块
                                fullContent += parsed.content;

                                // 调用流式回调
                                if (streamCallback) {
                                    streamCallback({
                                        type: 'content',
                                        content: parsed.content,
                                        fullContent: fullContent
                                    });
                                }

                                // 更新进度
                                if (progressCallback) {
                                    progressCallback({
                                        step: 'generating',
                                        progress: Math.min(30 + Math.floor(fullContent.length / 100), 90),
                                        message: '正在生成内容',
                                        detail: `已生成 ${fullContent.length} 字符...`
                                    });
                                }
                            } else if (event === 'done' && parsed.fullContent) {
                                // 完成
                                console.log('✅ [RequirementAnalysisAgent] 流式生成完成');
                                fullContent = parsed.fullContent;

                                if (progressCallback) {
                                    progressCallback({
                                        step: 'completed',
                                        progress: 100,
                                        message: '生成完成',
                                        detail: `总长度: ${fullContent.length} 字符`
                                    });
                                }

                                // 返回结果
                                return {
                                    success: true,
                                    rawResult: fullContent,
                                    report1: fullContent,
                                    report2: '',
                                    metadata: {
                                        streamingEnabled: true,
                                        contentLength: fullContent.length
                                    }
                                };
                            } else if (event === 'error') {
                                // 错误
                                throw new Error(parsed.error || '流式处理出错');
                            }
                        } catch (e) {
                            console.warn('⚠️ [RequirementAnalysisAgent] JSON解析失败:', data);
                        }
                    }
                }
            }

            // 如果没有收到 done 事件，使用累积的内容
            if (fullContent) {
                return {
                    success: true,
                    rawResult: fullContent,
                    report1: fullContent,
                    report2: '',
                    metadata: {
                        streamingEnabled: true,
                        contentLength: fullContent.length
                    }
                };
            }

            throw new Error('流式处理未完成');

        } catch (error) {
            console.error('❌ [RequirementAnalysisAgent] 流式执行失败:', error);

            if (_logger) {
                _logger.logAPICall(
                    '需求分析Agent',
                    '流式API错误',
                    null,
                    { error: error.message }
                );
            }

            throw new Error(`流式处理失败: ${error.message}`);
        }
    }

    /**
     * 解析AI返回的两份报告（备用，主要工作由Python Agent完成）
     */
    parseReports(aiResponse) {
        // 后端Python Agent已经完成了解析，这里直接返回
        return {
            report1: aiResponse,
            report2: ''
        };
    }
}

// 导出Agent类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RequirementAnalysisAgent;
}
