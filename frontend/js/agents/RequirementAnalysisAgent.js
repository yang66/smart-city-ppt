// ==================== 需求分析Agent ====================
// 负责4步分析流程和生成两份报告

/**
 * 需求分析Agent
 * 功能：执行4步分析流程，生成项目核心信息总结报告和项目理解描述报告
 */
class RequirementAnalysisAgent extends BaseAgent {
    constructor() {
        super('需求分析Agent', '执行4步分析流程，生成两份项目理解报告');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        return {
            requiredFields: ['projectData'],
            optionalFields: ['mergedAnalysisContent']
        };
    }

    /**
     * 执行需求分析
     */
    async execute(inputData, context) {
        console.log('🔍 [RequirementAnalysisAgent] execute 被调用');
        console.log('  - inputData keys:', Object.keys(inputData));
        console.log('  - inputData.projectData存在:', !!inputData.projectData);

        const { projectData, _logger } = inputData;
        const { progressCallback } = context;

        // mergedAnalysisContent在projectData中
        const mergedAnalysisContent = projectData?.mergedAnalysisContent;

        console.log('  - 解构后 projectData:', !!projectData);
        console.log('  - projectData.mergedAnalysisContent:', !!mergedAnalysisContent);

        this.log('info', '开始执行4步需求分析流程');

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
                detail: '整合项目信息和文档分析...'
            });
        }

        // 步骤2: 行业背景分析和场景验证
        if (progressCallback) {
            progressCallback({
                step: 'analyzing',
                progress: 30,
                message: '执行行业背景分析和场景验证',
                detail: '基于AI模型知识库（截至2025年初）进行场景分析...'
            });
        }

        // 步骤2.5: 网络搜索（如果已配置）
        let webSearchResults = '';
        const searchManager = SearchServiceManager.getInstance();

        if (searchManager.isConfigured()) {
            if (progressCallback) {
                progressCallback({
                    step: 'searching',
                    progress: 45,
                    message: '执行网络搜索',
                    detail: `正在搜索"${projectData.scenarioType}"相关最新信息...`
                });
            }

            try {
                console.log('🔍 [RequirementAnalysisAgent] 开始网络搜索...');

                // 执行多个主题的智能搜索
                const topics = ['行业趋势', '技术方案', '应用案例'];
                const searchPromises = topics.map(topic =>
                    searchManager.smartSearch(projectData.scenarioType, topic, '2025')
                );

                const resultsArrays = await Promise.all(searchPromises);
                const allResults = [];

                topics.forEach((topic, index) => {
                    const results = resultsArrays[index] || [];
                    console.log(`  - ${topic}: 找到 ${results.length} 条结果`);
                    allResults.push(...results);
                });

                // 格式化搜索结果
                if (allResults.length > 0) {
                    webSearchResults = '\n\n## 网络搜索结果\n\n';
                    webSearchResults += `**说明**：以下来自网络搜索的最新信息（共${allResults.length}条结果）\n\n`;
                    webSearchResults += `**搜索时间**：${new Date().toLocaleString('zh-CN')}\n\n---\n\n`;

                    allResults.forEach((result, index) => {
                        webSearchResults += `### ${index + 1}. ${result.title}\n\n`;
                        webSearchResults += `${result.snippet}\n\n`;
                        if (result.datePublished) {
                            webSearchResults += `**发布日期**：${result.datePublished}\n\n`;
                        }
                        webSearchResults += `**来源**：[${result.provider}](${result.url})\n\n`;
                        webSearchResults += `---\n\n`;
                    });

                    console.log(`✅ 网络搜索完成，共 ${allResults.length} 条结果`);
                } else {
                    console.log('⚠️ 网络搜索未找到结果');
                }

            } catch (searchError) {
                console.error('❌ 网络搜索失败:', searchError);
                webSearchResults = '\n\n## 网络搜索结果\n\n**注意**：网络搜索暂时不可用，将基于AI知识库进行分析。\n\n';
            }
        } else {
            console.log('ℹ️ 搜索服务未配置，使用AI知识库');
            webSearchResults = '\n\n## 网络搜索结果\n\n**说明**：搜索服务未配置，以下分析完全基于AI模型知识库（截至2025年初）。\n\n';
        }

        // 步骤3: 生成核心信息总结报告
        if (progressCallback) {
            progressCallback({
                step: 'generating_report1',
                progress: 60,
                message: '生成项目核心信息总结报告',
                detail: '创建7个核心模块内容...'
            });
        }

        // 步骤4: 生成项目理解描述报告
        if (progressCallback) {
            progressCallback({
                step: 'generating_report2',
                progress: 80,
                message: '生成项目理解描述报告',
                detail: '创建5个核心章节内容...'
            });
        }

        // 构建完整提示词
        const rootInstance = context.rootInstance;
        const prompt = this.buildAnalysisPrompt(rootInstance, projectData, mergedAnalysisContent, webSearchResults);

        // 获取API配置
        if (!rootInstance) {
            throw new Error('缺少rootInstance上下文，无法获取API配置');
        }

        const apiConfig = {
            provider: rootInstance.apiProvider,
            apiKey: rootInstance.apiKey,
            baseUrl: rootInstance.apiBaseUrl,
            model: rootInstance.apiModel
        };

        // 记录API调用前
        if (_logger) {
            _logger.logAPICall(
                '需求分析Agent',
                'AI模型调用',
                { promptLength: prompt.length, provider: apiConfig.provider },
                null
            );
        }

        // 直接调用UnifiedAPI
        const result = await UnifiedAPI.call(
            [{ role: 'user', content: prompt }],
            apiConfig
        );

        // 记录API调用后
        if (_logger) {
            _logger.logAPICall(
                '需求分析Agent',
                'AI模型响应',
                null,
                { resultLength: result.length }
            );
        }

        // 解析两份报告
        const parsedReports = this.parseReports(result);

        if (progressCallback) {
            progressCallback({
                step: 'completed',
                progress: 100,
                message: '分析完成',
                detail: '两份报告生成完毕'
            });
        }

        this.log('success', '需求分析完成，已生成两份报告');

        // 记录数据流：Agent输出到系统
        if (_logger) {
            _logger.logDataFlow(
                '需求分析Agent',
                '系统',
                'analysisReports',
                {
                    report1Length: parsedReports.report1?.length || 0,
                    report2Length: parsedReports.report2?.length || 0,
                    rawResultLength: result.length
                }
            );
        }

        return {
            rawResult: result,
            report1: parsedReports.report1,
            report2: parsedReports.report2,
            projectData: projectData
        };
    }

    /**
     * 构建需求分析提示词（使用完整的prompt）
     */
    buildAnalysisPrompt(rootInstance, projectData, mergedAnalysisContent, webSearchResults = '') {
        // 使用传入的rootInstance而不是window.app
        if (rootInstance && rootInstance.buildRequirementAnalysisPrompt) {
            console.log('✅ 使用app.js的完整prompt构建方法');
            const prompt = rootInstance.buildRequirementAnalysisPrompt(projectData);

            // 将网络搜索结果插入到prompt中
            if (webSearchResults) {
                // 在"Step 1: 行业背景分析"之后插入搜索结果
                const insertIndex = prompt.indexOf('### Step 2:');
                if (insertIndex !== -1) {
                    return prompt.slice(0, insertIndex) + webSearchResults + '\n\n' + prompt.slice(insertIndex);
                }
            }

            return prompt;
        }

        // 否则使用简化版本
        console.log('⚠️ 使用简化版prompt');
        return this.buildSimplePrompt(projectData, mergedAnalysisContent, webSearchResults);
    }

    /**
     * 构建简化版prompt（备用）
     */
    buildSimplePrompt(projectData, mergedAnalysisContent, webSearchResults = '') {
        const { name, scenarioType, budget, timeline, stakeholders, solutionStrategy } = projectData;

        return `请根据以下项目信息进行需求分析：

项目名称：${name}
场景类型：${scenarioType}
预算范围：${budget}
交付时间：${timeline}
核心干系人：${stakeholders}

方案解决对策：
${solutionStrategy}

${mergedAnalysisContent ? `
文档分析内容：
${mergedAnalysisContent}
` : ''}

${webSearchResults ? `
网络搜索结果：
${webSearchResults}
` : ''}

请按照以下格式输出两份报告：

\`\`\`第一份报告：项目核心信息总结报告\`\`\`

# 项目核心信息总结报告

## 模块一：项目背景与规模
- 项目背景（地理位置、覆盖范围、建设目标）
- 建设规模（面积、服务对象、设备数量、投资规模）
- 业务范围（主要功能、服务范围）

## 模块二：现有建设与系统使用情况
- 现有系统概述（系统列表、功能、技术架构）
- 使用现状（使用率、数据应用、运维管理）
- 存在的问题（系统、数据、运维、管理问题）

## 模块三：痛点难点及关注点
- 核心痛点（5-8个，每个标注影响程度）
- 技术难点
- 业务关注点

## 模块四：软硬件投入情况
- 硬件投入（设备类型、数量、价格）
- 软件投入（系统软件、平台软件、应用软件）
- 运维投入（人员、费用）
- **【重要】**：不得编造数值，未提供明确信息时标注"未提供具体数值"

## 模块五：项目建设目标
- 总体目标
- 阶段性目标
- 预期效果

## 模块六：方案解决对策核心要点
- 对策概述（核心思路、关键技术、实施路径、预期目标）
- 对策与痛点对应关系（表格形式）
- 对策实施要点

## 模块七：信息来源汇总表
用表格列出每个模块的主要信息来源

\`\`\`第二份报告：项目理解描述报告\`\`\`

# 项目理解描述报告

## 章节一：项目核心定位
- 业务定位（业务层面定位、差异化、竞争优势）
- 技术定位（技术架构、技术水平、创新点）
- 价值定位（业务价值、社会价值、经济价值）

## 章节二：软件模块梳理
按${scenarioType}的业务逻辑划分模块：
- 模块1：核心功能、业务价值、技术实现
- 模块2：核心功能、业务价值、技术实现
- ...

## 章节三：建设边界界定
- 包含范围
- 不包含范围（说明理由）
- 待定范围

## 章节四：技术适配初步方向
- 万物互联引擎（IoT平台、数据中台、业务中台、IOC）
- 场景专用技术
- 技术选型建议

## 章节五：实施建议
- 建设策略
- 关键成功因素
- 风险提示
`;
    }

    /**
     * 解析两份报告
     */
    parseReports(rawResult) {
        let report1 = '';
        let report2 = '';

        // 查找第一份报告的开始标记
        const startPatterns1 = [
            '```第一份报告：项目核心信息总结报告',
            '### **第一份报告：项目核心信息总结报告**',
            '## 第一份报告：项目核心信息总结报告',
            '# 第一份报告：项目核心信息总结报告',
            '=== AI返回的原始结果 ===' // 实际输出格式
        ];

        // 查找第二份报告的分隔符
        const separatorPatterns = [
            '===第二份报告：',
            '```第二份报告：项目理解描述报告',
            '### **第二份报告：项目理解描述报告**',
            '## 第二份报告：项目理解描述报告',
            '# 第二份报告：项目理解描述报告'
        ];

        // 查找第一份报告
        for (const startPattern of startPatterns1) {
            const startIndex = rawResult.indexOf(startPattern);
            if (startIndex !== -1) {
                const contentStartIndex = startIndex + startPattern.length;

                // 查找分隔符
                for (const sepPattern of separatorPatterns) {
                    const endIndex = rawResult.indexOf(sepPattern, contentStartIndex);
                    if (endIndex !== -1) {
                        report1 = rawResult.substring(contentStartIndex, endIndex).trim();
                        // 移除可能的开头换行符
                        report1 = report1.replace(/^\n+/, '');
                        console.log('✅ 成功提取第一份报告');
                        break;
                    }
                }

                if (report1) break;
            }
        }

        // 查找第二份报告
        for (const sepPattern of separatorPatterns) {
            const sepIndex = rawResult.indexOf(sepPattern);
            if (sepIndex !== -1) {
                // 跳过分隔符本身
                let startIndex = sepIndex + sepPattern.length;

                // 移除可能的前缀（如 "项目理解描述报告==="）
                const reportTitleIndex = rawResult.indexOf('# 项目理解描述报告', startIndex);
                if (reportTitleIndex !== -1 && reportTitleIndex < startIndex + 100) {
                    startIndex = reportTitleIndex;
                }

                const endPattern = '=== 原始结果结束 ===';
                const endIndex = rawResult.indexOf(endPattern, startIndex);

                if (endIndex !== -1) {
                    report2 = rawResult.substring(startIndex, endIndex).trim();
                } else {
                    report2 = rawResult.substring(startIndex).trim();
                }

                // 移除开头可能的前缀和换行
                report2 = report2.replace(/^项目理解描述报告===+\n*/, '').replace(/^\n+/, '');
                console.log('✅ 成功提取第二份报告');
                break;
            }
        }

        // 备用方案：如果仍然找不到，使用原始全部内容
        if (!report1 && !report2) {
            console.warn('⚠️ 无法解析报告格式，使用全部内容作为第一份报告');
            report1 = rawResult;
            console.log(`📄 原始内容长度: ${rawResult.length} 字符`);
        }

        return { report1, report2 };
    }
}

// 导出Agent类（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.RequirementAnalysisAgent = RequirementAnalysisAgent;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RequirementAnalysisAgent;
}
