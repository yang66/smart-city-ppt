/**
 * 模板库管理器
 * 管理标准PPT模板的加载、查询和选择
 */

class TemplateLibrary {
    constructor() {
        this.templates = [];
        this.cases = [];
        this.loaded = false;
    }

    /**
     * 初始化模板库
     * @returns {Promise<boolean>}
     */
    async init() {
        if (this.loaded) return true;

        console.log('📚 [TemplateLibrary] 初始化模板库...');

        try {
            // 加载案例配置文件
            await this._loadCasesConfig();

            // 加载标准模板
            await this._loadStandardTemplates();

            this.loaded = true;
            console.log('✅ [TemplateLibrary] 模板库初始化完成');
            return true;

        } catch (error) {
            console.error('❌ [TemplateLibrary] 初始化失败:', error);
            throw error;
        }
    }

    /**
     * 获取所有标准模板
     * @returns {Array<Object>} 模板列表
     */
    getStandardTemplates() {
        if (!this.loaded) {
            console.warn('模板库尚未初始化');
            return [];
        }
        return this.templates.filter(t => t.type === 'standard');
    }

    /**
     * 获取所有用户案例
     * @returns {Array<Object>} 案例列表
     */
    getUserCases() {
        if (!this.loaded) {
            console.warn('模板库尚未初始化');
            return [];
        }
        return this.cases;
    }

    /**
     * 根据ID获取模板或案例
     * @param {string} id - 模板/案例ID
     * @returns {Object|null} 模板/案例对象
     */
    getTemplateById(id) {
        const template = this.templates.find(t => t.id === id);
        if (template) return template;

        const caseItem = this.cases.find(c => c.id === id);
        return caseItem || null;
    }

    /**
     * 根据场景类型获取推荐的模板
     * @param {string} scenarioType - 场景类型
     * @returns {Array<Object>} 推荐模板列表
     */
    getRecommendedTemplates(scenarioType) {
        const allTemplates = [...this.getStandardTemplates(), ...this.getUserCases()];

        // 场景类型映射
        const scenarioMap = {
            'smart-transport': ['technology', 'iot'],
            'smart-healthcare': ['healthcare', 'technology'],
            'smart-education': ['education', 'technology'],
            'smart-government': ['government', 'business'],
            'smart-environment': ['environment', 'green']
        };

        const keywords = scenarioMap[scenarioType] || [];

        const recommended = allTemplates.filter(template => {
            if (template.tags) {
                return keywords.some(keyword =>
                    template.tags.some(tag =>
                        tag.toLowerCase().includes(keyword.toLowerCase())
                    )
                );
            }
            return false;
        });

        // 如果没有找到推荐的，返回所有模板
        return recommended.length > 0 ? recommended : allTemplates;
    }

    /**
     * 根据标签搜索模板
     * @param {string} query - 搜索关键词
     * @returns {Array<Object>} 搜索结果
     */
    searchTemplates(query) {
        const allTemplates = [...this.getStandardTemplates(), ...this.getUserCases()];
        const lowerQuery = query.toLowerCase();

        return allTemplates.filter(template => {
            // 搜索名称
            if (template.name && template.name.toLowerCase().includes(lowerQuery)) {
                return true;
            }

            // 搜索描述
            if (template.description && template.description.toLowerCase().includes(lowerQuery)) {
                return true;
            }

            // 搜索标签
            if (template.tags) {
                return template.tags.some(tag =>
                    tag.toLowerCase().includes(lowerQuery)
                );
            }

            return false;
        });
    }

    /**
     * 添加用户案例
     * @param {Object} caseData - 案例数据
     * @returns {Promise<boolean>}
     */
    async addCase(caseData) {
        try {
            console.log('➕ [TemplateLibrary] 添加案例:', caseData.name);

            // 验证案例数据
            this._validateCaseData(caseData);

            // 添加到案例列表
            this.cases.push(caseData);

            // 更新配置文件
            await this._saveCasesConfig();

            console.log('✅ [TemplateLibrary] 案例添加成功');
            return true;

        } catch (error) {
            console.error('❌ [TemplateLibrary] 添加案例失败:', error);
            throw error;
        }
    }

    /**
     * 删除用户案例
     * @param {string} caseId - 案例ID
     * @returns {Promise<boolean>}
     */
    async deleteCase(caseId) {
        try {
            console.log('🗑️ [TemplateLibrary] 删除案例:', caseId);

            const index = this.cases.findIndex(c => c.id === caseId);
            if (index === -1) {
                throw new Error('案例不存在');
            }

            this.cases.splice(index, 1);

            // 更新配置文件
            await this._saveCasesConfig();

            console.log('✅ [TemplateLibrary] 案例删除成功');
            return true;

        } catch (error) {
            console.error('❌ [TemplateLibrary] 删除案例失败:', error);
            throw error;
        }
    }

