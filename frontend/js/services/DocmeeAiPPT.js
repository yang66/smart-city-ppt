/**
 * 文多多 AiPPT API 客户端
 * 官方文档: https://docmee.cn/open/doc/api
 */

class DocmeeAiPPT {
    constructor(apiKey = null) {
        this.apiKey = apiKey || localStorage.getItem('docmee_api_key') || '';
        this.baseUrl = 'https://api.docmee.cn/api';
        this.taskId = null;
    }

    /**
     * 设置 API Key
     */
    setApiKey(apiKey) {
        this.apiKey = apiKey;
        localStorage.setItem('docmee_api_key', apiKey);
    }

    /**
     * 获取请求头
     */
    getHeaders() {
        return {
            'Api-Key': this.apiKey
        };
    }

    /**
     * V2 版本 - 创建任务
     * @param {number} type - 类型: 1.智能生成 2.上传文件生成 3.上传思维导图 4.Word转PPT 5.网页链接 6.粘贴文本 7.Markdown大纲
     * @param {string} content - 内容
     * @param {File[]} files - 文件列表
     */
    async createTask(type, content = '', files = []) {
        try {
            const formData = new FormData();
            formData.append('type', type);

            if (content) {
                formData.append('content', content);
            }

            if (files && files.length > 0) {
                for (const file of files) {
                    formData.append('file', file);
                }
            }

            const response = await fetch(`${this.baseUrl}/ppt/v2/createTask`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: formData
            });

            const result = await response.json();

            if (result.code === 0) {
                this.taskId = result.data.taskId;
                return result.data;
            } else {
                throw new Error(result.msg || '创建任务失败');
            }
        } catch (error) {
            console.error('[Docmee] 创建任务失败:', error);
            throw error;
        }
    }

    /**
     * V2 版本 - 生成大纲内容（流式）
     * @param {string} taskId - 任务ID
     * @param {object} options - 生成选项
     * @param {function} onMessage - 流式消息回调
     */
    async generateContent(taskId, options = {}, onMessage) {
        try {
            const response = await fetch(`${this.baseUrl}/ppt/v2/generateContent`, {
                method: 'POST',
                headers: {
                    ...this.getHeaders(),
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    taskId: taskId,
                    ...options
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');

                // 保留最后一个不完整的行
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (line.trim().startsWith('data:')) {
                        const data = line.trim().slice(5).trim();

                        if (data === '[DONE]') {
                            onMessage({ type: 'done' });
                            continue;
                        }

                        try {
                            const json = JSON.parse(data);
                            onMessage({ type: 'data', data: json });
                        } catch (e) {
                            console.warn('[Docmee] 解析消息失败:', data);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('[Docmee] 生成内容失败:', error);
            throw error;
        }
    }

    /**
     * V2 版本 - 生成 PPT
     * @param {string} taskId - 任务ID
     * @param {object} options - 生成选项
     */
    async generatePptx(taskId, options = {}) {
        try {
            const response = await fetch(`${this.baseUrl}/ppt/v2/generatePptx`, {
                method: 'POST',
                headers: {
                    ...this.getHeaders(),
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    taskId: taskId,
                    ...options
                })
            });

            const result = await response.json();

            if (result.code === 0) {
                return result.data;
            } else {
                throw new Error(result.msg || '生成PPT失败');
            }
        } catch (error) {
            console.error('[Docmee] 生成PPT失败:', error);
            throw error;
        }
    }

    /**
     * V2 版本 - 获取生成选项
     */
    async getOptions(lang = 'zh') {
        try {
            const response = await fetch(`${this.baseUrl}/ppt/v2/options?lang=${lang}`, {
                method: 'GET',
                headers: this.getHeaders()
            });

            const result = await response.json();

            if (result.code === 0) {
                return result.data;
            } else {
                throw new Error(result.msg || '获取选项失败');
            }
        } catch (error) {
            console.error('[Docmee] 获取选项失败:', error);
            throw error;
        }
    }

    /**
     * 直接生成PPT（最简单的方式）
     * @param {string} topic - 主题或要求
     * @param {object} options - 选项
     */
    async directGeneratePptx(topic, options = {}) {
        try {
            const response = await fetch(`${this.baseUrl}/ppt/directGeneratePptx`, {
                method: 'POST',
                headers: {
                    ...this.getHeaders(),
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    topic: topic,
                    stream: false,
                    ...options
                })
            });

            const result = await response.json();

            if (result.code === 0) {
                return result.data;
            } else {
                throw new Error(result.msg || '直接生成PPT失败');
            }
        } catch (error) {
            console.error('[Docmee] 直接生成PPT失败:', error);
            throw error;
        }
    }

    /**
     * 下载PPT
     * @param {string} fileUrl - 文件URL
     * @param {string} filename - 文件名
     */
    async downloadPptx(fileUrl, filename = 'presentation.pptx') {
        try {
            // 在URL上添加token
            const urlWithToken = fileUrl.includes('?')
                ? `${fileUrl}&token=${this.apiKey}`
                : `${fileUrl}?token=${this.apiKey}`;

            const response = await fetch(urlWithToken);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('[Docmee] 下载PPT失败:', error);
            throw error;
        }
    }

    /**
     * 检查 API Key 是否有效
     */
    async validateApiKey() {
        try {
            const response = await fetch(`${this.baseUrl}/user/apiInfo`, {
                method: 'GET',
                headers: this.getHeaders()
            });

            const result = await response.json();
            return result.code === 0;
        } catch (error) {
            console.error('[Docmee] 验证API Key失败:', error);
            return false;
        }
    }

    /**
     * 获取用户信息
     */
    async getUserInfo() {
        try {
            const response = await fetch(`${this.baseUrl}/user/apiInfo`, {
                method: 'GET',
                headers: this.getHeaders()
            });

            const result = await response.json();

            if (result.code === 0) {
                return result.data;
            } else {
                throw new Error(result.msg || '获取用户信息失败');
            }
        } catch (error) {
            console.error('[Docmee] 获取用户信息失败:', error);
            throw error;
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DocmeeAiPPT;
}
