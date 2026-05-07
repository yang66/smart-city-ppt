// ==================== Agent基类和接口定义 ====================
// 智能体基类：定义所有Agent必须实现的方法

/**
 * Agent基类
 * 所有智能体都必须继承此类并实现execute方法
 */
class BaseAgent {
    constructor(name, description) {
        this.name = name;
        this.description = description;
        this.status = 'idle'; // idle, running, completed, error
    }

    /**
     * 执行Agent的核心方法
     * @param {Object} inputData - 输入数据
     * @param {Object} context - 上下文信息（包含其他Agent的结果等）
     * @returns {Promise<Object>} - 执行结果
     */
    async execute(inputData, context = {}) {
        throw new Error(`${this.name}.execute() 方法必须被子类实现`);
    }

    /**
     * 获取Agent的输入要求
     * @returns {Object} 输入要求规范
     */
    getInputRequirements() {
        return {
            requiredFields: [],
            optionalFields: []
        };
    }

    /**
     * 验证输入数据
     * @param {Object} inputData - 输入数据
     * @returns {Object} { valid: boolean, errors: string[] }
     */
    validateInput(inputData) {
        const requirements = this.getInputRequirements();
        const errors = [];

        // 检查必需字段
        requirements.requiredFields.forEach(field => {
            if (!inputData[field]) {
                errors.push(`缺少必需字段: ${field}`);
            }
        });

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * 获取Agent状态
     * @returns {string} 状态：idle, running, completed, error
     */
    getStatus() {
        return this.status;
    }

    /**
     * 更新Agent状态
     * @param {string} status - 新状态
     */
    setStatus(status) {
        this.status = status;
        console.log(`🤖 [${this.name}] 状态变更: ${this.status} → ${status}`);
    }

    /**
     * 记录Agent执行日志
     * @param {string} level - 日志级别：info, success, warning, error
     * @param {string} message - 日志消息
     */
    log(level, message) {
        const timestamp = new Date().toLocaleTimeString('zh-CN');
        const icon = {
            info: '📋',
            success: '✅',
            warning: '⚠️',
            error: '❌'
        }[level] || '📝';

        console.log(`${icon} [${this.name}] ${timestamp} - ${message}`);
    }

    /**
     * 带进度跟踪的执行方法
     * @param {Object} inputData - 输入数据
     * @param {Object} context - 上下文对象，包含：
     *   - {Object} rootInstance - 根实例
     *   - {Function} progressCallback - 进度回调函数
     * @returns {Promise<Object>} 执行结果
     */
    async executeWithProgress(inputData, context = {}) {
        const startTime = Date.now();
        this.setStatus('running');
        this.log('info', '开始执行...');

        // 从context中获取progressCallback和logger
        const progressCallback = context.progressCallback;
        const logger = inputData._logger || context._logger;

        // 记录Agent开始
        if (logger) {
            logger.logAgentStart(this.name, inputData, context || {});
        }

        try {
            // 验证输入
            const validation = this.validateInput(inputData);
            if (!validation.valid) {
                throw new Error(`输入数据验证失败: ${validation.errors.join(', ')}`);
            }

            // 调用子类实现的execute方法
            this.log('info', '执行Agent逻辑...');
            const result = await this.execute(inputData, {
                ...context,
                progressCallback,
                agent: this,
                _logger: logger
            });

            const executionTime = Date.now() - startTime;

            // 记录Agent结束
            if (logger) {
                logger.logAgentEnd(this.name, result, executionTime, 'success');
            }

            this.setStatus('completed');
            this.log('success', `执行完成 (耗时: ${executionTime}ms)`);
            return result;

        } catch (error) {
            const executionTime = Date.now() - startTime;

            // 记录错误
            if (logger) {
                logger.logError(this.name, error, { executionTime });
            }

            this.setStatus('error');
            this.log('error', `执行失败: ${error.message}`);
            throw error;
        }
    }
}

// 导出基类（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.BaseAgent = BaseAgent;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BaseAgent;
}
