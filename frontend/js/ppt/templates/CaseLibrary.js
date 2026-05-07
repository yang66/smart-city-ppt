/**
 * 案例库管理器
 * 管理用户上传的PPT案例
 */

class CaseLibrary {
    constructor() {
        this.cases = [];
        this.analyzer = new CaseAnalyzer();
        this.loaded = false;
    }

    /**
     * 初始化案例库
     * @returns {Promise<boolean>}
     */
    async init() {
        if (this.loaded) return true;

        console.log('📁 [CaseLibrary] 初始化案例库...');

        try {
            // 加载案例列表
            await this._loadCasesList();
            this.loaded = true;
            console.log('✅ [CaseLibrary] 案例库初始化完成');
            return true;

        } catch (error) {
            console.error('❌ [CaseLibrary] 初始化失败:', error);
            throw error;
        }
    }

    /**
     * 上传并分析新案例
     * @param {File} file - PPT文件
     * @param {Object} metadata - 案例元数据
     * @returns {Promise<Object>} 上传的案例信息
     */
    async uploadCase(file, metadata = {}) {
        console.log('📤 [CaseLibrary] 上传案例:', file.name);

        try {
            // 验证文件
            this._validateFile(file);

            // 分析案例
            console.log('🔍 [CaseLibrary] 正在分析案例文件...');
            const analysis = await this.analyzer.analyze(file, {
                extractColors: true,
                extractFonts: true,
                extractLayouts: true,
                generatePreview: true
            });

            // 创建案例对象
            const caseItem = {
                id: analysis.id,
                name: metadata.name || file.name.replace('.pptx', ''),
                description: metadata.description || this._generateDescription(analysis),
                tags: metadata.tags || this._generateTags(analysis),
                scenarioType: metadata.scenarioType || 'general',
                originalFileName: file.name,
                uploadDate: new Date().toISOString(),
                file: `ppt-cases/${analysis.id}/case.pptx`,
                preview: `ppt-cases/${analysis.id}/preview.png`,
                config: `ppt-cases/${analysis.id}/config.json`,
                analysis: analysis,
                style: this._extractStyle(analysis)
            };

            // 上传文件到服务器
            await this._uploadFileToServer(file, caseItem.id);

            // 添加到案例列表
            this.cases.push(caseItem);

            // 保存配置
            await this._saveConfig();

            console.log('✅ [CaseLibrary] 案例上传成功:', caseItem.id);
            return caseItem;

        } catch (error) {
            console.error('❌ [CaseLibrary] 上传案例失败:', error);
            throw error;
        }
    }

    /**
     * 获取所有案例
     * @returns {Array<Object>} 案例列表
     */
    getCases() {
        return this.cases;
    }

    /**
     * 根据ID获取案例
     * @param {string} caseId - 案例ID
     * @returns {Object|null} 案例对象
     */
    getCaseById(caseId) {
        return this.cases.find(c => c.id === caseId) || null;
    }

    /**
     * 根据场景类型获取案例
     * @param {string} scenarioType - 场景类型
     * @returns {Array<Object>} 案例列表
     */
    getCasesByScenario(scenarioType) {
        return this.cases.filter(c => c.scenarioType === scenarioType);
    }

    /**
     * 搜索案例
     * @param {string} query - 搜索关键词
     * @returns {Array<Object>} 搜索结果
     */
    searchCases(query) {
        const lowerQuery = query.toLowerCase();

        return this.cases.filter(caseItem => {
            // 搜索名称
            if (caseItem.name && caseItem.name.toLowerCase().includes(lowerQuery)) {
                return true;
            }

            // 搜索描述
            if (caseItem.description && caseItem.description.toLowerCase().includes(lowerQuery)) {
                return true;
            }

            // 搜索标签
            if (caseItem.tags) {
                return caseItem.tags.some(tag =>
                    tag.toLowerCase().includes(lowerQuery)
                );
            }

            return false;
        });
    }

