/**
 * API请求队列管理器
 *
 * 功能：确保所有AI API请求串行执行，避免触发QPS限制
 *
 * 使用方法：
 * const apiQueue = require('./api_queue');
 * const result = await apiQueue.enqueue(async () => {
 *     return await callYourApi();
 * });
 */

class APIQueue {
    constructor() {
        this.queue = [];
        this.isProcessing = false;
        this.requestCount = 0;  // 请求计数器
        this.lastRequestTime = 0;  // 上次请求时间
        this.minInterval = 2000;  // 最小请求间隔（毫秒）- GLM免费版建议2秒
    }

    /**
     * 将任务加入队列
     * @param {Function} task - 返回Promise的异步函数
     * @param {string} taskName - 任务名称（用于日志）
     * @returns {Promise} 任务执行结果
     */
    async enqueue(task, taskName = 'Unknown') {
        return new Promise((resolve, reject) => {
            this.queue.push({
                task,
                taskName,
                resolve,
                reject,
                timestamp: Date.now()
            });

            console.log(`📥 [API队列] 任务加入队列: ${taskName} (队列长度: ${this.queue.length})`);

            this.processQueue();
        });
    }

    /**
     * 处理队列中的任务
     */
    async processQueue() {
        // 如果正在处理或队列为空，直接返回
        if (this.isProcessing || this.queue.length === 0) {
            return;
        }

        this.isProcessing = true;

        while (this.queue.length > 0) {
            const { task, taskName, resolve, reject, timestamp } = this.queue.shift();

            const waitTime = Date.now() - this.lastRequestTime;
            const timeToWait = Math.max(0, this.minInterval - waitTime);

            if (timeToWait > 0) {
                console.log(`⏳ [API队列] 等待 ${timeToWait}ms 以避免QPS限制...`);
                await this.sleep(timeToWait);
            }

            try {
                console.log(`🚀 [API队列] 开始执行: ${taskName} (等待时间: ${(Date.now() - timestamp) / 1000}秒)`);
                const startTime = Date.now();

                const result = await task();

                const elapsed = Date.now() - startTime;
                console.log(`✅ [API队列] 任务完成: ${taskName} (耗时: ${elapsed}ms)`);

                this.requestCount++;
                this.lastRequestTime = Date.now();
                resolve(result);
            } catch (error) {
                console.error(`❌ [API队列] 任务失败: ${taskName}`);
                console.error(`   错误: ${error.message}`);
                reject(error);
            }
        }

        this.isProcessing = false;
        console.log(`📊 [API队列] 队列处理完成，总计请求数: ${this.requestCount}`);
    }

    /**
     * 延迟函数
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 获取队列状态
     */
    getStatus() {
        return {
            queueLength: this.queue.length,
            isProcessing: this.isProcessing,
            requestCount: this.requestCount,
            lastRequestTime: new Date(this.lastRequestTime).toISOString()
        };
    }

    /**
     * 清空队列
     */
    clear() {
        this.queue = [];
        console.log('🗑️ [API队列] 队列已清空');
    }
}

// 创建单例
const apiQueue = new APIQueue();

module.exports = apiQueue;
