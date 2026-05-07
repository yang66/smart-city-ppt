// ==================== Agent系统加载器 ====================
// 确保所有Agent类按正确顺序加载并注册

(function() {
    console.log('📦 Agent系统加载器开始执行...');

    // 等待所有脚本加载完成
    function waitForAgents() {
        return new Promise((resolve, reject) => {
            const maxWait = 5000; // 最多等待5秒
            const startTime = Date.now();

            const checkInterval = setInterval(() => {
                if (typeof BaseAgent !== 'undefined' &&
                    typeof DataCollectionAgent !== 'undefined' &&
                    typeof RequirementAnalysisAgent !== 'undefined' &&
                    typeof SolutionDesignAgent !== 'undefined' &&
                    typeof OutlineGenerationAgent !== 'undefined' &&
                    typeof DetailWritingAgent !== 'undefined' &&
                    typeof PPTGenerationAgent !== 'undefined' &&
                    typeof AgentOrchestrator !== 'undefined' &&
                    typeof DataChainLogger !== 'undefined') {
                    clearInterval(checkInterval);
                    console.log('✅ 所有Agent类已加载');
                    resolve();
                } else if (Date.now() - startTime > maxWait) {
                    clearInterval(checkInterval);
                    console.error('❌ Agent类加载超时');
                    console.error('当前状态:', {
                        BaseAgent: typeof BaseAgent,
                        RequirementAnalysisAgent: typeof RequirementAnalysisAgent,
                        AgentOrchestrator: typeof AgentOrchestrator
                    });
                    reject(new Error('Agent类加载超时'));
                }
            }, 100);
        });
    }

    // 初始化Agent系统
    async function initAgentSystem() {
        try {
            console.log('⏳ 等待Agent类加载...');
            await waitForAgents();

            console.log('🚀 开始初始化Agent系统...');

            // 创建window.AgentSystem对象
            window.AgentSystem = {
                BaseAgent: BaseAgent,
                DataCollectionAgent: DataCollectionAgent,
                RequirementAnalysisAgent: RequirementAnalysisAgent,
                SolutionDesignAgent: SolutionDesignAgent,
                OutlineGenerationAgent: OutlineGenerationAgent,
                DetailWritingAgent: DetailWritingAgent,
                PPTGenerationAgent: PPTGenerationAgent,
                AgentOrchestrator: AgentOrchestrator,
                DataChainLogger: DataChainLogger,
                DataChainVisualization: typeof DataChainVisualization !== 'undefined' ? DataChainVisualization : null,

                initializeAgentSystem: function(rootInstance) {
                    console.log('🚀 [AgentSystem] 初始化AgentOrchestrator...');
                    const orchestrator = new AgentOrchestrator(rootInstance);
                    orchestrator.initializeAgents();
                    console.log('✅ [AgentSystem] AgentOrchestrator初始化完成');
                    return orchestrator;
                }
            };

            console.log('✅ window.AgentSystem 已创建');
            console.log('✅ Agent系统加载完成');

            // 触发自定义事件通知其他脚本
            if (typeof CustomEvent !== 'undefined') {
                const event = new CustomEvent('agentSystemReady');
                window.dispatchEvent(event);
                console.log('📢 已触发 agentSystemReady 事件');
            }

        } catch (error) {
            console.error('❌ Agent系统初始化失败:', error);
            console.error('错误堆栈:', error.stack);
        }
    }

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAgentSystem);
    } else {
        initAgentSystem();
    }
})();
