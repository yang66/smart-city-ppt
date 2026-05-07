// ==================== Agent编排器 ====================
// 负责协调和管理所有Agent的执行

/**
 * AgentOrchestrator - Agent编排器
 * 功能：初始化和管理所有Agent，协调它们的执行流程
 */
class AgentOrchestrator {
    constructor(rootInstance) {
        this.rootInstance = rootInstance;
        this.agents = {};
        this.logger = null;
        console.log('📦 AgentOrchestrator 已创建');
    }

    /**
     * 初始化所有Agent
     */
    initializeAgents() {
        console.log('🚀 初始化Agent系统...');

        try {
            // 创建各个Agent实例
            this.agents.dataCollection = new DataCollectionAgent();
            this.agents.requirementAnalysis = new RequirementAnalysisAgent();
            this.agents.solutionDesign = new SolutionDesignAgent();
            this.agents.outlineGeneration = new OutlineGenerationAgent();
            this.agents.detailWriting = new DetailWritingAgent();
            this.agents.pptGeneration = new PPTGenerationAgent();

            console.log('✅ 所有Agent已初始化：', Object.keys(this.agents));

            // 初始化日志记录器
            this.logger = new DataChainLogger();
            console.log('✅ DataChainLogger 已初始化');

            return true;
        } catch (error) {
            console.error('❌ Agent初始化失败：', error);
            return false;
        }
    }

    /**
     * 执行指定Agent
     */
    async executeAgent(agentName, inputData, options = {}) {
        const agent = this.agents[agentName];

        if (!agent) {
            throw new Error(`Agent ${agentName} 不存在`);
        }

        console.log(`\n🤖 执行 ${agentName}...`);

        // 设置logger到inputData
        inputData._logger = this.logger;

        // 执行Agent
        const result = await agent.executeWithProgress(inputData, {
            rootInstance: this.rootInstance,
            progressCallback: options.progressCallback,
            agent: agent
        });

        console.log(`✅ ${agentName} 执行完成`);

        return result;
    }

    /**
     * 获取日志记录器
     */
    getLogger() {
        return this.logger;
    }

    /**
     * 导出日志
     */
    exportLogs(format = 'json') {
        if (!this.logger) {
            console.warn('⚠️ 日志记录器未初始化');
            return null;
        }

        return this.logger.exportLogs(format);
    }

    /**
     * 清理资源
     */
    cleanup() {
        console.log('🧹 清理AgentOrchestrator资源...');
        this.agents = {};
        this.logger = null;
    }
}

// 导出（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.AgentOrchestrator = AgentOrchestrator;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AgentOrchestrator;
}
