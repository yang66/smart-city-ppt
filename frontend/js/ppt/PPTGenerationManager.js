/**
 * PPT生成管理器
 * 统一的PPT生成接口，协调前端和后端引擎
 */

class PPTGenerationManager {
    constructor() {
        this.templateLibrary = new TemplateLibrary();
        this.caseLibrary = new CaseLibrary();
        this.frontendEngine = new FrontendPPTEngine();
        this.htmlEngine = new HTMLPPTEngine();  // 新增 HTML 引擎
        this.initialized = false;

        // 动态设置服务器基础路径
        // 1. 优先使用配置的后端API地址
        // 2. 否则使用当前页面的origin
        this.backendBaseUrl = this._detectBackendUrl();
        console.log('🔗 [PPTGenerationManager] 后端基础路径:', this.backendBaseUrl);
    }

    /**
     * 检测后端服务器地址
     * @private
     */
    _detectBackendUrl() {
        // 如果有配置的后端地址，使用它
        const configuredUrl = localStorage.getItem('backend_base_url');
        if (configuredUrl) {
            return configuredUrl.replace(/\/$/, ''); // 移除末尾斜杠
        }

        // 否则使用当前页面的origin
        if (typeof window !== 'undefined' && window.location) {
            return window.location.origin;
        }

        // 默认值
        return 'http://localhost:4000';
    }

    /**
     * 设置后端服务器地址
     * @param {string} url - 后端服务器URL
     */
    setBackendUrl(url) {
        this.backendBaseUrl = url.replace(/\/$/, '');
        localStorage.setItem('backend_base_url', this.backendBaseUrl);
        console.log('🔗 [PPTGenerationManager] 后端基础路径已更新:', this.backendBaseUrl);
    }

    /**
     * 构建完整的API路径
     * @param {string} path - 相对路径
     * @private
     */
    _buildUrl(path) {
        // 如果path已经是完整URL，直接返回
        if (path.startsWith('http://') || path.startsWith('https://')) {
            return path;
        }

        // 确保path以/开头
        const normalizedPath = path.startsWith('/') ? path : '/' + path;
        return this.backendBaseUrl + normalizedPath;
    }

    /**
     * 初始化管理器
     * @returns {Promise<boolean>}
     */
    async init() {
        if (this.initialized) return true;

        console.log('🚀 [PPTGenerationManager] 初始化PPT生成管理器...');

        try {
            // 初始化模板库
            await this.templateLibrary.init();

            // 初始化案例库
            await this.caseLibrary.init();

            this.initialized = true;
            console.log('✅ [PPTGenerationManager] 初始化完成');
            return true;

        } catch (error) {
            console.error('❌ [PPTGenerationManager] 初始化失败:', error);
            throw error;
        }
    }

    /**
     * 生成PPT（主入口）
     * @param {Object} options - 生成选项
     * @returns {Promise<Object>} 生成结果
     */
    async generatePPT(options) {
        console.log('🎯 [PPTGenerationManager] 开始生成PPT...');

        const defaultOptions = {
            mode: 'preview', // 'preview' | 'final'
            template: null, // 模板ID或案例ID
            reuseMode: 'style-extract', // 'copy' | 'style-extract'
            content: null, // PPT内容
            projectData: null, // 项目数据
            progressCallback: null // 进度回调
        };

        const config = { ...defaultOptions, ...options };

        try {
            // 验证输入
            this._validateOptions(config);

            // 报告进度
            this._reportProgress(config.progressCallback, 10, '准备生成...');

            // 获取样式配置
            const styleConfig = await this._getStyleConfig(config.template);
            this._reportProgress(config.progressCallback, 20, '样式配置加载完成');

            // 准备PPT内容
            const pptContent = await this._prepareContent(config.content, config.projectData);
            this._reportProgress(config.progressCallback, 30, '内容准备完成');

            // 根据模式选择引擎
            if (config.mode === 'preview') {
                // 前端生成预览版
                const blob = await this._generatePreview(pptContent, styleConfig, config.progressCallback);
                this._reportProgress(config.progressCallback, 100, '预览版生成完成');

                return {
                    success: true,
                    mode: 'preview',
                    blob: blob,
                    downloadUrl: URL.createObjectURL(blob),
                    filename: this._generateFilename(config.projectData, 'preview')
                };

            } else {
                // 后端生成最终版
                const result = await this._generateFinal(pptContent, styleConfig, config.progressCallback);
                this._reportProgress(config.progressCallback, 100, '最终版生成完成');

                return {
                    success: true,
                    mode: 'final',
                    fileId: result.fileId,
                    downloadUrl: result.downloadUrl,
                    filename: this._generateFilename(config.projectData, 'final')
                };
            }

        } catch (error) {
            console.error('❌ [PPTGenerationManager] 生成失败:', error);
            return {
                success: false,
                error: error.message,
                details: error.stack
            };
        }
    }

