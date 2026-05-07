// ==================== PPT生成Agent（后端调用版本）====================
// 调用后端API生成PPT内容

/**
 * PPT生成Agent - 后端版本
 * 功能：调用后端API生成PPT内容
 */
class PPTGenerationAgent extends BaseAgent {
    constructor() {
        super('PPT生成Agent', '调用后端API生成PPT内容');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['projectData'],
            optionalFields: ['solutionDesign', 'documentContent']
        };
    }

    /**
     * 执行PPT生成（调用后端API）- 增强版：支持直接生成PPT文件
     */
    async execute(inputData, context) {
        console.log('📊 [PPTGenerationAgent] execute 被调用（增强版 - 支持PPT文件生成）');

        const { projectData, _logger } = inputData;
        const { progressCallback } = context;

        this.log('info', '开始调用后端API生成PPT内容');

        // 记录数据流
        if (_logger) {
            _logger.logDataFlow(
                '系统',
                'PPT生成Agent',
                'projectData',
                { name: projectData.name }
            );
        }

        if (progressCallback) {
            progressCallback({
                step: 'preparing',
                progress: 10,
                message: '准备生成PPT',
                detail: '整合方案内容...'
            });
        }

        try {
            // 检查是否需要生成PPT文件
            const generatePPTFile = localStorage.getItem('generate_ppt_file') === 'true';

            const requestData = {
                ...projectData,
                // 添加AI配置
                apiProvider: localStorage.getItem('api_provider') || 'glm',
                apiKey: localStorage.getItem('api_key') || '',
                baseUrl: localStorage.getItem('api_base_url') || 'https://open.bigmodel.cn/api/paas/v4',
                model: localStorage.getItem('api_model') || 'glm-4-plus',
                // 新增：PPT文件生成标志
                generatePPTFile: generatePPTFile
            };

            console.log('📡 [PPTGenerationAgent] 发送请求到后端API');
            console.log('  - 后端地址: http://localhost:4000/api/ppt-generation');
            console.log('  - 生成PPT文件:', generatePPTFile);

            if (_logger) {
                _logger.logAPICall(
                    'PPT生成Agent',
                    '后端API调用',
                    { endpoint: 'http://localhost:4000/api/ppt-generation', generatePPTFile },
                    null
                );
            }

            if (progressCallback) {
                progressCallback({
                    step: 'calling_backend',
                    progress: 30,
                    message: '调用后端AI模型',
                    detail: generatePPTFile ? '生成PPT大纲和文件...' : '生成PPT大纲...'
                });
            }

            const response = await fetch('http://localhost:4000/api/ppt-generation', {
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

            console.log('✅ [PPTGenerationAgent] 后端API调用成功');

            if (_logger) {
                _logger.logAPICall(
                    'PPT生成Agent',
                    '后端API响应',
                    null,
                    { success: result.success, hasPPTFile: !!result.pptFile }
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
                    message: generatePPTFile ? 'PPT内容和文件生成完成' : 'PPT大纲生成完成',
                    detail: generatePPTFile ? '可下载PPT文件' : 'PPT大纲已生成'
                });
            }

            this.log('success', generatePPTFile ? 'PPT和内容生成完成，已从后端获取' : 'PPT内容生成完成，已从后端获取');

            if (_logger) {
                _logger.logDataFlow(
                    'PPT生成Agent',
                    '系统',
                    generatePPTFile ? 'pptContent+pptFile' : 'pptContent',
                    { contentLength: backendResult.pptContent?.length || 0, hasFile: !!backendResult.pptFile }
                );
            }

            // 返回结果（包含PPT文件信息）
            const returnData = {
                pptContent: backendResult.pptContent
            };

            // 如果生成了PPT文件，添加文件信息
            if (backendResult.pptFile) {
                returnData.pptFile = backendResult.pptFile;
                returnData.pptDownloadUrl = backendResult.pptDownloadUrl;
            }

            return returnData;

        } catch (error) {
            console.error('❌ [PPTGenerationAgent] 后端API调用失败:', error);

            if (_logger) {
                _logger.logAPICall(
                    'PPT生成Agent',
                    '后端API错误',
                    null,
                    { error: error.message }
                );
            }

            throw new Error(`后端API调用失败: ${error.message}`);
        }
    }

    /**
     * 新增：直接生成PPT文件（使用PPTGenerationManager）
     * @param {Object} pptContent - PPT内容
     * @param {Object} projectData - 项目数据
     * @param {Function} progressCallback - 进度回调
     * @returns {Promise<Object>} 生成结果
     */
    async generatePPTFile(pptContent, projectData, progressCallback) {
        console.log('🎨 [PPTGenerationAgent] 开始生成PPT文件...');

        try {
            // 检查PPTGenerationManager是否可用
            if (typeof PPTGenerationManager === 'undefined') {
                throw new Error('PPTGenerationManager未加载，请确保已引入相关脚本');
            }

            // 创建管理器实例
            const pptManager = new PPTGenerationManager();
            await pptManager.init();

            if (progressCallback) {
                progressCallback({
                    step: 'preparing',
                    progress: 10,
                    message: '初始化PPT生成器...'
                });
            }

            // 确定使用的模板
            let templateId = localStorage.getItem('ppt_template') || 'template-tech-blue';

            // 尝试根据场景类型选择模板
            if (projectData.scenarioType) {
                const recommended = pptManager.getRecommendedTemplates(projectData.scenarioType);
                if (recommended.length > 0) {
                    templateId = recommended[0].id;
                }
            }

            console.log('📋 [PPTGenerationAgent] 使用模板:', templateId);

            if (progressCallback) {
                progressCallback({
                    step: 'generating',
                    progress: 30,
                    message: '正在生成PPT...',
                    detail: '使用模板: ' + templateId
                });
            }

            // 解析PPT内容
            const content = this._parsePPTContent(pptContent);

            // 生成PPT
            const result = await pptManager.generatePPT({
                mode: 'final',  // 使用后端生成高质量版本
                template: templateId,
                content: content,
                projectData: projectData,
                progressCallback: (progress) => {
                    if (progressCallback) {
                        progressCallback({
                            step: 'generating',
                            progress: 30 + progress.progress * 0.6,
                            message: progress.message,
                            detail: progress.detail
                        });
                    }
                }
            });

            if (progressCallback) {
                progressCallback({
                    step: 'completed',
                    progress: 100,
                    message: 'PPT文件生成完成'
                });
            }

            if (result.success) {
                console.log('✅ [PPTGenerationAgent] PPT文件生成成功');
                return {
                    success: true,
                    fileId: result.fileId,
                    downloadUrl: result.downloadUrl,
                    filename: result.filename
                };
            } else {
                throw new Error(result.error || 'PPT生成失败');
            }

        } catch (error) {
            console.error('❌ [PPTGenerationAgent] PPT文件生成失败:', error);
            throw error;
        }
    }

    /**
     * 解析PPT内容
     * @private
     */
    _parsePPTContent(pptContent) {
        // 如果已经是正确的格式，直接返回
        if (pptContent && typeof pptContent === 'object' && pptContent.slides) {
            return pptContent;
        }

        // 如果是文本格式，解析为结构化内容
        if (typeof pptContent === 'string') {
            return this._parseTextToPPTContent(pptContent);
        }

        // 默认返回空内容
        return {
            title: '智慧城市解决方案',
            slides: []
        };
    }

    /**
     * 将文本解析为PPT内容
     * @private
     */
    _parseTextToPPTContent(text) {
        const slides = [];
        const lines = text.split('\n').filter(line => line.trim());

        // 标题页
        slides.push({
            type: 'title',
            title: '智慧城市解决方案',
            subtitle: lines[0] || ''
        });

        // 内容页
        let currentSlide = null;
        lines.forEach((line, index) => {
            if (index === 0) return; // 跳过第一行（已在标题页使用）

            // 检测是否为标题（以##开头）
            if (line.startsWith('##')) {
                if (currentSlide) {
                    slides.push(currentSlide);
                }
                currentSlide = {
                    type: 'content',
                    title: line.replace(/^##\s*/, ''),
                    content: []
                };
            } else if (line.startsWith('-') || line.startsWith('•')) {
                // 项目符号
                if (!currentSlide) {
                    currentSlide = {
                        type: 'content',
                        title: '内容',
                        content: []
                    };
                }

                // 查找或创建bullet类型内容
                let bulletContent = currentSlide.content.find(c => c.type === 'bullet');
                if (!bulletContent) {
                    bulletContent = { type: 'bullet', points: [] };
                    currentSlide.content.push(bulletContent);
                }

                bulletContent.points.push(line.replace(/^[-•]\s*/, ''));
            }
        });

        if (currentSlide) {
            slides.push(currentSlide);
        }

        return {
            title: '智慧城市解决方案',
            slides: slides
        };
    }
}

// 导出Agent类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTGenerationAgent;
}
