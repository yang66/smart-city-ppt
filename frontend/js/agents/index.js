// ==================== Agent系统索引文件 ====================
// 统一导出所有Agent类和组件

/**
 * Agent系统入口文件
 * 功能：统一管理和导出所有Agent
 */

// 导入基类
// 注意：在实际使用时，需要按照正确的顺序加载JS文件

/**
 * 初始化Agent系统
 * @param {Object} rootInstance - Vue根实例
 * @returns {AgentOrchestrator} 协调器实例
 */
function initializeAgentSystem(rootInstance) {
    console.log('🚀 初始化Agent系统...');

    // 创建协调器
    const orchestrator = new AgentOrchestrator(rootInstance);

    // 初始化所有Agent
    orchestrator.initializeAgents();

    console.log('✅ Agent系统初始化完成');

    return orchestrator;
}

/**
 * 使用Agent系统执行完整流程
 * @param {AgentOrchestrator} orchestrator - 协调器实例
 * @param {Object} projectData - 项目数据
 * @param {Function} onProgress - 进度回调
 * @returns {Promise<Object>} 执行结果
 */
async function executeAgentWorkflow(orchestrator, projectData, onProgress) {
    console.log('🎯 开始执行Agent工作流...');

    try {
        const result = await orchestrator.executeFullWorkflow(projectData, {
            onProgress: onProgress
        });

        if (result.success) {
            console.log('✅ Agent工作流执行成功');
        } else {
            console.error('❌ Agent工作流执行失败:', result.error);
        }

        return result;

    } catch (error) {
        console.error('❌ Agent工作流执行异常:', error);
        throw error;
    }
}

/**
 * 获取数据链可视化组件
 * @returns {Object} Vue组件
 */
function getDataChainVisualizationComponent() {
    return DataChainVisualization;
}

// 导出（浏览器环境）
if (typeof window !== 'undefined') {
    window.AgentSystem = {
        BaseAgent: BaseAgent,
        DataCollectionAgent: DataCollectionAgent,
        RequirementAnalysisAgent: RequirementAnalysisAgent,
        SolutionDesignAgent: SolutionDesignAgent,
        OutlineGenerationAgent: OutlineGenerationAgent,
        DetailWritingAgent: DetailWritingAgent,
        PPTGenerationAgent: PPTGenerationAgent,
        AgentOrchestrator: AgentOrchestrator,
        DataChainVisualization: DataChainVisualization,
        initializeAgentSystem: initializeAgentSystem,
        executeAgentWorkflow: executeAgentWorkflow,
        getDataChainVisualizationComponent: getDataChainVisualizationComponent
    };

    console.log('✅ Agent系统已加载到 window.AgentSystem');
}

// 导出（Node环境）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        BaseAgent: BaseAgent,
        DataCollectionAgent: DataCollectionAgent,
        RequirementAnalysisAgent: RequirementAnalysisAgent,
        SolutionDesignAgent: SolutionDesignAgent,
        OutlineGenerationAgent: OutlineGenerationAgent,
        DetailWritingAgent: DetailWritingAgent,
        PPTGenerationAgent: PPTGenerationAgent,
        AgentOrchestrator: AgentOrchestrator,
        DataChainVisualization: DataChainVisualization,
        initializeAgentSystem: initializeAgentSystem,
        executeAgentWorkflow: executeAgentWorkflow,
        getDataChainVisualizationComponent: getDataChainVisualizationComponent
    };
}
