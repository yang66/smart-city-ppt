// ==================== 数据链日志记录器 ====================
// 负责记录Agent执行过程中的所有数据流

/**
 * DataChainLogger - 数据链日志记录器
 * 功能：记录Agent执行、数据流转、API调用等
 */
class DataChainLogger {
    constructor() {
        this.logs = [];
        this.sessionId = this.generateSessionId();
        this.startTime = new Date();
        console.log('📝 DataChainLogger 已创建，会话ID：', this.sessionId);
    }

    /**
     * 生成会话ID
     */
    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 获取当前阶段
     */
    getPhaseFromAgent(agentName) {
        const phaseMap = {
            'DataCollectionAgent': 'data_collection',
            'RequirementAnalysisAgent': 'requirement_analysis',
            'SolutionDesignAgent': 'solution_design',
            'OutlineGenerationAgent': 'outline_generation',
            'DetailWritingAgent': 'detail_writing',
            'PPTGenerationAgent': 'ppt_generation'
        };
        return phaseMap[agentName] || 'unknown';
    }

    /**
     * 清理数据（移除敏感信息）
     */
    sanitizeData(data) {
        if (typeof data !== 'object' || data === null) {
            return data;
        }

        const sanitized = {};
        for (const key in data) {
            if (key.toLowerCase().includes('key') || key.toLowerCase().includes('token') || key.toLowerCase().includes('secret')) {
                sanitized[key] = '[REDACTED]';
            } else if (typeof data[key] === 'object' && data[key] !== null) {
                sanitized[key] = this.sanitizeData(data[key]);
            } else {
                sanitized[key] = data[key];
            }
        }
        return sanitized;
    }

    /**
     * 计算数据大小
     */
    calculateDataSize(data) {
        try {
            return JSON.stringify(data).length;
        } catch (e) {
            return 0;
        }
    }

    /**
     * 获取数据预览
     */
    getDataPreview(data, maxLength = 200) {
        try {
            const str = typeof data === 'string' ? data : JSON.stringify(data);
            return str.substring(0, maxLength) + (str.length > maxLength ? '...' : '');
        } catch (e) {
            return '[Unable to preview]';
        }
    }

    /**
     * 记录Agent开始
     */
    logAgentStart(agentName, inputData, context = {}) {
        const log = {
            type: 'AGENT_START',
            timestamp: new Date().toISOString(),
            sessionId: this.sessionId,
            agentName: agentName,
            phase: this.getPhaseFromAgent(agentName),
            inputData: this.sanitizeData(inputData),
            dataSize: this.calculateDataSize(inputData)
        };
        this.logs.push(log);
        this.outputToConsole(log);
    }

    /**
     * 记录Agent结束
     */
    logAgentEnd(agentName, outputData, executionTime, status = 'success') {
        const log = {
            type: 'AGENT_END',
            timestamp: new Date().toISOString(),
            sessionId: this.sessionId,
            agentName: agentName,
            phase: this.getPhaseFromAgent(agentName),
            outputData: this.sanitizeData(outputData),
            executionTime: executionTime,
            status: status
        };
        this.logs.push(log);
        this.outputToConsole(log);
    }

    /**
     * 记录数据流转
     */
    logDataFlow(fromAgent, toAgent, dataKey, data) {
        const log = {
            type: 'DATA_FLOW',
            timestamp: new Date().toISOString(),
            sessionId: this.sessionId,
            from: fromAgent,
            to: toAgent,
            dataKey: dataKey,
            dataType: typeof data,
            dataSize: this.calculateDataSize(data),
            dataPreview: this.getDataPreview(data)
        };
        this.logs.push(log);
        this.outputToConsole(log);
    }

    /**
     * 记录API调用
     */
    logAPICall(agentName, endpoint, requestData, responseData) {
        const log = {
            type: 'API_CALL',
            timestamp: new Date().toISOString(),
            sessionId: this.sessionId,
            agentName: agentName,
            endpoint: endpoint,
            requestData: this.sanitizeData(requestData),
            responseData: this.sanitizeData(responseData),
            requestSize: this.calculateDataSize(requestData),
            responseSize: this.calculateDataSize(responseData)
        };
        this.logs.push(log);
        this.outputToConsole(log);
    }

    /**
     * 记录错误
     */
    logError(agentName, error, context = {}) {
        const log = {
            type: 'ERROR',
            timestamp: new Date().toISOString(),
            sessionId: this.sessionId,
            agentName: agentName,
            errorMessage: error.message,
            errorStack: error.stack,
            context: this.sanitizeData(context)
        };
        this.logs.push(log);
        this.outputToConsole(log);
    }

    /**
     * 输出到控制台
     */
    outputToConsole(log) {
        const icon = {
            'AGENT_START': '🚀',
            'AGENT_END': '✅',
            'DATA_FLOW': '📊',
            'API_CALL': '🌐',
            'ERROR': '❌'
        }[log.type] || '📌';

        console.log(`${icon} [${log.type}] ${log.agentName || log.from || ''}`, log);
    }

    /**
     * 导出日志
     */
    exportLogs(format = 'json') {
        const summary = {
            sessionId: this.sessionId,
            startTime: this.startTime.toISOString(),
            endTime: new Date().toISOString(),
            totalLogs: this.logs.length,
            agentExecutions: this.logs.filter(l => l.type === 'AGENT_START').length,
            dataFlows: this.logs.filter(l => l.type === 'DATA_FLOW').length,
            apiCalls: this.logs.filter(l => l.type === 'API_CALL').length,
            errors: this.logs.filter(l => l.type === 'ERROR').length
        };

        if (format === 'json') {
            return JSON.stringify({
                summary: summary,
                logs: this.logs
            }, null, 2);
        } else if (format === 'markdown') {
            return this.exportToMarkdown(summary);
        }
    }

    /**
     * 导出为Markdown
     */
    exportToMarkdown(summary) {
        let markdown = '# 数据链执行日志\n\n';
        markdown += `## 会话信息\n`;
        markdown += `- 会话ID：${summary.sessionId}\n`;
        markdown += `- 开始时间：${summary.startTime}\n`;
        markdown += `- 结束时间：${summary.endTime}\n`;
        markdown += `- 总日志数：${summary.totalLogs}\n`;
        markdown += `- Agent执行次数：${summary.agentExecutions}\n`;
        markdown += `- 数据流转次数：${summary.dataFlows}\n`;
        markdown += `- API调用次数：${summary.apiCalls}\n`;
        markdown += `- 错误次数：${summary.errors}\n\n`;

        markdown += `## 日志详情\n\n`;
        this.logs.forEach(log => {
            markdown += `### ${log.type} - ${log.timestamp}\n`;
            markdown += `\`\`\`json\n`;
            markdown += JSON.stringify(log, null, 2);
            markdown += `\n\`\`\`\n\n`;
        });

        return markdown;
    }

    /**
     * 保存到localStorage
     */
    save() {
        try {
            const dataToSave = {
                sessionId: this.sessionId,
                startTime: this.startTime,
                logs: this.logs
            };
            localStorage.setItem('dataChainLogger', JSON.stringify(dataToSave));
            console.log('💾 日志已保存到localStorage (' + this.logs.length + ' 条记录)');
        } catch (e) {
            console.error('❌ 保存日志失败:', e);
        }
    }

    /**
     * 清理日志
     */
    clear() {
        this.logs = [];
        this.sessionId = this.generateSessionId();
        this.startTime = new Date();
        this.save(); // 清理后也保存
        console.log('🗑️ 日志已清理，新会话已开始');
    }
}

// 导出（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.DataChainLogger = DataChainLogger;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataChainLogger;
}