    /**
     * 上传案例
     * @param {File} file - PPT文件
     * @param {Object} metadata - 案例元数据
     * @returns {Promise<Object>} 上传结果
     */
    async uploadCase(file, metadata) {
        console.log('📤 [PPTGenerationManager] 上传案例...');

        try {
            const caseItem = await this.caseLibrary.uploadCase(file, metadata);

            return {
                success: true,
                case: caseItem
            };

        } catch (error) {
            console.error('❌ [PPTGenerationManager] 上传案例失败:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 获取所有模板和案例
     * @returns {Promise<Object>} 模板和案例列表
     */
    async getTemplatesAndCases() {
        await this.init();

        return {
            standardTemplates: this.templateLibrary.getStandardTemplates(),
            userCases: this.caseLibrary.getCases()
        };
    }

    /**
     * 根据场景类型获取推荐模板
     * @param {string} scenarioType - 场景类型
     * @returns {Array<Object>} 推荐模板列表
     */
    getRecommendedTemplates(scenarioType) {
        return this.templateLibrary.getRecommendedTemplates(scenarioType);
    }

    /**
     * 搜索模板
     * @param {string} query - 搜索关键词
     * @returns {Array<Object>} 搜索结果
     */
    searchTemplates(query) {
        return this.templateLibrary.searchTemplates(query);
    }

    /**
     * 删除案例
     * @param {string} caseId - 案例ID
     * @returns {Promise<Object>} 删除结果
     */
    async deleteCase(caseId) {
        try {
            await this.caseLibrary.deleteCase(caseId);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 验证选项
     * @private
     */
    _validateOptions(options) {
        if (!options.content) {
            throw new Error('缺少PPT内容数据');
        }

        if (!options.template && !options.projectData?.scenarioType) {
            throw new Error('请选择模板或提供项目场景类型');
        }
    }

    /**
     * 获取样式配置
     * @private
     */
    async _getStyleConfig(templateId) {
        if (!templateId) {
            // 使用默认模板
            templateId = 'template-tech-blue';
        }

        const template = this.templateLibrary.getTemplateById(templateId);

        if (!template) {
            console.warn(`模板不存在: ${templateId}，使用默认模板`);
            // 加载默认配置 - 使用动态路径
            const response = await fetch(this._buildUrl('/templates/ppt-standard/template-tech-blue/config.json'));
            const config = await response.json();
            return config;
        }

        if (template.config) {
            return template.config;
        }

        // 加载模板配置 - 使用动态路径
        const configPath = this._buildUrl(`/templates/ppt-standard/${template.id}/config.json`);
        const response = await fetch(configPath);

        if (response.ok) {
            const config = await response.json();
            template.config = config;
            return config;
        }

        // 使用默认配置
        return this._getDefaultStyleConfig();
    }

    /**
     * 准备PPT内容
     * @private
     */
    async _prepareContent(content, projectData) {
        // 如果内容已经是正确的格式，直接返回
        if (content.slides && Array.isArray(content.slides)) {
            return content;
        }

        // 否则，从项目数据生成内容
        return this._generateContentFromProject(projectData);
    }

    /**
     * 从项目数据生成内容
     * @private
     */
    _generateContentFromProject(projectData) {
        const slides = [];

        // 标题页
        slides.push({
            type: 'title',
            title: projectData.name || '智慧城市解决方案',
            subtitle: projectData.scenarioType || '构建智慧城市新生态',
            footer: '智慧城市系统'
        });

        // 内容页
        if (projectData.solutionStrategy) {
            slides.push({
                type: 'content',
                title: '解决方案概述',
                content: [
                    {
                        type: 'bullet',
                        points: projectData.solutionStrategy.split('\n').filter(p => p.trim())
                    }
                ]
            });
        }

        return {
            title: projectData.name || '智慧城市解决方案',
            slides: slides
        };
    }

    /**
     * 生成预览版
     * @private
     */
    async _generatePreview(content, styleConfig, progressCallback) {
        this._reportProgress(progressCallback, 50, '使用前端引擎生成预览...');

        const blob = await this.frontendEngine.generate(content, styleConfig, {
            author: 'SmartCity System',
            company: '智慧城市系统',
            subject: content.title
        });

        return blob;
    }

    /**
     * 生成最终版
     * @private
     */
    async _generateFinal(content, styleConfig, progressCallback) {
        this._reportProgress(progressCallback, 50, '使用前端引擎生成最终版...');

        // 直接使用前端引擎生成（避免后端Python进程EOF错误）
        try {
            const blob = await this.frontendEngine.generate(content, styleConfig, {
                author: 'SmartCity System',
                company: '智慧城市系统',
                subject: content.title
            });

            return {
                fileId: 'frontend-' + Date.now(),
                downloadUrl: URL.createObjectURL(blob),
                fallback: false,
                engine: 'frontend'
            };

        } catch (error) {
            console.error('❌ [PPTGenerationManager] 前端引擎生成失败:', error);
            throw error;
        }
    }

    /**
     * 报告进度
     * @private
     */
    _reportProgress(callback, progress, message) {
        if (callback && typeof callback === 'function') {
            callback({
                progress: progress,
                message: message
            });
        }
    }

    /**
     * 生成文件名
     * @private
     */
    _generateFilename(projectData, mode) {
        const baseName = projectData?.name || '智慧城市解决方案';
        const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const suffix = mode === 'preview' ? '预览' : '最终版';

        return `${baseName}_${suffix}_${timestamp}.pptx`;
    }

    /**
     * 获取默认样式配置
     * @private
     */
    _getDefaultStyleConfig() {
        return {
            id: 'default',
            name: '默认样式',
            colors: {
                primary: '#0070C0',
                secondary: '#00B0F0',
                accent: '#FFC000',
                background: '#FFFFFF',
                text: '#363636'
            },
            fonts: {
                title: {
                    name: 'Microsoft YaHei',
                    size: 32,
                    bold: true
                },
                body: {
                    name: 'Microsoft YaHei',
                    size: 18,
                    bold: false
                }
            },
            layouts: []
        };
    }

    /**
     * 获取案例列表
     * @returns {Promise<Array>} 案例列表
     */
    async getCases() {
        await this.init();
        return this.caseLibrary.getCases();
    }

    /**
     * 按场景类型获取案例
     * @param {string} scenarioType - 场景类型
     * @returns {Promise<Array>} 案例列表
     */
    async getCasesByScenario(scenarioType) {
        await this.init();
        return this.caseLibrary.getCasesByScenario(scenarioType);
    }

    /**
     * 上传案例PPT
     * @param {File} file - PPT文件
     * @param {Object} metadata - 元数据
     * @returns {Promise<Object>} 上传结果
     */
    async uploadCase(file, metadata) {
        await this.init();
        return await this.caseLibrary.uploadCase(file, metadata);
    }

    /**
     * 从案例生成PPT
     * @param {string} caseId - 案例ID
     * @param {Object} options - 生成选项
     * @returns {Promise<Object>} 生成结果
     */
    async generateFromCase(caseId, options = {}) {
        console.log('📂 [PPTGenerationManager] 从案例生成PPT:', caseId);

        await this.init();

        // 获取案例信息
        const cases = this.caseLibrary.getCases();
        const selectedCase = cases.find(c => c.id === caseId);

        if (!selectedCase) {
            throw new Error(`案例不存在: ${caseId}`);
        }

        console.log('📋 [PPTGenerationManager] 案例信息:', selectedCase.name);

        // 合并案例内容和项目数据
        const mergedContent = this._mergeCaseContent(selectedCase, options.projectData);

        // 生成PPT
        return await this.generatePPT({
            ...options,
            content: mergedContent
        });
    }

    /**
     * 生成HTML格式的PPT（支持网络图片）
     * @param {Object} options - 生成选项
     * @returns {Promise<Object>} 生成结果
     */
    async generateHTMLPPT(options) {
        console.log('🌐 [PPTGenerationManager] 生成HTML格式PPT...');

        await this.init();

        const defaultOptions = {
            mode: 'html',
            theme: 'modern-blue',
            enableCharts: true,
            enableIcons: true,
            enableImages: true
        };

        const config = { ...defaultOptions, ...options };

        try {
            // 使用HTML引擎生成
            const result = await this.htmlEngine.generate(
                config.content,
                config.styleConfig || this._getDefaultStyleConfig(),
                config
            );

            if (result.success) {
                console.log('✅ [PPTGenerationManager] HTML PPT生成成功');
                return {
                    success: true,
                    mode: 'html',
                    html: result.html,
                    blob: result.blob,
                    downloadUrl: result.downloadUrl,
                    filename: result.filename
                };
            } else {
                throw new Error(result.error || 'HTML PPT生成失败');
            }

        } catch (error) {
            console.error('❌ [PPTGenerationManager] HTML PPT生成失败:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 合并案例内容
     * @private
     */
    _mergeCaseContent(selectedCase, projectData) {
        // 基于案例内容，结合项目数据生成新的内容
        // 这里可以添加智能合并逻辑

        const caseSlides = selectedCase.slides || [];
        const projectName = projectData?.name || '项目';

        // 如果案例有内容，使用案例内容；否则基于项目数据生成
        if (caseSlides.length > 0) {
            return {
                title: projectName,
                slides: caseSlides.map(slide => ({
                    ...slide,
                    // 可以在这里添加项目特定的定制
                    title: slide.title.replace(/\{项目名\}/g, projectName)
                }))
            };
        } else {
            // 使用案例的元数据生成内容
            return {
                title: projectName,
                scenarioType: projectData?.scenarioType || selectedCase.scenarioType || '智慧城市',
                slides: [] // 会由后续逻辑填充
            };
        }
    }

    /**
     * 生成预览图
     * @param {Object} content - PPT内容
     * @param {Object} styleConfig - 样式配置
     * @returns {Promise<Array<string>>} 预览图URL数组
     */
    async generatePreviews(content, styleConfig) {
        return await this.frontendEngine.preview(content, styleConfig);
    }
}

// 导出PPT生成管理器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PPTGenerationManager;
}

// 浏览器环境：导出到全局
if (typeof window !== 'undefined') {
    window.PPTGenerationManager = PPTGenerationManager;
}