    /**
     * 更新案例信息
     * @param {string} caseId - 案例ID
     * @param {Object} updates - 更新数据
     * @returns {Promise<boolean>}
     */
    async updateCase(caseId, updates) {
        try {
            console.log('✏️ [TemplateLibrary] 更新案例:', caseId);

            const caseItem = this.cases.find(c => c.id === caseId);
            if (!caseItem) {
                throw new Error('案例不存在');
            }

            // 合并更新
            Object.assign(caseItem, updates);

            // 更新配置文件
            await this._saveCasesConfig();

            console.log('✅ [TemplateLibrary] 案例更新成功');
            return true;

        } catch (error) {
            console.error('❌ [TemplateLibrary] 更新案例失败:', error);
            throw error;
        }
    }

    /**
     * 加载案例配置文件
     * @private
     */
    async _loadCasesConfig() {
        try {
            const configPath = '/frontend/templates/ppt-cases/cases.json';
            const response = await fetch(configPath);

            if (!response.ok) {
                throw new Error(`加载配置文件失败: ${response.status}`);
            }

            const config = await response.json();

            // 加载标准模板
            if (config.standardTemplates) {
                this.templates = config.standardTemplates.map(t => ({
                    ...t,
                    type: 'standard'
                }));
            }

            // 加载用户案例
            if (config.cases) {
                this.cases = config.cases.map(c => ({
                    ...c,
                    type: 'case'
                }));
            }

            console.log(`📖 [TemplateLibrary] 加载了 ${this.templates.length} 个标准模板和 ${this.cases.length} 个用户案例`);

        } catch (error) {
            console.warn('⚠️ [TemplateLibrary] 加载配置文件失败，使用默认配置');
            this._loadDefaultConfig();
        }
    }

    /**
     * 加载默认配置
     * @private
     */
    _loadDefaultConfig() {
        // 使用内置的默认模板
        this.templates = [
            {
                id: 'template-tech-blue',
                name: '科技蓝模板',
                description: '适用于科技、互联网行业的专业模板',
                category: 'technology',
                tags: ['科技', '互联网', '智慧城市', '蓝色'],
                type: 'standard'
            },
            {
                id: 'template-green',
                name: '绿色环保模板',
                description: '适用于环保、节能、可持续发展项目',
                category: 'environment',
                tags: ['环保', '节能', '绿色', '可持续发展'],
                type: 'standard'
            }
        ];

        this.cases = [];
    }

    /**
     * 加载标准模板的详细配置
     * @private
     */
    async _loadStandardTemplates() {
        for (const template of this.templates) {
            try {
                const configPath = `/frontend/templates/ppt-standard/${template.id}/config.json`;
                const response = await fetch(configPath);

                if (response.ok) {
                    const config = await response.json();
                    template.config = config;
                }
            } catch (error) {
                console.warn(`⚠️ [TemplateLibrary] 加载模板配置失败: ${template.id}`);
            }
        }
    }

    /**
     * 保存案例配置文件
     * @private
     */
    async _saveCasesConfig() {
        try {
            const config = {
                cases: this.cases,
                standardTemplates: this.templates.filter(t => t.type === 'standard'),
                version: '1.0.0',
                lastUpdated: new Date().toISOString()
            };

            // 注意：这需要后端API支持
            // 前端无法直接写入文件系统
            console.log('💾 [TemplateLibrary] 保存配置文件（需要后端API支持）');

            // 调用后端API保存配置
            await fetch('/api/ppt-generation/save-cases-config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(config)
            });

        } catch (error) {
            console.error('❌ [TemplateLibrary] 保存配置文件失败:', error);
            throw new Error('保存配置失败，请检查后端服务');
        }
    }

    /**
     * 验证案例数据
     * @private
     */
    _validateCaseData(caseData) {
        if (!caseData.id) {
            throw new Error('案例ID不能为空');
        }

        if (!caseData.name) {
            throw new Error('案例名称不能为空');
        }

        if (!caseData.file) {
            throw new Error('案例文件路径不能为空');
        }

        if (!caseData.config) {
            throw new Error('案例样式配置不能为空');
        }

        // 检查ID是否重复
        const exists = this.cases.some(c => c.id === caseData.id);
        if (exists) {
            throw new Error('案例ID已存在');
        }
    }

    /**
     * 获取模板统计信息
     * @returns {Object} 统计信息
     */
    getStatistics() {
        return {
            totalTemplates: this.templates.length,
            totalCases: this.cases.length,
            categories: this._getCategoryStats(),
            lastUpdated: new Date().toISOString()
        };
    }

    /**
     * 获取分类统计
     * @private
     */
    _getCategoryStats() {
        const allItems = [...this.templates, ...this.cases];
        const stats = {};

        allItems.forEach(item => {
            const category = item.category || 'uncategorized';
            stats[category] = (stats[category] || 0) + 1;
        });

        return stats;
    }
}

// 导出模板库管理器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TemplateLibrary;
}

// Browser environment: export to global
if (typeof window !== 'undefined') {
    window.TemplateLibrary = TemplateLibrary;
}
