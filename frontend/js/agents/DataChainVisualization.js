// ==================== 数据链可视化组件 ====================
// 负责可视化展示数据链

/**
 * DataChainVisualization - 数据链可视化
 * 功能：生成数据链的可视化展示
 */
class DataChainVisualization {
    constructor(logger) {
        this.logger = logger;
        console.log('📊 DataChainVisualization 已创建');
    }

    /**
     * 生成数据链HTML
     */
    generateVisualization() {
        if (!this.logger || this.logger.logs.length === 0) {
            return '<div class="p-4 text-gray-500">暂无数据链日志</div>';
        }

        const logs = this.logger.logs;
        let html = '<div class="data-chain-visualization">';

        // 添加时间线
        html += '<div class="timeline">';
        logs.forEach((log, index) => {
            html += this.generateLogItem(log, index);
        });
        html += '</div>';

        html += '</div>';

        return html;
    }

    /**
     * 生成单个日志项
     */
    generateLogItem(log, index) {
        const icon = {
            'AGENT_START': '🚀',
            'AGENT_END': '✅',
            'DATA_FLOW': '📊',
            'API_CALL': '🌐',
            'ERROR': '❌'
        }[log.type] || '📌';

        const color = {
            'AGENT_START': 'blue',
            'AGENT_END': 'green',
            'DATA_FLOW': 'purple',
            'API_CALL': 'orange',
            'ERROR': 'red'
        }[log.type] || 'gray';

        let html = `
            <div class="log-item log-item-${color}" data-index="${index}">
                <div class="log-icon">${icon}</div>
                <div class="log-content">
                    <div class="log-header">
                        <span class="log-type">${log.type}</span>
                        <span class="log-time">${new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div class="log-details">
        `;

        if (log.agentName) {
            html += `<div class="log-agent"><strong>Agent：</strong>${log.agentName}</div>`;
        }

        if (log.type === 'DATA_FLOW') {
            html += `<div class="log-flow">
                <span class="flow-from">${log.from}</span>
                <span class="flow-arrow">→</span>
                <span class="flow-to">${log.to}</span>
                <span class="flow-key">${log.dataKey}</span>
            </div>`;
        }

        if (log.executionTime) {
            html += `<div class="log-time"><strong>执行时间：</strong>${log.executionTime}ms</div>`;
        }

        if (log.dataSize) {
            html += `<div class="log-size"><strong>数据大小：</strong>${log.dataSize} bytes</div>`;
        }

        html += `
                    </div>
                </div>
            </div>
        `;

        return html;
    }

    /**
     * 生成统计数据
     */
    generateStatistics() {
        if (!this.logger || this.logger.logs.length === 0) {
            return {
                totalLogs: 0,
                agentExecutions: 0,
                dataFlows: 0,
                apiCalls: 0,
                errors: 0,
                avgExecutionTime: 0
            };
        }

        const logs = this.logger.logs;
        const agentEndLogs = logs.filter(l => l.type === 'AGENT_END');
        const totalExecutionTime = agentEndLogs.reduce((sum, log) => sum + (log.executionTime || 0), 0);

        return {
            totalLogs: logs.length,
            agentExecutions: logs.filter(l => l.type === 'AGENT_START').length,
            dataFlows: logs.filter(l => l.type === 'DATA_FLOW').length,
            apiCalls: logs.filter(l => l.type === 'API_CALL').length,
            errors: logs.filter(l => l.type === 'ERROR').length,
            avgExecutionTime: agentEndLogs.length > 0 ? Math.round(totalExecutionTime / agentEndLogs.length) : 0
        };
    }

    /**
     * 生成图表数据
     */
    generateChartData() {
        if (!this.logger || this.logger.logs.length === 0) {
            return {
                timeline: [],
                executionTimes: [],
                dataFlowCounts: []
            };
        }

        const logs = this.logger.logs;
        const timeline = [];
        const executionTimes = [];
        const dataFlowCounts = [];

        // 按Agent分组统计
        const agentStats = {};
        logs.forEach(log => {
            if (log.type === 'AGENT_END') {
                if (!agentStats[log.agentName]) {
                    agentStats[log.agentName] = {
                        count: 0,
                        totalTime: 0
                    };
                }
                agentStats[log.agentName].count++;
                agentStats[log.agentName].totalTime += log.executionTime || 0;
            }
        });

        Object.keys(agentStats).forEach(agentName => {
            timeline.push(agentName);
            executionTimes.push(Math.round(agentStats[agentName].totalTime / agentStats[agentName].count));
        });

        return {
            timeline: timeline,
            executionTimes: executionTimes,
            dataFlowCounts: dataFlowCounts
        };
    }
}

// 导出（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.DataChainVisualization = DataChainVisualization;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataChainVisualization;
}