    /**
     * 删除案例
     * @param {string} caseId - 案例ID
     * @returns {Promise<boolean>}
     */
    async deleteCase(caseId) {
        console.log('🗑️ [CaseLibrary] 删除案例:', caseId);

        try {
            const index = this.cases.findIndex(c => c.id === caseId);
            if (index === -1) {
                throw new Error('案例不存在');
            }

            // 从服务器删除文件
            await this._deleteCaseFromServer(caseId);

            // 从列表中删除
            this.cases.splice(index, 1);

            // 保存配置
            await this._saveConfig();

            console.log('✅ [CaseLibrary] 案例删除成功');
            return true;

        } catch (error) {
            console.error('❌ [CaseLibrary] 删除案例失败:', error);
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
        console.log('✏️ [CaseLibrary] 更新案例:', caseId);

        try {
            const caseItem = this.cases.find(c => c.id === caseId);
            if (!caseItem) {
                throw new Error('案例不存在');
            }

            // 合并更新
            Object.assign(caseItem, updates);

            // 保存配置
            await this._saveConfig();

            console.log('✅ [CaseLibrary] 案例更新成功');
            return true;

        } catch (error) {
            console.error('❌ [CaseLibrary] 更新案例失败:', error);
            throw error;
        }
    }

    /**
     * 获取案例的样式配置
     * @param {string} caseId - 案例ID
     * @returns {Object|null} 样式配置
     */
    getCaseStyle(caseId) {
        const caseItem = this.getCaseById(caseId);
        return caseItem ? caseItem.style : null;
    }

    /**
     * 加载案例列表
     * @private
     */
    async _loadCasesList() {
        try {
            const response = await fetch('/api/ppt-generation/cases');

            if (!response.ok) {
                throw new Error(`加载案例列表失败: ${response.status}`);
            }

            const data = await response.json();
            this.cases = data.cases || [];

            console.log(`📖 [CaseLibrary] 加载了 ${this.cases.length} 个案例`);

        } catch (error) {
            console.warn('⚠️ [CaseLibrary] 加载案例列表失败');
            this.cases = [];
        }
    }

    /**
     * 上传文件到服务器
     * @private
     */
    async _uploadFileToServer(file, caseId) {
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('caseId', caseId);

            const response = await fetch('/api/ppt-generation/upload-case', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`文件上传失败: ${response.status}`);
            }

            const result = await response.json();
            return result;

        } catch (error) {
            console.error('❌ [CaseLibrary] 文件上传失败:', error);
            throw error;
        }
    }

    /**
     * 从服务器删除案例
     * @private
     */
    async _deleteCaseFromServer(caseId) {
        try {
            const response = await fetch(`/api/ppt-generation/cases/${caseId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`删除失败: ${response.status}`);
            }

        } catch (error) {
            console.error('❌ [CaseLibrary] 服务器删除失败:', error);
            throw error;
        }
    }

    /**
     * 保存配置
     * @private
     */
    async _saveConfig() {
        try {
            await fetch('/api/ppt-generation/save-cases-config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    cases: this.cases,
                    lastUpdated: new Date().toISOString()
                })
            });

        } catch (error) {
            console.error('❌ [CaseLibrary] 保存配置失败:', error);
            throw error;
        }
    }

    /**
     * 验证文件
     * @private
     */
    _validateFile(file) {
        if (!file) {
            throw new Error('文件对象为空');
        }

        const fileName = file.name.toLowerCase();
        if (!fileName.endsWith('.pptx')) {
            throw new Error('只支持.pptx格式的文件');
        }
    }

    /**
     * 生成案例描述
     * @private
     */
    _generateDescription(analysis) {
        const parts = [];

        if (analysis.basicInfo?.slideCount) {
            parts.push(`包含${analysis.basicInfo.slideCount}张幻灯片`);
        }

        if (analysis.colors?.accent1) {
            parts.push(`主色调为${analysis.colors.accent1}`);
        }

        return parts.join('，') || '自定义PPT案例';
    }

    /**
     * 生成标签
     * @private
     */
    _generateTags(analysis) {
        const tags = [];

        // 基于颜色生成标签
        if (analysis.colors?.accent1) {
            const color = analysis.colors.accent1;
            if (color.includes('0070C0') || color.includes('00B0F0')) {
                tags.push('蓝色');
            } else if (color.includes('2E7D32') || color.includes('66BB6A')) {
                tags.push('绿色');
            } else if (color.includes('FF0000')) {
                tags.push('红色');
            } else if (color.includes('FFC000')) {
                tags.push('金色');
            }
        }

        // 基于应用生成标签
        if (analysis.basicInfo?.application?.includes('PowerPoint')) {
            tags.push('PowerPoint');
        }

        return tags.length > 0 ? tags : ['自定义'];
    }

    /**
     * 提取样式配置
     * @private
     */
    _extractStyle(analysis) {
        return {
            colors: analysis.colors || {},
            fonts: analysis.fonts || {},
            layouts: analysis.layouts || []
        };
    }

    /**
     * 获取案例统计信息
     * @returns {Object} 统计信息
     */
    getStatistics() {
        const scenarioStats = {};
        const totalSlides = this.cases.reduce((sum, c) =>
            sum + (c.analysis?.basicInfo?.slideCount || 0), 0
        );

        this.cases.forEach(caseItem => {
            const scenario = caseItem.scenarioType || 'general';
            scenarioStats[scenario] = (scenarioStats[scenario] || 0) + 1;
        });

        return {
            totalCases: this.cases.length,
            totalSlides: totalSlides,
            scenarioDistribution: scenarioStats,
            lastUpdated: new Date().toISOString()
        };
    }
}

// 导出案例库管理器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CaseLibrary;
}

// Browser environment: export to global
if (typeof window !== 'undefined') {
    window.CaseLibrary = CaseLibrary;
}
