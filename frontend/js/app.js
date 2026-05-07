// ==================== 多API提供商配置 ====================
const APIProviders = {
    claude: {
        name: 'Claude (Anthropic)',
        baseUrl: 'https://api.anthropic.com',
        models: [
            { value: 'claude-sonnet-4-20250514', label: 'Claude Sonnet 4 (推荐)' },
            { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet' },
            { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus' }
        ],
        defaultModel: 'claude-sonnet-4-20250514',
        description: 'Anthropic官方Claude API，提供强大的对话和文本生成能力',
        apiKeyPlaceholder: 'sk-ant-xxx',
        maxTokens: 8192
    },
    glm: {
        name: 'GLM',
        baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
        models: [
            { value: 'glm-4.7', label: 'GLM-4.7 (最新推荐)' },
            { value: 'glm-4.6v-flashx', label: 'GLM-4.6V-FlashX (最强免费)' },
            { value: 'glm-4.6v-flash', label: 'GLM-4.6V-Flash (免费推荐)' },
            { value: 'glm-4.6v', label: 'GLM-4.6V (视觉版)' },
            { value: 'glm-4.5-flash', label: 'GLM-4.5 Flash (免费)' },
            { value: 'glm-4-plus', label: 'GLM-4 Plus' },
            { value: 'glm-4', label: 'GLM-4' },
            { value: 'glm-4-flash', label: 'GLM-4 Flash (高速)' },
            { value: 'glm-4-air', label: 'GLM-4 Air (轻量)' }
        ],
        defaultModel: 'glm-4.6v-flash',
        description: 'Zhipu AI GLM-4 (官方API)',
        apiKeyPlaceholder: 'Your GLM API Key',
        maxTokens: 8192
    },
    glmAnthropic: {
        name: 'GLM-4.7 (Anthropic兼容)',
        baseUrl: 'https://open.bigmodel.cn/api/anthropic',
        models: [
            { value: 'glm-4.7', label: 'GLM-4.7 (最新)' }
        ],
        defaultModel: 'glm-4.7',
        description: 'Zhipu AI GLM-4.7 专用接口（Anthropic兼容格式，仅支持4.7模型）',
        apiKeyPlaceholder: 'Your GLM API Key',
        maxTokens: 8192
    },
    openai: {
        name: 'OpenAI (GPT)',
        baseUrl: 'https://api.openai.com/v1',
        models: [
            { value: 'gpt-4o', label: 'GPT-4o (推荐)' },
            { value: 'gpt-4o-mini', label: 'GPT-4o Mini (经济)' },
            { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
            { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' }
        ],
        defaultModel: 'gpt-4o',
        description: 'OpenAI GPT series',
        apiKeyPlaceholder: 'sk-xxx',
        maxTokens: 8192
    },
    deepseek: {
        name: 'DeepSeek',
        baseUrl: 'https://api.deepseek.com/v1',
        models: [
            { value: 'deepseek-chat', label: 'DeepSeek Chat (推荐)' },
            { value: 'deepseek-coder', label: 'DeepSeek Coder' }
        ],
        defaultModel: 'deepseek-chat',
        description: 'DeepSeek LLM, cost-effective',
        apiKeyPlaceholder: 'sk-xxx',
        maxTokens: 8192
    },
    custom: {
        name: 'Custom',
        baseUrl: '',
        models: [],
        defaultModel: '',
        description: 'Custom API endpoint',
        apiKeyPlaceholder: 'Your API Key',
        maxTokens: 8192
    }
};

// ==================== 统一API调用封装 ====================
// ⚠️ DEPRECATED: 此API对象已废弃
// 原因：直接调用AI API会绕过后端队列，导致QPS限制触发
// 请使用：后端API端点 /api/generate 或 callAI() 方法
// 所有AI调用现在都通过后端队列管理，确保请求间隔≥10秒
const UnifiedAPI = {
    async call(messages, config) {
        const { provider, apiKey, baseUrl, model } = config;

        console.log('🔍 UnifiedAPI.call 被调用');
        console.log('  - provider:', provider);
        console.log('  - baseUrl:', baseUrl);
        console.log('  - model:', model);
        console.log('  - apiKey长度:', apiKey?.length || 0);
        console.log('  - messages数量:', messages.length);

        try {
            console.log('⏳ 准备调用具体API提供商...');
            let result;
            switch (provider) {
                case 'claude':
                    console.log('📡 调用 Claude API...');
                    result = await this.callClaude(messages, apiKey, baseUrl, model);
                    break;
                case 'glm':
                    console.log('📡 调用 GLM API...');
                    result = await this.callGLM(messages, apiKey, baseUrl, model);
                    break;
                case 'glmAnthropic':
                    console.log('📡 调用 GLM Anthropic API...');
                    result = await this.callGLMAnthropic(messages, apiKey, baseUrl, model);
                    break;
                case 'openai':
                case 'deepseek':
                case 'custom':
                    console.log('📡 调用 OpenAI兼容 API...');
                    result = await this.callOpenAICompatible(messages, apiKey, baseUrl, model);
                    break;
                default:
                    throw new Error(`Unsupported provider: ${provider}`);
            }
            console.log('✅ API调用成功');
            console.log('返回结果类型:', typeof result);
            console.log('返回结果长度:', result?.length || 0);
            return result;
        } catch (error) {
            console.error('❌ UnifiedAPI.call 失败:', error);
            console.error('错误堆栈:', error.stack);
            throw error;
        }
    },

    // 测试API配置
    async testConfig(config) {
        const { provider, apiKey, baseUrl, model } = config;
        const testMessage = [{ role: 'user', content: '你好，请回复"测试成功"' }];

        try {
            let response;
            switch (provider) {
                case 'claude':
                    response = await this.callClaude(testMessage, apiKey, baseUrl, model);
                    return { success: true, message: 'Claude API 测试成功！模型响应正常。', response: response.substring(0, 100) };
                case 'glm':
                    response = await this.callGLM(testMessage, apiKey, baseUrl, model);
                    return { success: true, message: 'GLM API 测试成功！模型响应正常。', response: response.substring(0, 100) };
                case 'glmAnthropic':
                    response = await this.callGLMAnthropic(testMessage, apiKey, baseUrl, model);
                    return { success: true, message: 'GLM-4.7 Anthropic API 测试成功！模型响应正常。', response: response.substring(0, 100) };
                case 'openai':
                case 'deepseek':
                case 'custom':
                    response = await this.callOpenAICompatible(testMessage, apiKey, baseUrl, model);
                    return { success: true, message: `${provider.toUpperCase()} API 测试成功！模型响应正常。`, response: response.substring(0, 100) };
                default:
                    return { success: false, message: `不支持的提供商: ${provider}` };
            }
        } catch (error) {
            let errorMsg = error.message || '未知错误';

            // 解析常见错误
            if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
                errorMsg = 'API Key 错误或无效，请检查您的API Key是否正确';
            } else if (errorMsg.includes('403') || errorMsg.includes('余额不足')) {
                errorMsg = '账户余额不足或资源包已用完，请充值或检查资源包状态';
            } else if (errorMsg.includes('404') || errorMsg.includes('Not Found')) {
                errorMsg = 'API端点或模型名称错误，请检查Base URL和模型名称';
            } else if (errorMsg.includes('model')) {
                errorMsg = '模型名称错误或不匹配，请确认模型名称是否正确';
            }

            return { success: false, message: `API 测试失败: ${errorMsg}`, error: errorMsg };
        }
    },

    async callClaude(messages, apiKey, baseUrl, model) {
        console.log('📡 callClaude 开始执行');
        console.log('  - URL:', `${baseUrl}/v1/messages`);
        console.log('  - model:', model);

        try {
            console.log('⏳ 发送fetch请求...');

            // 添加超时控制
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 300000); // 5分钟超时

            const response = await fetch(`${baseUrl}/v1/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: model,
                    max_tokens: 8192,
                    messages: messages
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            console.log('✅ Fetch响应已接收');
            console.log('  - response.ok:', response.ok);
            console.log('  - response.status:', response.status);

            if (!response.ok) {
                const error = await response.json();
                console.error('❌ Claude API错误:', error);
                throw new Error(error.error?.message || 'Claude API call failed');
            }

            console.log('⏳ 解析JSON响应...');
            const data = await response.json();
            console.log('✅ JSON解析完成');
            console.log('  - data.type:', data.type);
            console.log('  - content长度:', data.content?.length || 0);

            const result = data.content[0].text;
            console.log('✅ callClaude成功');
            console.log('  - 返回文本长度:', result?.length || 0);
            return result;
        } catch (error) {
            console.error('❌ callClaude失败:', error);
            if (error.name === 'AbortError') {
                throw new Error('Claude API请求超时（超过5分钟），请检查网络连接或稍后重试');
            }
            throw error;
        }
    },

    async callGLM(messages, apiKey, baseUrl, model) {
        console.log('📡 callGLM 开始执行');
        console.log('  - URL:', `${baseUrl}/chat/completions`);
        console.log('  - model:', model);

        try {
            console.log('⏳ 发送fetch请求到GLM API...');

            // 添加超时控制 - 增加到5分钟
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 300000); // 5分钟超时

            const response = await fetch(`${baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    max_tokens: 8192
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            console.log('✅ Fetch响应已接收');
            console.log('  - response.ok:', response.ok);
            console.log('  - response.status:', response.status);

            if (!response.ok) {
                const error = await response.json();
                console.error('❌ GLM API错误:', error);
                throw new Error(error.error?.message || error.message || 'GLM API call failed');
            }

            console.log('⏳ 解析JSON响应...');
            const data = await response.json();
            console.log('✅ JSON解析完成');
            console.log('  - choices长度:', data.choices?.length || 0);

            const result = data.choices[0].message.content;
            console.log('✅ callGLM成功');
            console.log('  - 返回文本长度:', result?.length || 0);
            return result;
        } catch (error) {
            console.error('❌ callGLM失败:', error);
            if (error.name === 'AbortError') {
                throw new Error('GLM API请求超时（超过5分钟），请检查网络连接或稍后重试');
            }
            throw error;
        }
    },

    async callGLMAnthropic(messages, apiKey, baseUrl, model) {
        console.log('📡 callGLMAnthropic 开始执行');
        console.log('  - URL:', `${baseUrl}/v1/messages`);
        console.log('  - model:', model);

        try {
            console.log('⏳ 发送fetch请求到 GLM Anthropic API...');

            // 添加超时控制 - 增加到5分钟
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 300000); // 5分钟超时

            const response = await fetch(`${baseUrl}/v1/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: model,
                    max_tokens: 8192,
                    messages: messages
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            console.log('✅ Fetch响应已接收');
            console.log('  - response.ok:', response.ok);
            console.log('  - response.status:', response.status);

            if (!response.ok) {
                const error = await response.json();
                console.error('❌ GLM Anthropic API错误:', error);
                throw new Error(error.error?.message || error.message || 'GLM Anthropic API call failed');
            }

            console.log('⏳ 解析JSON响应...');
            const data = await response.json();
            console.log('✅ JSON解析完成');
            console.log('  - content长度:', data.content?.length || 0);

            // Anthropic 格式: data.content[0].text
            const result = data.content[0].text;
            console.log('✅ callGLMAnthropic成功');
            console.log('  - 返回文本长度:', result?.length || 0);
            return result;
        } catch (error) {
            console.error('❌ callGLMAnthropic失败:', error);
            if (error.name === 'AbortError') {
                throw new Error('GLM Anthropic API请求超时（超过5分钟），请检查网络连接或稍后重试');
            }
            throw error;
        }
    },

    async callOpenAICompatible(messages, apiKey, baseUrl, model) {
        console.log('📡 callOpenAICompatible 开始执行');
        console.log('  - URL:', `${baseUrl}/chat/completions`);
        console.log('  - model:', model);

        try {
            // 添加超时控制
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 300000); // 5分钟超时

            const response = await fetch(`${baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    max_tokens: 8192
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            console.log('✅ Fetch响应已接收');
            console.log('  - response.ok:', response.ok);
            console.log('  - response.status:', response.status);

            if (!response.ok) {
                const error = await response.json();
                console.error('❌ OpenAI兼容API错误:', error);
                throw new Error(error.error?.message || error.message || 'API call failed');
            }

            console.log('⏳ 解析JSON响应...');
            const data = await response.json();
            console.log('✅ JSON解析完成');

            const result = data.choices[0].message.content;
            console.log('✅ callOpenAICompatible成功');
            console.log('  - 返回文本长度:', result?.length || 0);
            return result;
        } catch (error) {
            console.error('❌ callOpenAICompatible失败:', error);
            if (error.name === 'AbortError') {
                throw new Error('API请求超时（超过5分钟），请检查网络连接或稍后重试');
            }
            throw error;
        }
    }
};

// ==================== 阶段1: 项目初始化组件 ====================
const StageInitialization = {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">项目初始化</h2>

            <div class="space-y-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        项目名称 <span class="text-red-500">*</span>
                    </label>
                    <input type="text"
                           v-model="localData.name"
                           class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                           placeholder="例如：常平云谷智慧园区项目">
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        场景类型 <span class="text-red-500">*</span>
                    </label>
                    <select v-model="localData.scenarioType"
                            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">请选择场景类型</option>
                        <option value="智慧城市一网统管">智慧城市一网统管</option>
                        <option value="智慧园区">智慧园区</option>
                        <option value="商业综合体">商业综合体</option>
                        <option value="智慧后勤">智慧后勤</option>
                        <option value="智慧物业">智慧物业</option>
                        <option value="智慧社区">智慧社区</option>
                        <option value="智慧农业">智慧农业</option>
                        <option value="智慧医疗">智慧医疗</option>
                    </select>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            预算范围（可选）
                        </label>
                        <input type="text"
                               v-model="localData.budget"
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="例如：100-300万">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            交付时间（可选）
                        </label>
                        <input type="text"
                               v-model="localData.timeline"
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="例如：2026年6月">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            核心干系人（可选）
                        </label>
                        <input type="text"
                               v-model="localData.stakeholders"
                               class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="例如：张总、李经理">
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        方案解决对策（可选）
                    </label>
                    <textarea v-model="localData.solutionStrategy"
                              rows="4"
                              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="如果您有初步的方案想法或对策，请在此描述，无论完整与否都会作为方案设计的核心参考"></textarea>
                </div>

                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-info-circle text-blue-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-blue-800">
                            <p class="font-medium mb-1">必填项说明</p>
                            <p>项目名称和场景类型为必填项，其他信息可根据实际情况选择填写。</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="mt-8 flex justify-end">
                <button @click="handleNext"
                        :disabled="!localData.name || !localData.scenarioType"
                        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed">
                    下一步 <i class="fas fa-arrow-right ml-2"></i>
                </button>
            </div>
        </div>
    `,
    props: ['projectData'],
    data() {
        return {
            localData: {
                name: this.projectData?.name || '',
                scenarioType: this.projectData?.scenarioType || '',
                budget: this.projectData?.budget || '',
                timeline: this.projectData?.timeline || '',
                stakeholders: this.projectData?.stakeholders || '',
                solutionStrategy: this.projectData?.solutionStrategy || ''
            }
        };
    },
    methods: {
        handleNext() {
            this.$emit('next', this.localData);
        }
    }
};

// ==================== 阶段2: 资料收集组件 ====================
const StageDataCollection = {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">资料收集</h2>

            <div class="space-y-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        上传项目资料（可选）
                    </label>
                    <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors"
                         @drop.prevent="handleDrop"
                         @dragover.prevent>
                        <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600 mb-2">拖拽文件到此处</p>
                        <p class="text-sm text-gray-500">支持 PDF、Word、Excel等格式</p>
                        <input type="file" ref="fileInput" multiple class="hidden" @change="handleFileSelect">
                        <button @click="$refs.fileInput.click()"
                                class="mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
                            选择文件
                        </button>
                    </div>
                </div>

                <div v-if="localData.files.length > 0" class="bg-gray-50 rounded-lg p-4">
                    <h3 class="text-sm font-medium text-gray-700 mb-3">已上传文件</h3>
                    <div class="space-y-2">
                        <div v-for="(file, index) in localData.files" :key="index"
                             class="flex items-center justify-between bg-white p-3 rounded-md">
                            <div class="flex items-center">
                                <i :class="getFileIcon(file.type)" class="text-xl mr-3"></i>
                                <div>
                                    <p class="text-sm font-medium text-gray-900">{{ file.name }}</p>
                                    <p class="text-xs text-gray-500">{{ formatFileSize(file.size) }}</p>
                                </div>
                            </div>
                            <button @click="removeFile(index)" class="text-red-500 hover:text-red-700">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-exclamation-triangle text-yellow-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-yellow-800">
                            <p class="font-medium mb-1">可以跳过此步骤</p>
                            <p>如果您没有项目资料文件，可以直接跳过此步骤。</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="mt-8 flex justify-between">
                <button @click="$emit('back')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                    <i class="fas fa-arrow-left mr-2"></i> 上一步
                </button>
                <div class="space-x-3">
                    <button @click="handleSkip" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                        跳过
                    </button>
                    <button @click="handleNext" class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        下一步 <i class="fas fa-arrow-right ml-2"></i>
                    </button>
                </div>
            </div>
        </div>
    `,
    props: ['projectData'],
    data() {
        return {
            localData: {
                files: this.projectData?.files || []
            }
        };
    },
    methods: {
        handleDrop(e) {
            const files = Array.from(e.dataTransfer.files);
            this.addFiles(files);
        },
        handleFileSelect(e) {
            const files = Array.from(e.target.files);
            this.addFiles(files);
        },
        addFiles(files) {
            this.localData.files.push(...files);
        },
        removeFile(index) {
            this.localData.files.splice(index, 1);
        },
        handleSkip() {
            this.$emit('next', { files: [] });
        },
        handleNext() {
            this.$emit('next', this.localData);
        },
        getFileIcon(type) {
            if (type.includes('pdf')) return 'fas fa-file-pdf text-red-500';
            if (type.includes('word')) return 'fas fa-file-word text-blue-500';
            if (type.includes('excel') || type.includes('sheet')) return 'fas fa-file-excel text-green-500';
            return 'fas fa-file text-gray-500';
        },
        formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
        }
    }
};

// ==================== 阶段3-8通用组件 ====================
const GenericStage = {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">{{ title }}</h2>

            <div v-if="!loading && !result" class="space-y-6">
                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <p class="text-sm text-blue-800">{{ description }}</p>
                </div>

                <!-- 显示上一步骤的结果 -->
                <div v-if="getPreviousStageResult()" class="bg-purple-50 border border-purple-200 rounded-lg p-5">
                    <div class="flex items-center justify-between mb-3">
                        <h3 class="text-base font-semibold text-purple-900">
                            <i class="fas fa-history mr-2"></i>
                            上一步骤结果参考
                        </h3>
                        <button @click="togglePreviousResult()"
                                class="text-xs px-2 py-1 bg-white border border-purple-300 rounded-md hover:bg-purple-50">
                            {{ showPreviousResult ? '收起' : '展开' }}
                        </button>
                    </div>
                    <div v-if="showPreviousResult" class="bg-white rounded-md p-4 max-h-64 overflow-y-auto">
                        <div class="text-sm text-gray-700 whitespace-pre-wrap">{{ getPreviousStageResult() }}</div>
                    </div>
                    <div v-else class="text-sm text-purple-600">
                        <i class="fas fa-info-circle mr-1"></i>
                        点击展开查看上一步骤的分析结果
                    </div>
                </div>

                <!-- PPT参考文档说明 -->
                <div v-if="getSelectedDocumentInfo()" class="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div class="flex items-start">
                        <i class="fas fa-presentation text-green-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-green-800 flex-1">
                            <p class="font-medium mb-1">PPT将基于以下文档生成</p>
                            <div class="bg-white rounded-md p-3">
                                <p class="font-semibold">{{ getSelectedDocumentInfo().name }}</p>
                                <p class="text-xs text-gray-500 mt-1">
                                    {{ getSelectedDocumentInfo().source === 'ai' ? 'AI生成' : '导入文档' }}
                                </p>
                            </div>
                            <p class="text-xs mt-2 text-green-700">
                                <i class="fas fa-info-circle mr-1"></i>
                                如需更改，请返回"细节撰写"阶段选择其他文档
                            </p>
                        </div>
                    </div>
                </div>

                <div class="bg-gray-50 rounded-lg p-6">
                    <h3 class="font-medium text-gray-900 mb-4">执行内容</h3>
                    <ul class="space-y-2 text-sm text-gray-700">
                        <li v-for="item in tasks" :key="item"><i class="fas fa-check text-green-500 mr-2"></i>{{ item }}</li>
                    </ul>
                </div>
            </div>

            <div v-if="loading" class="space-y-4">
                <div class="animate-pulse">
                    <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div class="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
                <p class="text-gray-600 text-center">{{ loadingMessage }}</p>
            </div>

            <div v-if="result" class="space-y-6">
                <div class="bg-green-50 border border-green-200 rounded-md p-4">
                    <div class="flex justify-between items-center">
                        <div class="flex">
                            <i class="fas fa-check-circle text-green-600 mt-0.5 mr-3"></i>
                            <div class="text-sm text-green-800">
                                <p class="font-medium">{{ successMessage }}</p>
                            </div>
                        </div>
                        <button @click="toggleEditMode"
                                class="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                            <i :class="editMode ? 'fas fa-eye' : 'fas fa-edit'" class="mr-1"></i>
                            {{ editMode ? '预览模式' : '编辑模式' }}
                        </button>
                    </div>
                </div>

                <!-- 预览模式 -->
                <div v-if="!editMode" class="bg-gray-50 rounded-lg p-6 max-h-96 overflow-y-auto">
                    <div class="markdown-content text-sm" v-html="formatMarkdown(result)"></div>
                </div>

                <!-- 编辑模式 -->
                <div v-if="editMode" class="bg-white border border-gray-200 rounded-lg p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-medium text-gray-900">章节编辑</h3>
                        <div class="space-x-2">
                            <button @click="addNewItem"
                                    class="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">
                                <i class="fas fa-plus mr-1"></i>新增章节
                            </button>
                            <button @click="saveEdits"
                                    class="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                <i class="fas fa-save mr-1"></i>保存修改
                            </button>
                        </div>
                    </div>

                    <div class="space-y-3 max-h-[500px] overflow-y-auto">
                        <div v-for="(section, index) in contentItems" :key="section.id"
                             class="border rounded-lg overflow-hidden transition-shadow hover:shadow-md"
                             :style="{ marginLeft: (section.level - 1) * 20 + 'px' }">
                            <!-- 章节标题栏 -->
                            <div class="flex items-center justify-between p-3 bg-gray-50 border-b">
                                <div class="flex items-center flex-1">
                                    <button @click="toggleSection(index)"
                                            class="mr-2 text-gray-500 hover:text-gray-700">
                                        <i :class="section.collapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-down'"></i>
                                    </button>
                                    <span v-if="!section.editingTitle" class="font-medium text-gray-900">
                                        {{ section.title }}
                                    </span>
                                    <input v-else
                                           v-model="section.title"
                                           class="px-2 py-1 border border-blue-300 rounded text-sm flex-1 mr-2"
                                           @keyup.enter="saveSectionTitle(index)">
                                </div>
                                <div class="flex items-center space-x-1">
                                    <!-- 标题编辑 -->
                                    <button v-if="!section.editingTitle" @click="editSectionTitle(index)"
                                            class="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded" title="编辑标题">
                                        <i class="fas fa-heading"></i>
                                    </button>
                                    <button v-else @click="saveSectionTitle(index)"
                                            class="px-2 py-1 text-xs bg-green-600 text-white rounded" title="确认">
                                        <i class="fas fa-check"></i>
                                    </button>

                                    <!-- 展开/收起内容编辑 -->
                                    <button @click="section.editing = !section.editing"
                                            class="px-2 py-1 text-xs"
                                            :class="section.editing ? 'bg-green-600 text-white' : 'text-blue-600 hover:bg-blue-50 rounded'"
                                            :title="section.editing ? '完成编辑' : '编辑内容'">
                                        <i :class="section.editing ? 'fas fa-check' : 'fas fa-edit'"></i>
                                    </button>

                                    <!-- 添加子章节 -->
                                    <button @click="addSubSection(index)"
                                            class="px-2 py-1 text-xs text-green-600 hover:bg-green-50 rounded" title="添加子章节">
                                        <i class="fas fa-sitemap"></i>
                                    </button>

                                    <!-- 复制章节 -->
                                    <button @click="duplicateSection(index)"
                                            class="px-2 py-1 text-xs text-purple-600 hover:bg-purple-50 rounded" title="复制章节">
                                        <i class="fas fa-copy"></i>
                                    </button>

                                    <!-- 上移 -->
                                    <button @click="moveSection(index, -1)"
                                            :disabled="index === 0"
                                            class="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                                            title="上移">
                                        <i class="fas fa-arrow-up"></i>
                                    </button>

                                    <!-- 下移 -->
                                    <button @click="moveSection(index, 1)"
                                            :disabled="index === contentItems.length - 1"
                                            class="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                                            title="下移">
                                        <i class="fas fa-arrow-down"></i>
                                    </button>

                                    <!-- 删除 -->
                                    <button @click="deleteItem(index)"
                                            class="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded" title="删除章节">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>

                            <!-- 章节内容 -->
                            <div v-if="!section.collapsed" class="p-3 bg-white">
                                <!-- 编辑模式 -->
                                <textarea v-if="section.editing"
                                          v-model="section.content"
                                          rows="6"
                                          class="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                          placeholder="输入章节内容..."></textarea>
                                <!-- 预览模式 -->
                                <div v-else class="text-sm text-gray-700 whitespace-pre-wrap max-h-48 overflow-y-auto bg-gray-50 p-3 rounded">
                                    <div v-if="section.content">{{ section.content }}</div>
                                    <div v-else class="text-gray-400 italic">（此章节暂无内容）</div>
                                </div>
                            </div>
                        </div>

                        <div v-if="contentItems.length === 0" class="text-center py-12 text-gray-500">
                            <i class="fas fa-inbox text-5xl mb-3 text-gray-300"></i>
                            <p class="text-lg">暂无章节</p>
                            <p class="text-sm">点击上方"新增章节"添加内容</p>
                        </div>
                    </div>
                </div>

                <!-- 编辑提示 -->
                <div v-if="editMode" class="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-lightbulb text-yellow-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-yellow-800">
                            <p class="font-medium mb-2">章节编辑说明</p>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1">
                                <ul class="list-disc list-inside space-y-1">
                                    <li><strong>编辑标题</strong>：点击标题图标修改章节标题</li>
                                    <li><strong>编辑内容</strong>：点击编辑图标修改章节内容</li>
                                    <li><strong>添加子章节</strong>：在当前章节下添加子章节</li>
                                    <li><strong>复制章节</strong>：快速复制当前章节</li>
                                </ul>
                                <ul class="list-disc list-inside space-y-1">
                                    <li><strong>调整顺序</strong>：使用上下箭头调整章节顺序</li>
                                    <li><strong>删除章节</strong>：点击删除图标移除章节</li>
                                    <li><strong>展开/收起</strong>：点击左箭头展开或收起章节</li>
                                    <li><strong>层级缩进</strong>：子章节会自动缩进显示</li>
                                </ul>
                            </div>
                            <p class="mt-2 text-xs text-yellow-700">完成所有编辑后，点击上方"保存修改"按钮</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="mt-8 flex justify-between">
                <button @click="$emit('back')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                    <i class="fas fa-arrow-left mr-2"></i> 上一步
                </button>
                <button v-if="!loading && !result" @click="startStage"
                        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <i class="fas fa-play mr-2"></i> {{ startButtonText }}
                </button>
                <button v-if="result" @click="handleNext"
                        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    确认并继续 <i class="fas fa-arrow-right mr-2"></i>
                </button>
            </div>
        </div>
    `,
    props: ['title', 'description', 'loadingMessage', 'successMessage', 'startButtonText', 'tasks', 'projectData', 'stageName'],
    inject: ['executeStage'],
    data() {
        return {
            loading: false,
            result: null,
            editMode: false,
            contentItems: [],
            showPreviousResult: false
        };
    },
    mounted() {
        // 恢复历史结果（如果存在）
        this.restoreHistory();
    },
    watch: {
        // 监听projectData变化，重新加载历史
        'projectData': {
            handler() {
                this.restoreHistory();
            },
            deep: true
        }
    },
    methods: {
        restoreHistory() {
            // 从projectData中获取当前阶段的历史结果
            const stageResult = this.projectData?.[this.stageName];
            if (stageResult && stageResult !== this.result) {
                this.result = stageResult;
                this.parseContent(stageResult);
                console.log(`已恢复阶段 ${this.stageName} 的历史记录`);
            }
        },
        async startStage() {
            this.loading = true;
            try {
                const result = await this.executeStage(this.stageName, this.projectData);
                this.result = result;
                this.parseContent(result);
            } catch (error) {
                alert('执行失败：' + error.message);
            } finally {
                this.loading = false;
            }
        },

        parseContent(text) {
            if (!text) {
                this.contentItems = [];
                return;
            }

            // 按章节结构解析内容
            const lines = text.split('\n');
            const sections = [];
            let currentSection = null;
            let currentContent = [];
            let sectionIndex = 0;

            for (let line of lines) {
                // 检测标题（#, ##, ###等）
                const headerMatch = line.match(/^(#{1,6})\s+(.*)/);
                if (headerMatch) {
                    // 保存上一个章节
                    if (currentSection) {
                        currentSection.content = currentContent.join('\n').trim();
                        sections.push(currentSection);
                    }

                    // 创建新章节
                    const level = headerMatch[1].length;
                    currentSection = {
                        id: sectionIndex++,
                        level: level,
                        title: line.trim(),
                        content: '',
                        editing: false,
                        collapsed: false
                    };
                    currentContent = [];
                } else {
                    // 累积内容
                    currentContent.push(line);
                }
            }

            // 保存最后一个章节
            if (currentSection) {
                currentSection.content = currentContent.join('\n').trim();
                sections.push(currentSection);
            }

            // 如果没有检测到章节结构，整个作为一个章节
            if (sections.length === 0) {
                sections.push({
                    id: 0,
                    level: 1,
                    title: '# 整体内容',
                    content: text,
                    editing: false,
                    collapsed: false
                });
            }

            this.contentItems = sections;
        },

        rebuildContent() {
            return this.contentItems.map(section => {
                return `${section.title}\n\n${section.content}`;
            }).join('\n\n');
        },

        toggleEditMode() {
            this.editMode = !this.editMode;
            if (this.editMode) {
                this.parseContent(this.result);
            }
        },

        editItem(index) {
            // 章节编辑：切换编辑状态
            this.contentItems[index].editing = !this.contentItems[index].editing;
        },

        cancelEdit(index) {
            // 取消编辑：重置为原始内容
            const section = this.contentItems[index];
            section.editing = false;
            section.editingTitle = false;
        },

        confirmEdit(index) {
            // 确认编辑：保存当前内容
            this.contentItems[index].editing = false;
        },


        deleteItem(index) {
            if (confirm('确定要删除这个项目吗？')) {
                this.contentItems.splice(index, 1);
            }
        },

        addNewItem() {
            // 添加新章节
            const newSection = {
                id: Date.now(),
                level: 2,
                title: '## 新章节',
                content: '',
                editing: true,
                collapsed: false
            };
            this.contentItems.push(newSection);
        },

        addSubSection(parentIndex) {
            // 添加子章节
            const parent = this.contentItems[parentIndex];
            const newSection = {
                id: Date.now(),
                level: Math.min(parent.level + 1, 6),
                title: `${'#'.repeat(Math.min(parent.level + 1, 6))} 新子章节`,
                content: '',
                editing: true,
                collapsed: false
            };
            this.contentItems.splice(parentIndex + 1, 0, newSection);
        },

        moveSection(index, direction) {
            const newIndex = index + direction;
            if (newIndex < 0 || newIndex >= this.contentItems.length) return;
            const temp = this.contentItems[index];
            this.contentItems[index] = this.contentItems[newIndex];
            this.contentItems[newIndex] = temp;
        },

        duplicateSection(index) {
            const section = JSON.parse(JSON.stringify(this.contentItems[index]));
            section.id = Date.now();
            section.title = section.title.replace(/^(#+\s+)/, '$1副本：');
            this.contentItems.splice(index + 1, 0, section);
        },

        editSectionTitle(index) {
            this.contentItems[index].editingTitle = true;
            this.contentItems[index].originalTitle = this.contentItems[index].title;
        },

        saveSectionTitle(index) {
            this.contentItems[index].editingTitle = false;
        },

        cancelSectionTitle(index) {
            this.contentItems[index].title = this.contentItems[index].originalTitle;
            this.contentItems[index].editingTitle = false;
        },

        toggleSection(index) {
            this.contentItems[index].collapsed = !this.contentItems[index].collapsed;
        },


        saveEdits() {
            this.result = this.rebuildContent();
            this.editMode = false;
            alert('内容已保存！您可以继续预览或进入下一阶段。');
        },

        handleNext() {
            // 如果在编辑模式下，检查内容是否真的被修改
            if (this.editMode) {
                const currentContent = this.rebuildContent();
                // 比较内容是否改变（去除空白字符比较）
                const isModified = currentContent.trim() !== this.result.trim();

                if (isModified) {
                    const confirmed = confirm('您有未保存的编辑内容，是否保存后继续？\n\n点击"确定"保存修改\n点击"取消"放弃修改');
                    if (confirmed) {
                        this.result = currentContent;
                        this.editMode = false;
                    } else {
                        // 不保存，恢复原始内容
                        this.parseContent(this.result);
                        this.editMode = false;
                    }
                } else {
                    // 内容未修改，直接退出编辑模式
                    this.editMode = false;
                }
            }

            this.$emit('next', { [this.stageName]: this.result });
        },

        handleBack() {
            // 如果在编辑模式下，提示用户保存或放弃修改
            if (this.editMode) {
                const confirmed = confirm('您有未保存的编辑内容，是否返回？\n\n点击"确定"放弃修改并返回\n点击"取消"继续编辑');
                if (!confirmed) {
                    return; // 用户选择取消，不返回
                }
            }
            this.$emit('back');
        },

        getPreviousStageResult() {
            // 根据当前stageName获取上一步骤的结果
            const stageMapping = {
                'requirementAnalysis': 'fileAnalyses', // 需求分析参考资料收集的文件分析
                'solutionDesign': 'requirementAnalysis', // 方案设计参考需求分析结果
                'outlineGeneration': 'solutionDesign', // 大纲生成参考方案设计
                'detailWriting': 'outlineGeneration', // 细节撰写参考大纲
                'pptGeneration': 'detailWriting', // PPT生成参考细节撰写
                'finalOutput': 'pptGeneration' // 最终输出参考PPT生成
            };

            const previousStageKey = stageMapping[this.stageName];
            if (!previousStageKey) {
                return null;
            }

            // 如果是fileAnalyses，需要特殊处理
            if (previousStageKey === 'fileAnalyses') {
                const fileAnalyses = this.projectData?.fileAnalyses;
                if (fileAnalyses && fileAnalyses.length > 0) {
                    // 只返回已采纳的文件分析结果
                    const adoptedAnalyses = fileAnalyses
                        .filter(file => file.adopted !== false)
                        .map(file => `### ${file.name}\n${file.analysis}`)
                        .join('\n\n');
                    return adoptedAnalyses || null;
                }
                return null;
            }

            // 其他情况直接返回对应步骤的结果
            const result = this.projectData?.[previousStageKey];
            return result || null;
        },

        togglePreviousResult() {
            this.showPreviousResult = !this.showPreviousResult;
        },

        getSelectedDocumentInfo() {
            // 获取细节撰写阶段选择的文档
            if (this.projectData?.detailWritingDocuments && this.projectData.detailWritingDocuments.length > 0) {
                const selectedDoc = this.projectData.detailWritingDocuments.find(d => d.selectedForPPT) ||
                                  this.projectData.detailWritingDocuments[0];
                return selectedDoc || null;
            }
            return null;
        },

        formatMarkdown(text) {
            if (!text) return '';
            // 使用 marked.js 进行Markdown渲染
            if (typeof marked !== 'undefined') {
                try {
                    return marked.parse(text);
                } catch (e) {
                    console.warn('Markdown解析失败，使用简单格式:', e);
                }
            }
            // 如果marked.js不可用，回退到简单格式
            return text
                .replace(/^### (.*$)/gim, '<h3>$1</h3>')
                .replace(/^## (.*$)/gim, '<h2>$1</h2>')
                .replace(/^# (.*$)/gim, '<h1>$1</h1>')
                .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
                .replace(/\n/gim, '<br>');
        }
    }
};

// ==================== 阶段8: 最终输出组件 ====================
const StageFinalOutput = {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">最终输出</h2>

            <div v-if="!loading && !finalOutputs" class="space-y-6">
                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-file-export text-blue-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-blue-800">
                            <p class="font-medium mb-1">即将生成最终文档</p>
                            <p>智能体将生成完整的方案文档、核心信息总览表和实施关键节点提示表。</p>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="bg-white border border-gray-200 rounded-lg p-4">
                        <i class="fas fa-file-alt text-3xl text-blue-600 mb-3"></i>
                        <h3 class="font-medium text-gray-900 mb-2">完整方案细节文档</h3>
                        <p class="text-sm text-gray-600">Markdown格式</p>
                    </div>
                    <div class="bg-white border border-gray-200 rounded-lg p-4">
                        <i class="fas fa-table text-3xl text-green-600 mb-3"></i>
                        <h3 class="font-medium text-gray-900 mb-2">方案核心信息总览表</h3>
                        <p class="text-sm text-gray-600">结构化表格</p>
                    </div>
                    <div class="bg-white border border-gray-200 rounded-lg p-4">
                        <i class="fas fa-tasks text-3xl text-purple-600 mb-3"></i>
                        <h3 class="font-medium text-gray-900 mb-2">实施关键节点提示表</h3>
                        <p class="text-sm text-gray-600">时间节点表</p>
                    </div>
                </div>
            </div>

            <div v-if="loading" class="space-y-4">
                <div class="animate-pulse">
                    <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div class="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
                <p class="text-gray-600 text-center">正在生成最终文档...</p>
            </div>

            <div v-if="finalOutputs" class="space-y-6">
                <div class="bg-green-50 border border-green-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-check-circle text-green-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-green-800">
                            <p class="font-medium">项目方案设计完成！</p>
                        </div>
                    </div>
                </div>

                <div class="space-y-4">
                    <div v-for="(output, key) in finalOutputs" :key="key"
                         class="bg-gray-50 rounded-lg p-6">
                        <h3 class="font-medium text-gray-900 mb-4">{{ getOutputTitle(key) }}</h3>
                        <div class="markdown-content text-sm max-h-64 overflow-y-auto"
                             v-html="formatMarkdown(output)"></div>
                        <button @click="downloadFile(key, output)"
                                class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">
                            <i class="fas fa-download mr-2"></i> 下载 {{ getOutputTitle(key) }}
                        </button>
                    </div>
                </div>
            </div>

            <div class="mt-8 flex justify-between">
                <button @click="$emit('back')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                    <i class="fas fa-arrow-left mr-2"></i> 上一步
                </button>
                <button v-if="!loading && !finalOutputs" @click="generateOutputs"
                        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <i class="fas fa-file-export mr-2"></i> 生成最终文档
                </button>
                <button v-if="finalOutputs" @click="$emit('complete')"
                        class="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                    <i class="fas fa-check mr-2"></i> 完成项目
                </button>
            </div>
        </div>
    `,
    props: ['projectData'],
    inject: ['executeStage'],
    data() {
        return {
            loading: false,
            finalOutputs: null
        };
    },
    methods: {
        async generateOutputs() {
            // 验证项目数据
            if (!this.projectData || !this.projectData.name || !this.projectData.scenarioType) {
                alert('项目信息不完整，请先完成前面的阶段');
                return;
            }

            this.loading = true;
            try {
                const result = await this.executeStage('finalOutput', this.projectData);
                this.finalOutputs = {
                    fullDocument: result,
                    summaryTable: this.generateSummaryTable(),
                    implementationNodes: this.generateImplementationNodes()
                };
            } catch (error) {
                alert('生成失败：' + error.message);
            } finally {
                this.loading = false;
            }
        },
        generateSummaryTable() {
            return `| 章节编号 | 核心主题 | 核心技术融合点 |\n|---------|---------|---------------|\n| 1 | 项目概述 | - |\n| 2 | 总体设计 | 万物互联引擎 |`;
        },
        generateImplementationNodes() {
            return `| 实施阶段 | 核心工作 | 时间周期参考 |\n|---------|---------|--------------|\n| 第一阶段 | 需求调研 | 2-4周 |\n| 第二阶段 | 平台搭建 | 4-8周 |`;
        },
        getOutputTitle(key) {
            const titles = {
                fullDocument: '完整方案细节文档',
                summaryTable: '方案核心信息总览表',
                implementationNodes: '实施关键节点提示表'
            };
            return titles[key] || key;
        },
        downloadFile(key, content) {
            const blob = new Blob([content], { type: 'text/markdown' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${this.getOutputTitle(key)}.md`;
            a.click();
            URL.revokeObjectURL(url);
        },
        formatMarkdown(text) {
            if (!text) return '';
            return text
                .replace(/^### (.*$)/gim, '<h3>$1</h3>')
                .replace(/^## (.*$)/gim, '<h2>$1</h2>')
                .replace(/^# (.*$)/gim, '<h1>$1</h1>')
                .replace(/\|.*\|/gim, (match) => {
                    const cells = match.split('|').filter(cell => cell.trim());
                    return '<tr>' + cells.map(cell => `<td>${cell}</td>`).join('') + '</tr>';
                })
                .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
                .replace(/\n/gim, '<br>');
        }
    }
};

// ==================== Vue应用主实例 ====================
const { createApp } = Vue;

createApp({
    data() {
        return {
            APIProviders: APIProviders, // 暴露给模板使用
            currentStage: 0,
            projectData: {
                name: '',
                scenarioType: '',
                budget: '',
                timeline: '',
                stakeholders: '',
                solutionStrategy: '',
                files: []
            },
            stages: [
                { name: '项目初始化', status: 'in-progress' },
                { name: '资料收集', status: 'pending' },
                { name: '需求分析', status: 'pending' },
                { name: '方案设计', status: 'pending' },
                { name: '大纲生成', status: 'pending' },
                { name: '细节撰写', status: 'pending' },
                { name: 'PPT生成', status: 'pending' },
                { name: '最终输出', status: 'pending' }
            ],
            // API配置初始化 - 从localStorage读取，如果没有则使用默认值
            apiProvider: localStorage.getItem('api_provider') || 'glm',
            apiKey: localStorage.getItem('api_key') || '',
            apiBaseUrl: localStorage.getItem('api_base_url') || '',
            apiModel: localStorage.getItem('api_model') || '',
            backendBaseUrl: localStorage.getItem('backend_base_url') || window.location.origin,
            showApiConfig: false,
            showAdvancedSettings: false,
            loading: false,
            loadingMessage: '',
            // 搜索服务配置
            searchProvider: localStorage.getItem('searchProvider') || 'wikipedia',
            searchApiKey: localStorage.getItem('searchApiKey') || '',
            searchEndpoint: localStorage.getItem('searchEndpoint') || 'http://localhost:3000/api/search',
            googleSearchEngineId: localStorage.getItem('googleSearchEngineId') || '',
            // 搜索服务实例
            searchService: null,
            // 搜索服务测试状态
            testingSearchService: false,
            searchTestResult: '',
            searchTestSuccess: false,
            // 服务状态监控
            serviceStatus: {
                backend: { online: false, checking: false },
                search: { online: false, checking: false }
            }
        };
    },
    mounted() {
        // 初始化搜索服务
        this.initializeSearchService();

        // 检查服务状态
        this.checkAllServices();

        // 将app实例暴露到全局，供Agent使用
        window.app = this;

        // 初始同步 projectData 到 localStorage（供监视器使用）
        this.syncProjectDataToStorage();
    },
    computed: {
        currentProjectName() {
            return this.projectData.name || '未命名项目';
        },
        hasOfflineServices() {
            return !this.serviceStatus.backend.online || !this.serviceStatus.search.online;
        }
    },
    watch: {
        // 监听 projectData 变化，自动同步到 localStorage（供监视器使用）
        projectData: {
            handler(newData) {
                if (newData && Object.keys(newData).length > 0) {
                    this.syncProjectDataToStorage();
                }
            },
            deep: true
        },
        // 监听当前阶段变化
        currentStage(newStage) {
            if (newStage) {
                localStorage.setItem('smartcity_currentStage', newStage);
            }
        }
    },
    methods: {
        handleProviderChange() {
            const provider = APIProviders[this.apiProvider];
            this.apiBaseUrl = provider.baseUrl;
            this.apiModel = provider.defaultModel;
        },

        // 同步 projectData 到 localStorage（供监视器使用）
        syncProjectDataToStorage() {
            try {
                // 深拷贝 projectData，避免循环引用
                const dataToStore = JSON.parse(JSON.stringify(this.projectData));
                localStorage.setItem('smartcity_projectData', JSON.stringify(dataToStore));

                // 同步当前阶段
                if (this.currentStage) {
                    localStorage.setItem('smartcity_currentStage', this.currentStage);
                }

                console.log('🔄 [数据同步] projectData 已同步到 localStorage');
            } catch (e) {
                console.error('❌ [数据同步] 同步失败:', e);
            }
        },

        getAvailableModels() {
            const provider = APIProviders[this.apiProvider];
            if (this.apiProvider === 'custom') {
                return [{ value: 'custom', label: '自定义模型' }];
            }
            return provider.models;
        },

        getApiKeyPlaceholder() {
            const provider = APIProviders[this.apiProvider];
            return provider ? provider.apiKeyPlaceholder : '请输入API Key';
        },

        getBaseUrlPlaceholder() {
            const provider = APIProviders[this.apiProvider];
            if (this.apiProvider === 'custom') {
                return 'https://your-api-endpoint.com';
            }
            return provider ? provider.baseUrl : '';
        },

        getProviderTitle() {
            const provider = APIProviders[this.apiProvider];
            return provider ? provider.name : '';
        },

        getProviderDescription() {
            const provider = APIProviders[this.apiProvider];
            return provider ? provider.description : '';
        },

        // ==================== 搜索服务相关方法 ====================

        handleSearchProviderChange() {
            console.log('🔍 搜索提供商切换为:', this.searchProvider);
            // 清空相关配置
            if (this.searchProvider === 'none') {
                this.searchApiKey = '';
                this.searchEndpoint = '';
                this.googleSearchEngineId = '';
            }
        },

        getSearchApiKeyPlaceholder() {
            const placeholders = {
                'baidu': '请输入百度API Key或Access Key (AK)',
                'bing': '请输入Bing Search API Key (从Azure获取)',
                'google': '请输入Google API Key',
                'custom': '请输入自定义API Key'
            };
            return placeholders[this.searchProvider] || '请输入API Key';
        },

        initializeSearchService() {
            if (typeof SearchServiceManager !== 'undefined') {
                const searchManager = window.globalSearchManager;

                if (this.searchProvider !== 'none') {
                    searchManager.configure(
                        this.searchProvider,
                        this.searchApiKey,
                        this.searchEndpoint
                    );
                    console.log('✅ 搜索服务已初始化（全局管理器）');
                } else {
                    console.log('ℹ️ 搜索服务未配置（仅使用AI知识库）');
                }

                // 保留对searchService的引用以兼容旧代码
                this.searchService = searchManager.searchService;
            } else {
                console.warn('⚠️ SearchServiceManager未加载');
            }
        },

        getSearchProviderTitle() {
            const titles = {
                'none': '未配置（仅AI知识库）',
                'baidu': '百度搜索',
                'bing': 'Bing Web Search',
                'google': 'Google Custom Search',
                'custom': '自定义搜索API'
            };
            return titles[this.searchProvider] || this.searchProvider;
        },

        /**
         * 测试搜索服务配置
         */
        async testSearchService() {
            console.log('🔍 [testSearchService] 开始测试搜索服务');

            // Wikipedia不需要API Key
            if (this.searchProvider !== 'wikipedia' && !this.searchApiKey) {
                this.searchTestResult = '请先输入搜索API Key';
                this.searchTestSuccess = false;
                return;
            }

            if (this.searchProvider === 'google' && !this.googleSearchEngineId) {
                this.searchTestResult = '使用Google搜索需要配置搜索引擎ID (CX)';
                this.searchTestSuccess = false;
                return;
            }

            if (this.searchProvider === 'custom' && !this.searchEndpoint) {
                this.searchTestResult = '使用自定义搜索需要配置API端点';
                this.searchTestSuccess = false;
                return;
            }

            this.testingSearchService = true;
            this.searchTestResult = '';
            this.searchTestSuccess = false;

            try {
                // 使用全局管理器进行测试
                const searchManager = window.globalSearchManager;

                // 临时配置测试参数
                searchManager.configure(
                    this.searchProvider,
                    this.searchApiKey,
                    this.searchEndpoint
                );

                // 如果是Google，额外设置搜索引擎ID
                if (this.searchProvider === 'google') {
                    localStorage.setItem('googleSearchEngineId', this.googleSearchEngineId);
                }

                console.log(`  - 搜索提供商: ${this.searchProvider}`);
                if (this.searchApiKey) {
                    console.log(`  - API Key: ${this.searchApiKey.substring(0, 10)}...`);
                }

                // 执行测试搜索
                const testQuery = '智慧城市';
                console.log(`  - 测试查询: ${testQuery}`);

                const testResult = await searchManager.testSearch(testQuery);

                if (testResult.success) {
                    this.searchTestSuccess = true;
                    const results = testResult.results || [];
                    this.searchTestResult = `测试成功！找到 ${results.length} 条结果，例如："${results[0]?.title?.substring(0, 30) || ''}..."`;

                    // 显示第一条结果详情
                    console.log('  ✅ 搜索服务测试通过');
                    if (results[0]) {
                        console.log(`     - 标题: ${results[0].title}`);
                        console.log(`     - URL: ${results[0].url}`);
                    }

                } else {
                    this.searchTestSuccess = false;
                    this.searchTestResult = testResult.message || '搜索服务连接失败';
                    console.warn('  ⚠️ 搜索服务测试失败:', testResult.message);
                }

            } catch (error) {
                console.error('  ❌ 搜索服务测试失败:', error);

                this.searchTestSuccess = false;

                // 提供更友好的错误信息
                let errorMessage = '搜索服务测试失败';

                if (error.message.includes('CORS') || error.message.includes('cors')) {
                    errorMessage = 'CORS跨域错误。如果您使用百度API，需要配置代理服务器。参考文档：proxy-server/README.md';
                } else if (error.message.includes('401') || error.message.includes('403')) {
                    errorMessage = 'API Key无效或已过期。请检查您的API Key配置';
                } else if (error.message.includes('404')) {
                    errorMessage = 'API端点不存在。请检查端点URL是否正确';
                } else if (error.message.includes('network') || error.message.includes('fetch')) {
                    errorMessage = '网络连接失败。请检查网络连接和API端点是否可访问';
                } else {
                    errorMessage = `搜索失败: ${error.message}`;
                }

                this.searchTestResult = errorMessage;
            } finally {
                this.testingSearchService = false;
            }
        },

        saveApiConfig() {
            if (!this.apiKey) {
                alert('请输入API Key');
                return;
            }

            if (this.apiProvider === 'custom' && !this.apiBaseUrl) {
                alert('自定义模式下请输入API Base URL');
                return;
            }

            // 确保model有值
            if (!this.apiModel) {
                this.handleProviderChange();
            }

            localStorage.setItem('api_provider', this.apiProvider);
            localStorage.setItem('api_key', this.apiKey);
            localStorage.setItem('api_base_url', this.apiBaseUrl);
            localStorage.setItem('api_model', this.apiModel);

            // 保存后端服务器地址
            if (this.backendBaseUrl) {
                localStorage.setItem('backend_base_url', this.backendBaseUrl);
                // 更新PPTManager的后端地址
                if (this.pptManager) {
                    this.pptManager.setBackendUrl(this.backendBaseUrl);
                }
            }

            // 保存搜索服务配置
            localStorage.setItem('searchProvider', this.searchProvider);
            localStorage.setItem('searchApiKey', this.searchApiKey);
            localStorage.setItem('searchEndpoint', this.searchEndpoint);
            localStorage.setItem('googleSearchEngineId', this.googleSearchEngineId);

            // 重新初始化搜索服务
            this.initializeSearchService();

            this.showApiConfig = false;
            let message = `AI配置已保存\n提供商: ${this.getProviderTitle()}\n模型: ${this.apiModel}`;
            if (this.searchProvider !== 'none') {
                message += `\n\n搜索服务: ${this.getSearchProviderTitle()}`;
            }
            alert(message);
        },

        // 打开日志查看器
        openLogViewer() {
            console.log('📂 打开日志查看器');
            console.log('  - orchestrator存在:', !!this.orchestrator);
            console.log('  - logger存在:', !!this.orchestrator?.logger);
            console.log('  - 日志数量:', this.orchestrator?.logger?.logs?.length || 0);

            // 保存当前logger到window，供日志查看器使用
            if (this.orchestrator && this.orchestrator.logger) {
                // 将logger保存到localStorage，供日志查看器使用
                const loggerData = {
                    sessionId: this.orchestrator.logger.sessionId,
                    startTime: this.orchestrator.logger.startTime,
                    logs: this.orchestrator.logger.logs
                };
                localStorage.setItem('dataChainLogger', JSON.stringify(loggerData));

                window.lastLogger = this.orchestrator.logger;
                console.log('✅ logger已保存到 localStorage');
                console.log('  - 日志数量:', window.lastLogger.logs.length);
            } else {
                console.warn('⚠️ orchestrator或logger不存在，无法打开日志');
                alert('Agent系统未初始化，无法查看日志');
                return;
            }

            // 在新窗口打开日志查看器
            window.open('log-viewer.html', '_blank');
        },

        async testApiConfig() {
            if (!this.apiKey) {
                alert('请先输入API Key');
                return;
            }

            if (this.apiProvider === 'custom' && !this.apiBaseUrl) {
                alert('请先输入API Base URL');
                return;
            }

            // 显示加载提示
            const loadingMsg = '正在测试API连接，请稍候...';
            this.loadingMessage = loadingMsg;
            this.loading = true;

            const config = {
                provider: this.apiProvider,
                apiKey: this.apiKey,
                baseUrl: this.apiBaseUrl || APIProviders[this.apiProvider].baseUrl,
                model: this.apiModel || APIProviders[this.apiProvider].defaultModel
            };

            try {
                const result = await UnifiedAPI.testConfig(config);

                if (result.success) {
                    let message = `✓ ${result.message}\n\n`;
                    message += `配置信息:\n`;
                    message += `提供商: ${this.getProviderTitle()}\n`;
                    message += `模型: ${config.model}\n`;
                    message += `Base URL: ${config.baseUrl}\n`;
                    if (result.response) {
                        message += `\n模型响应预览:\n${result.response}...`;
                    }
                    alert(message);
                } else {
                    alert(`✗ ${result.message}\n\n请检查您的配置并重试。`);
                }
            } catch (error) {
                alert(`测试失败: ${error.message}`);
            } finally {
                this.loading = false;
            }
        },

        // 检查所有服务状态
        async checkAllServices() {
            // 检查后端服务
            this.serviceStatus.backend.checking = true;
            try {
                const response = await fetch(`${this.backendBaseUrl}/health`, {
                    method: 'GET',
                    timeout: 3000
                }).catch(() => null);
                this.serviceStatus.backend.online = response && response.ok;
            } catch (error) {
                this.serviceStatus.backend.online = false;
            } finally {
                this.serviceStatus.backend.checking = false;
            }

            // 检查搜索代理服务
            this.serviceStatus.search.checking = true;
            try {
                const response = await fetch('http://localhost:3000/health', {
                    method: 'GET',
                    timeout: 3000
                }).catch(() => null);
                this.serviceStatus.search.online = response && response.ok;
            } catch (error) {
                this.serviceStatus.search.online = false;
            } finally {
                this.serviceStatus.search.checking = false;
            }

            // 如果有服务离线，显示警告
            if (this.hasOfflineServices) {
                console.warn('检测到部分服务离线');
            }
        },

        handleStageComplete(data) {
            console.log('📦 [handleStageComplete] 接收到数据，准备合并到projectData');
            console.log('📦 [handleStageComplete] 接收到的data keys:', Object.keys(data));
            console.log('📦 [handleStageComplete] 当前阶段:', this.currentStage, '-', this.stages[this.currentStage]?.name);

            // 详细检查数据内容
            for (let key in data) {
                if (typeof data[key] === 'string') {
                    console.log(`  - ${key}: 字符串 (${data[key].length} 字符)`);
                } else if (Array.isArray(data[key])) {
                    console.log(`  - ${key}: 数组 (${data[key].length} 项)`);
                } else if (typeof data[key] === 'object') {
                    console.log(`  - ${key}: 对象`);
                } else {
                    console.log(`  - ${key}: ${typeof data[key]}`);
                }
            }

            // 特别检查 requirementAnalysis 字段
            if (data.requirementAnalysis) {
                console.log('✅ [handleStageComplete] requirementAnalysis 存在于data中');
                console.log('   长度:', data.requirementAnalysis.length);
            } else {
                console.log('❌ [handleStageComplete] requirementAnalysis 不存在于data中');
            }

            // 保存当前阶段的历史记录
            this.saveStageHistory(this.currentStage, data);

            // 使用DataFlowTracker记录和验证数据完整性
            const stageKey = this.getStageKey(this.currentStage);
            const stageResult = data[stageKey] || data;

            console.log('========================================');
            console.log(`📊 [数据流追踪] 阶段完成: ${stageKey}`);
            console.log('========================================');

            // 记录阶段结果到DataFlowTracker
            if (window.dataFlowTracker) {
                window.dataFlowTracker.recordStageCompletion(stageKey, stageResult, this.projectData);

                // 验证数据完整性
                window.dataFlowTracker.validateDataIntegrity(stageKey, this.projectData);
            }

            // ========== 特殊处理：资料收集阶段的数据转换 ==========
            // 问题：data-collection-enhanced.js 发出的数据使用 analysisResult 字段
            // 但系统期望的是 mergedAnalysisContent 和 fileAnalyses (analysis字段)
            if (this.currentStage === 1 && data.files && data.files.length > 0) {
                console.log('📋 [资料收集] 处理文件分析结果...');

                // 创建 fileAnalyses (使用 analysis 字段而非 analysisResult)
                const fileAnalyses = data.files.map(f => ({
                    name: f.name,
                    size: f.size,
                    type: f.type,
                    analysis: f.analysisResult || '',  // analysisResult → analysis
                    analyzed: f.analyzed,
                    lastModified: f.lastModified,
                    uploadTime: f.uploadTime
                }));

                // 创建 mergedAnalysisContent (合并所有分析结果)
                const mergedAnalysisContent = this.mergeFileAnalyses(fileAnalyses);

                console.log(`  ✓ 创建 fileAnalyses: ${fileAnalyses.length} 个文件`);
                console.log(`  ✓ 创建 mergedAnalysisContent: ${mergedAnalysisContent.length} 字符`);

                // 添加到 data 中
                data.fileAnalyses = fileAnalyses;
                data.mergedAnalysisContent = mergedAnalysisContent;
            }
            // ========== 特殊处理结束 ==========

            // 更新项目数据
            Object.assign(this.projectData, data);
            this.stages[this.currentStage].status = 'completed';

            // 验证合并后的数据
            console.log('📦 [handleStageComplete] 合并后检查:');
            for (let key in data) {
                if (typeof data[key] === 'string') {
                    console.log(`  - projectData.${key}长度: ${data[key].length} 字符 ✅`);
                } else if (data[key] && typeof data[key] === 'object') {
                    console.log(`  - projectData.${key}类型: ${typeof data[key]} ✅`);
                }
            }
            console.log('========================================');
            console.log('');

            if (this.currentStage < this.stages.length - 1) {
                this.currentStage++;
                this.stages[this.currentStage].status = 'in-progress';
            }

            this.saveProjectState();
        },

        saveStageHistory(stageIndex, data) {
            // 初始化历史记录
            if (!this.projectData.stageHistory) {
                this.projectData.stageHistory = {};
            }

            // 获取阶段名称
            const stageName = this.getStageKey(stageIndex);

            // 保存当前状态的快照
            this.projectData.stageHistory[stageName] = {
                timestamp: new Date().toISOString(),
                data: JSON.parse(JSON.stringify(data)) // 深拷贝
            };

            console.log(`已保存阶段 "${stageName}" 的历史记录`);
        },

        getStageKey(stageIndex) {
            const keys = [
                'projectInit',
                'dataCollection',
                'requirementAnalysis',
                'solutionDesign',
                'outlineGeneration',
                'detailWriting',
                'pptGeneration',
                'finalOutput'
            ];
            return keys[stageIndex] || `stage${stageIndex}`;
        },

        restoreStageHistory(stageIndex) {
            const stageName = this.getStageKey(stageIndex);
            const history = this.projectData.stageHistory?.[stageName];

            if (history && history.data) {
                console.log(`恢复阶段 "${stageName}" 的历史记录`);
                // 合并历史数据到projectData
                Object.assign(this.projectData, history.data);
                return true;
            }

            console.log(`未找到阶段 "${stageName}" 的历史记录`);
            return false;
        },


        handleProjectComplete() {
            alert('项目方案设计已完成！');
            this.stages[this.currentStage].status = 'completed';
            this.saveProjectState();
        },

        navigateToStage(index) {
            if (this.canNavigateToStage(index)) {
                // 如果返回之前的阶段，恢复历史记录
                if (index < this.currentStage) {
                    this.restoreStageHistory(index);
                }

                this.currentStage = index;
            }
        },

        canNavigateToStage(index) {
            return index <= this.currentStage + 1 && this.stages[index].status !== 'pending';
        },

        getStageClass(index) {
            const stage = this.stages[index];
            if (stage.status === 'completed') {
                return 'bg-green-500 text-white';
            } else if (index === this.currentStage) {
                return 'bg-blue-600 text-white';
            } else {
                return 'bg-gray-200 text-gray-600';
            }
        },

        async executeStage(stageName, projectData) {
            console.log('📍 executeStage 开始执行');
            console.log('  - stageName:', stageName);
            console.log('  - projectData.name:', projectData?.name);
            console.log('  - Orchestrator存在:', !!this.orchestrator);
            console.log('  - window.AgentSystem存在:', !!window.AgentSystem);

            // 如果Agent系统可用，使用Agent执行
            if (this.orchestrator && window.AgentSystem) {
                console.log('✅ 使用Agent系统执行');
                return await this.executeStageWithAgent(stageName, projectData);
            }

            // 否则使用传统方式
            console.log('⚠️ Agent系统不可用，使用传统API调用');
            return await this.executeStageTraditional(stageName, projectData);
        },

        // 使用Agent系统执行阶段
        async executeStageWithAgent(stageName, projectData) {
            console.log(`🤖 执行阶段: ${stageName} (使用Agent)`);
            console.log(`📊 Orchestrator存在: ${!!this.orchestrator}`);
            console.log(`📊 Logger存在: ${!!this.orchestrator?.logger}`);
            console.log(`📊 当前日志数量: ${this.orchestrator?.logger?.logs?.length || 0}`);
            console.log(`📊 projectData包含的字段:`, Object.keys(projectData));

            // 对于方案设计阶段，额外检查需求分析结果是否存在
            if (stageName === 'solutionDesign') {
                console.log(`🔍 [方案设计] 检查需求分析结果:`);
                console.log(`  - projectData.requirementAnalysis存在: ${!!projectData.requirementAnalysis}`);
                console.log(`  - projectData.mergedAnalysisContent存在: ${!!projectData.mergedAnalysisContent}`);
                console.log(`  - requirementAnalysis长度: ${projectData.requirementAnalysis?.length || 0}`);
                console.log(`  - mergedAnalysisContent长度: ${projectData.mergedAnalysisContent?.length || 0}`);
            }

            try {
                // 阶段映射到Agent
                const stageToAgentMap = {
                    requirementAnalysis: 'requirementAnalysis',
                    solutionDesign: 'solutionDesign',
                    outlineGeneration: 'outlineGeneration',
                    detailWriting: 'detailWriting',
                    pptGeneration: 'pptGeneration'
                };

                const agentName = stageToAgentMap[stageName];
                if (!agentName) {
                    console.log(`⚠️ 阶段 ${stageName} 没有对应的Agent，使用传统方式`);
                    return await this.executeStageTraditional(stageName, projectData);
                }

                // 准备输入数据 - 必须包装在 projectData 字段中
                // Agent期望的格式：{ projectData: {...}, _logger: logger }
                let inputData = {
                    projectData: {
                        ...projectData
                    },
                    _logger: this.orchestrator.logger
                };

                // 对于方案设计阶段，确保requirementAnalysis在顶层也能访问
                if (stageName === 'solutionDesign' && projectData.requirementAnalysis) {
                    inputData.requirementAnalysis = projectData.requirementAnalysis;
                    console.log(`✅ [方案设计] requirementAnalysis已注入到inputData顶层`);
                }

                console.log(`📝 Logger已注入到inputData: ${!!inputData._logger}`);
                console.log(`📝 inputData.projectData 包含 mergedAnalysisContent: ${!!inputData.projectData.mergedAnalysisContent}`);
                console.log(`📝 inputData 包含 projectData 字段: ${!!inputData.projectData}`);
                console.log(`📝 inputData 包含 requirementAnalysis 字段: ${!!inputData.requirementAnalysis}`);

                // 执行Agent
                const agent = this.orchestrator.agents[agentName];
                if (!agent) {
                    throw new Error(`Agent ${agentName} 不存在`);
                }

                console.log(`🎯 执行Agent: ${agentName}`);

                // 创建进度回调
                const progressCallback = (progress) => {
                    console.log(`  ${progress.step}: ${progress.progress}% - ${progress.message}`);
                };

                // 创建流式回调（用于需求分析阶段）
                let streamCallback = null;
                if (stageName === 'requirementAnalysis' && agent.executeStream) {
                    // 尝试获取当前的需求分析组件实例来显示流式内容
                    const requirementStage = this.stages.find(s => s.name === 'requirementAnalysis');
                    if (requirementStage && requirementStage.instance) {
                        streamCallback = (streamData) => {
                            console.log(`📝 [流式] 收到内容块: ${streamData.content?.length || 0} 字符`);
                            // 更新组件中的流式内容
                            if (requirementStage.instance.streamContent !== undefined) {
                                requirementStage.instance.streamContent = streamData.fullContent || '';
                                // 触发视图更新
                                requirementStage.instance.$forceUpdate();
                            }
                        };
                    }
                }

                // 选择执行方法：如果有流式回调且Agent支持流式，则使用流式
                let result;
                if (streamCallback && agent.executeStream) {
                    console.log('🌊 使用流式输出模式');
                    result = await agent.executeStream(inputData, {
                        rootInstance: this,
                        progressCallback: progressCallback,
                        streamCallback: streamCallback
                    });
                } else {
                    console.log('📊 使用标准输出模式');
                    result = await agent.executeWithProgress(inputData, {
                        rootInstance: this,
                        progressCallback: progressCallback
                    });
                }

                // 根据阶段提取结果并更新projectData
                if (stageName === 'requirementAnalysis') {
                    // 需求分析完成后，将结果保存到projectData
                    const analysisResult = result.rawResult || result;

                    // 更新projectData，确保后续阶段可以访问
                    projectData.requirementAnalysis = analysisResult;
                    projectData.report1 = result.report1;
                    projectData.report2 = result.report2;

                    // 同步到 localStorage（供监视器使用）
                    this.syncProjectDataToStorage();

                    console.log('✅ [需求分析] projectData已更新');
                    console.log('  - projectData.requirementAnalysis长度:', projectData.requirementAnalysis?.length || 0);
                    console.log('  - projectData.report1长度:', projectData.report1?.length || 0);
                    console.log('  - projectData.report2长度:', projectData.report2?.length || 0);

                    return analysisResult;
                } else if (stageName === 'solutionDesign') {
                    // 方案设计完成后，将结果保存到projectData
                    const designResult = result.solutionDesign || result;
                    projectData.solutionDesign = designResult;

                    // 同步到 localStorage（供监视器使用）
                    this.syncProjectDataToStorage();

                    return designResult;
                } else if (stageName === 'outlineGeneration') {
                    return result.outline || result;
                } else if (stageName === 'detailWriting') {
                    return result.fullDocument || result;
                } else if (stageName === 'pptGeneration') {
                    return result.pptContent || result;
                }

                return result;

            } catch (error) {
                console.error(`❌ Agent执行失败: ${error.message}`);
                // 如果Agent失败，回退到传统方式
                console.log('🔄 回退到传统API调用');
                return await this.executeStageTraditional(stageName, projectData);
            }
        },

        // 传统的API调用方式（保留作为备用）
        async executeStageTraditional(stageName, projectData) {
            console.log('📍 executeStageTraditional 开始执行');
            console.log('  - stageName:', stageName);
            console.log('  - projectData.name:', projectData?.name);

            // 验证项目数据
            if (!projectData) {
                throw new Error('项目数据为空，请先填写项目信息');
            }

            // 检查关键字段是否存在
            if (!projectData.name || !projectData.scenarioType) {
                console.error('项目数据不完整:', projectData);
                throw new Error('项目信息不完整，请先完成"项目初始化"阶段，填写项目名称和场景类型');
            }

            console.log('✅ 项目数据验证通过');

            // 需求分析阶段：前端搜索 + 后端Python Agent
            if (stageName === 'requirementAnalysis') {
                console.log('📡 需求分析：前端搜索 + 后端Python Agent');

                try {
                    // 第1步：前端执行网络搜索
                    console.log('🔍 步骤1/2: 前端执行网络搜索...');
                    let searchResults = null;
                    const searchManager = SearchServiceManager.getInstance();

                    if (searchManager.isConfigured()) {
                        try {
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

                            // 格式化搜索结果为文本
                            if (allResults.length > 0) {
                                searchResults = '\n\n## 网络搜索结果\n\n';
                                searchResults += `**说明**：以下来自网络搜索的最新信息（共${allResults.length}条结果）\n\n`;
                                searchResults += `**搜索时间**：${new Date().toLocaleString('zh-CN')}\n\n---\n\n`;

                                allResults.forEach((result, index) => {
                                    searchResults += `### ${index + 1}. ${result.title}\n\n`;
                                    searchResults += `${result.snippet}\n\n`;
                                    if (result.datePublished) {
                                        searchResults += `**发布日期**：${result.datePublished}\n\n`;
                                    }
                                    searchResults += `**来源**：[${result.provider}](${result.url})\n\n`;
                                    searchResults += `---\n\n`;
                                });

                                console.log(`✅ 网络搜索完成，共 ${allResults.length} 条结果`);
                            }
                        } catch (searchError) {
                            console.error('⚠️ 网络搜索失败:', searchError);
                            searchResults = null;
                        }
                    } else {
                        console.log('ℹ️ 搜索服务未配置，跳过网络搜索');
                    }

                    // 第2步：调用后端Python Agent
                    console.log('📡 步骤2/2: 调用后端Python Agent...');

                    const response = await fetch('http://localhost:4000/api/requirement-analysis', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            ...projectData,
                            // 传递前端搜索结果
                            searchResults: searchResults,
                            apiProvider: this.apiProvider,
                            apiKey: this.apiKey,
                            baseUrl: this.apiBaseUrl || APIProviders[this.apiProvider].baseUrl,
                            model: this.apiModel || APIProviders[this.apiProvider].defaultModel
                        })
                    });

                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error || `后端API错误: ${response.status}`);
                    }

                    const result = await response.json();
                    console.log('✅ 后端Python Agent调用成功');
                    console.log('  - 返回数据长度:', result.result?.rawResult?.length || 0);

                    if (!result.success) {
                        throw new Error(result.error || '后端处理失败');
                    }

                    return result.result.rawResult;

                } catch (error) {
                    console.error('❌ 后端Python Agent调用失败:', error);
                    console.log('🔄 回退到前端API调用');
                    // 继续执行下面的前端API调用逻辑
                }
            }

            // 方案设计阶段：后端Python Agent（分章节生成）
            if (stageName === 'solutionDesign') {
                console.log('📡 方案设计：后端Python Agent（分章节生成）');

                // ========== 数据跟踪：打印发送给后端的数据 ==========
                console.log('=== [数据跟踪] 准备发送给后端的数据 ===');
                const requestData = {
                    ...projectData,
                    apiProvider: this.apiProvider,
                    apiKey: this.apiKey,
                    baseUrl: this.apiBaseUrl || APIProviders[this.apiProvider].baseUrl,
                    model: this.apiModel || APIProviders[this.apiProvider].defaultModel
                };
                console.log('基本字段:');
                console.log('  - name:', requestData.name);
                console.log('  - scenarioType:', requestData.scenarioType);
                console.log('  - budget:', requestData.budget);
                console.log('  - apiProvider:', requestData.apiProvider);
                console.log('  - apiKey长度:', requestData.apiKey?.length || 0);
                console.log('  - baseUrl:', requestData.baseUrl);
                console.log('  - model:', requestData.model);
                console.log('数据字段:');
                console.log('  - mergedAnalysisContent长度:', requestData.mergedAnalysisContent?.length || 0);
                console.log('  - requirementAnalysis长度:', requestData.requirementAnalysis?.length || 0);
                console.log('  - webSearchResults长度:', requestData.webSearchResults?.length || 0);
                if (requestData.mergedAnalysisContent) {
                    console.log('  - mergedAnalysisContent前200字符:', requestData.mergedAnalysisContent.substring(0, 200) + '...');
                }
                if (requestData.requirementAnalysis) {
                    console.log('  - requirementAnalysis前200字符:', requestData.requirementAnalysis.substring(0, 200) + '...');
                }
                console.log('=== [数据跟踪结束] ===');
                // ========== 数据跟踪结束 ==========

                // ========== 保存发送给后端的数据（供监视器显示）==========
                try {
                    // 创建一个干净的数据副本（移除过长的内容）
                    const monitorData = {
                        timestamp: new Date().toISOString(),
                        apiConfig: {
                            provider: requestData.apiProvider,
                            baseUrl: requestData.baseUrl,
                            model: requestData.model
                        },
                        projectInfo: {
                            name: requestData.name,
                            scenarioType: requestData.scenarioType,
                            budget: requestData.budget,
                            timeline: requestData.timeline,
                            stakeholders: requestData.stakeholders,
                            solutionStrategy: requestData.solutionStrategy
                        },
                        contentSizes: {
                            mergedAnalysisContent: requestData.mergedAnalysisContent?.length || 0,
                            requirementAnalysis: requestData.requirementAnalysis?.length || 0,
                            webSearchResults: requestData.webSearchResults?.length || 0
                        },
                        contentPreviews: {
                            mergedAnalysisContent: requestData.mergedAnalysisContent?.substring(0, 500) + (requestData.mergedAnalysisContent?.length > 500 ? '...' : ''),
                            requirementAnalysis: requestData.requirementAnalysis?.substring(0, 500) + (requestData.requirementAnalysis?.length > 500 ? '...' : '')
                        }
                    };

                    localStorage.setItem('smartcity_backend_request_data', JSON.stringify(monitorData));
                    console.log('✅ [数据监视器] 发送给后端的数据已保存到 localStorage');
                } catch (e) {
                    console.error('❌ [数据监视器] 保存失败:', e);
                }
                // ========== 保存结束 ==========

                try {
                    console.log('📡 调用后端 /api/solution-design...');

                    const response = await fetch('http://localhost:4000/api/solution-design', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(requestData)
                    });

                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error || `后端API错误: ${response.status}`);
                    }

                    const result = await response.json();
                    console.log('✅ 后端Python Agent调用成功');
                    console.log('  - 返回数据长度:', result.result?.solutionDesign?.length || 0);

                    if (!result.success) {
                        throw new Error(result.error || '后端处理失败');
                    }

                    return result.result.solutionDesign;

                } catch (error) {
                    console.error('❌ 后端Python Agent调用失败:', error);
                    console.log('🔄 回退到前端API调用');
                    // 继续执行下面的前端API调用逻辑
                }
            }

            // 其他阶段或回退方案：使用前端API调用
            console.log('  - apiProvider:', this.apiProvider);
            console.log('  - apiKey存在:', !!this.apiKey);
            console.log('  - apiModel:', this.apiModel);

            const prompts = {
                requirementAnalysis: this.buildRequirementAnalysisPrompt(projectData),
                projectUnderstandingReports: this.buildProjectUnderstandingReportsPrompt(projectData),
                solutionDesign: this.buildSolutionDesignAgentPrompt(projectData),
                outlineGeneration: this.buildOutlineGenerationPrompt(projectData),
                detailWriting: this.buildDetailWritingPrompt(projectData),
                pptGeneration: this.buildPPTGenerationPrompt(projectData),
                finalOutput: this.buildFinalOutputPrompt(projectData)
            };

            const prompt = prompts[stageName] || '请执行此阶段任务';
            console.log('✅ Prompt构建完成，长度:', prompt.length, '字符');

            const messages = [{ role: 'user', content: prompt }];
            console.log('✅ Messages构建完成');

            const config = {
                provider: this.apiProvider,
                apiKey: this.apiKey,
                baseUrl: this.apiBaseUrl || APIProviders[this.apiProvider].baseUrl,
                model: this.apiModel || APIProviders[this.apiProvider].defaultModel
            };
            console.log('✅ Config构建完成:', {
                provider: config.provider,
                baseUrl: config.baseUrl,
                model: config.model
            });

            console.log('⏳ 开始调用 UnifiedAPI.call...');
            try {
                const result = await UnifiedAPI.call(messages, config);
                console.log('✅ UnifiedAPI.call 完成');
                console.log('返回结果类型:', typeof result);
                console.log('返回结果长度:', result?.length || 0);
                return result;
            } catch (error) {
                console.error('❌ UnifiedAPI.call 失败:', error);
                throw error;
            }
        },

        // 为Agent系统提供的AI调用接口
        // ⚠️ 已修改：现在通过后端API调用，确保所有请求都经过队列控制
        async callAI(prompt) {
            console.log('🤖 [callAI] 被调用（通过后端API）');
            console.log('  - prompt长度:', prompt.length, '字符');
            console.log('  - provider:', this.apiProvider);
            console.log('  - model:', this.apiModel || APIProviders[this.apiProvider].defaultModel);

            try {
                // 准备请求数据
                const requestData = {
                    prompt: prompt,
                    apiProvider: this.apiProvider,
                    apiKey: this.apiKey,
                    baseUrl: this.apiBaseUrl || APIProviders[this.apiProvider].baseUrl,
                    model: this.apiModel || APIProviders[this.apiProvider].defaultModel
                };

                console.log('📡 [callAI] 发送请求到后端API /api/generate');

                // 调用后端API
                const response = await fetch('http://localhost:4000/api/generate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestData)
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || `后端API错误: ${response.status}`);
                }

                const result = await response.json();

                if (!result.success) {
                    throw new Error(result.error || '后端处理失败');
                }

                console.log('✅ [callAI] 后端API调用成功，返回长度:', result.result?.length || 0);
                return result.result;
            } catch (error) {
                console.error('❌ [callAI] 调用失败:', error);
                throw error;
            }
        },

        // 从配置文件加载API配置
        async loadConfigFromFile() {
            try {
                console.log('📂 尝试加载配置文件 config.json...');
                const response = await fetch('config.json?t=' + Date.now());

                if (!response.ok) {
                    console.log('⚠️ 配置文件不存在或无法读取');
                    return;
                }

                const config = await response.json();
                console.log('✅ 配置文件加载成功:', config);

                // 只有在localStorage中没有配置时才使用配置文件的值
                if (config.api && config.api.provider && !localStorage.getItem('api_provider')) {
                    this.apiProvider = config.api.provider;
                    console.log('📋 从配置文件加载 provider:', config.api.provider);
                }

                if (config.api && config.api.apiKey && !localStorage.getItem('api_key')) {
                    this.apiKey = config.api.apiKey;
                    console.log('🔑 从配置文件加载 apiKey (已设置)');
                }

                if (config.api && config.api.baseUrl && !localStorage.getItem('api_base_url')) {
                    this.apiBaseUrl = config.api.baseUrl;
                    console.log('🌐 从配置文件加载 baseUrl:', config.api.baseUrl);
                }

                if (config.api && config.api.model && !localStorage.getItem('api_model')) {
                    this.apiModel = config.api.model;
                    console.log('🤖 从配置文件加载 model:', config.api.model);
                }

                // 如果从配置文件加载了provider但没有model，初始化默认值
                if (config.api && config.api.provider && !config.api.model) {
                    this.handleProviderChange();
                }

                console.log('✅ 配置文件应用完成');
            } catch (error) {
                console.log('⚠️ 加载配置文件失败:', error.message);
                // 配置文件加载失败不影响系统运行，继续使用localStorage或默认值
            }
        },

        buildRequirementAnalysisPrompt(projectData) {
            const name = projectData?.name || '未命名项目';
            const scenarioType = projectData?.scenarioType || '智慧园区';
            const budget = projectData?.budget || '未提供';
            const timeline = projectData?.timeline || '未提供';
            const stakeholders = projectData?.stakeholders || '未提供';
            const solutionStrategy = projectData?.solutionStrategy || '未提供';

            // 整合所有文件的分析结果，按时间排序
            let filesAnalysis = '';

            console.log('=== buildRequirementAnalysisPrompt 开始构建 ===');
            console.log('是否有 mergedAnalysisContent:', !!projectData?.mergedAnalysisContent);

            // 优先使用合并后的完整内容
            if (projectData?.mergedAnalysisContent && projectData.mergedAnalysisContent.trim()) {
                console.log('✅ 使用合并后的完整内容作为分析参考');
                console.log(`合并内容长度: ${projectData.mergedAnalysisContent.length} 字符`);

                filesAnalysis = '\n\n## 所有文档分析内容完整合并\n\n';
                filesAnalysis += '**【重要说明】**：以下是所有已采纳文档的分析结果合并后的完整内容（按修改时间排序，最新的在前）。\n\n';
                filesAnalysis += `**文档总数**：${projectData?.fileAnalyses?.length || 0} 个\n`;
                filesAnalysis += `**内容来源**：已将所有文档的分析结果合并为一个整体，未做任何删减或处理\n\n`;
                filesAnalysis += '---\n\n';
                filesAnalysis += projectData.mergedAnalysisContent;
                filesAnalysis += '\n\n---\n\n';
                filesAnalysis += '**【合并内容结束】**\n';

                console.log('filesAnalysis（合并内容）构建完成');
            } else if (projectData?.fileAnalyses && projectData.fileAnalyses.length > 0) {
                // 备用方案：如果没有合并内容，使用原始的 fileAnalyses
                console.log(`⚠️ 未找到 mergedAnalysisContent，使用 fileAnalyses (${projectData.fileAnalyses.length} 个文档)`);
                console.log('接收到的 projectData.fileAnalyses:', projectData?.fileAnalyses);

                // 按文件修改时间排序（最新的在前）
                const sortedFiles = [...projectData.fileAnalyses].sort((a, b) => {
                    const timeA = new Date(a.lastModified || a.uploadTime || 0).getTime();
                    const timeB = new Date(b.lastModified || b.uploadTime || 0).getTime();
                    return timeB - timeA;
                });

                console.log('排序后的文件列表:');
                sortedFiles.forEach((file, index) => {
                    console.log(`  ${index + 1}. ${file.name} - 分析内容长度: ${file.analysis?.length || 0} 字符`);
                });

                filesAnalysis = '\n\n## 已上传文档分析结果\n\n';
                filesAnalysis += '**重要说明**：以下文档已按文件修改时间排序（最新的在前）。如果同类型信息存在冲突，将采纳最新文档的内容作为参考依据。\n\n';
                filesAnalysis += `**本批次共包含 ${sortedFiles.length} 个文档，需全部分析整合**\n\n`;

                sortedFiles.forEach((file, index) => {
                    const fileDate = file.lastModified || file.uploadTime;
                    const dateStr = this.formatFileDate(fileDate);
                    const isLatest = index === 0;

                    filesAnalysis += `### ${index + 1}. ${file.name} 【${dateStr}${isLatest ? ' - 最新文档' : ''}】\n`;

                    if (file.analysis && file.analysis.trim()) {
                        filesAnalysis += `${file.analysis}\n\n`;
                    } else {
                        filesAnalysis += `（暂无分析结果）\n\n`;
                    }
                });

                console.log(`filesAnalysis 构建完成，总长度: ${filesAnalysis.length} 字符`);
            } else {
                console.warn('⚠️ 既没有 mergedAnalysisContent 也没有 fileAnalyses！');
            }

            const fullPrompt = `================================================================================
【⚠️ 关键要求 - 必须遵守】
⚠️ 您将收到一份包含所有已采纳文档分析结果的合并内容
⚠️ 必须仔细阅读并分析这份合并内容的每一个部分
⚠️ 禁止遗漏或忽略任何文档的信息
⚠️ 必须将所有信息进行融合、汇总、去重和归纳
⚠️ 如果遗漏任何信息，则分析结果不合格
================================================================================

请根据以下项目信息和文档分析合并内容，进行综合需求分析：

================================================================================
## 🔍 分析流程（必须严格按照以下4个步骤执行）

### Step 1: 行业背景分析（基于AI知识库）

请基于你的知识库（截至2025年初），分析"${scenarioType}"场景类型的：

1. **行业最新趋势（2025-2026）**
   - 最新技术应用方向
   - 政策支持和要求
   - 市场发展动态

2. **类似项目案例**
   - 典型建设案例
   - 最佳实践
   - 常见问题和解决方案

3. **主流技术方案**
   - 万物互联引擎应用
   - 数据中台建设
   - 可视化平台（IOC/CIM/BIM）

**【注意】**：虽然没有网络搜索功能，但请基于你的知识库进行分析和引用，并在报告中标注【行业通用】

---

### Step 2: 场景类型验证

用户已选择场景类型为："${scenarioType}"

请验证并分析：
- 该选择是否合适？（给出理由）
- 该场景类型的核心特征是什么？
- 典型应用场景有哪些？
- 设备规模预估范围？

**输出格式（请在第一份报告的开头包含）**：

【场景类型验证】
- 用户选择：${scenarioType}
- 匹配评估：[合适/基本合适/不太合适]
- 置信度：0.xx
- 核心特征：[列出3-5个核心特征]
- 典型场景：[列出3-5个典型场景]
- 分析说明：[简要说明理由]

---

### Step 3: 生成核心信息总结报告（第一份报告）

创建第一份报告：**项目核心信息总结报告**

必须包含以下7个模块：

**模块一：项目背景与规模**
- 项目背景（地理位置、覆盖范围、建设目标）
- 建设规模（面积、服务对象、设备数量、投资规模）
- 业务范围（主要功能、服务范围）

**模块二：现有建设与系统使用情况**
- 现有系统概述（系统列表、功能、技术架构）
- 使用现状（使用率、数据应用、运维管理）
- 存在的问题（系统、数据、运维、管理问题）

**模块三：痛点难点及关注点**
- 核心痛点（5-8个，每个标注影响程度）
- 技术难点
- 业务关注点

**模块四：软硬件投入情况**
- 硬件投入（设备类型、数量、价格）
- 软件投入（系统软件、平台软件、应用软件）
- 运维投入（人员、费用）
- **【重要】**：不得编造数值，未提供明确信息时标注"未提供具体数值"

**模块五：项目建设目标**
- 总体目标
- 阶段性目标
- 预期效果

**模块六：方案解决对策核心要点**
- 对策概述（核心思路、关键技术、实施路径、预期目标）
- 对策与痛点对应关系（表格形式）
- 对策实施要点

**模块七：信息来源汇总表**
用表格列出每个模块的主要信息来源

---

### Step 4: 生成项目理解描述报告（第二份报告）

创建第二份报告：**项目理解描述报告**

必须包含以下5个章节：

**章节一：项目核心定位**
- 业务定位（业务层面定位、差异化、竞争优势）
- 技术定位（技术架构、技术水平、创新点）
- 价值定位（业务价值、社会价值、经济价值）

**章节二：软件模块梳理**
按${scenarioType}的业务逻辑划分模块：
- 模块1：核心功能、业务价值、技术实现
- 模块2：核心功能、业务价值、技术实现
- ...

**章节三：建设边界界定**
- 包含范围
- 不包含范围（说明理由）
- 待定范围

**章节四：技术适配初步方向**
- 万物互联引擎（IoT平台、数据中台、业务中台、IOC）
- 场景专用技术
- 技术选型建议

**章节五：实施建议**
- 建设策略
- 关键成功因素
- 风险提示

================================================================================

**【核心规则】全程必须遵守**：

1. **方案解决对策优先**：用户提供的"方案对策"无论完整与否，均作为全程核心参考依据。即使内容不完整，也优先围绕该对策展开分析和设计。基于AI知识库的行业通用方案仅作为冲突时的参考选项，不主动替换用户的对策。

2. **信息标注要求**：所有信息必须清晰标注来源，使用以下标注格式：
   - 【方案对策】用户提供的方案解决对策内容
   - 【文档资料】上传文档中的信息
   - 【AI知识库】基于AI模型知识库（截至2025年初）的通用信息
   - 【行业通用】行业通用规范和标准
   - 【待补充】信息不足需要补充

3. **可编辑性要求**：所有输出的文档、表格均需支持用户直接编辑、复用，无需额外格式调整，适配主流办公软件及编辑工具。

4. **文档分析要求**：
   - 必须综合分析**所有已采纳文档**的内容（共${projectData?.fileAnalyses?.length || 0}个文档）
   - 不得仅参考单一文档，必须提取每个文档的独特信息和价值
   - 将所有文档的信息进行融合、汇总、去重和归纳
   - 遇到冲突时以最新文档为准，但其他文档的非冲突信息仍需采纳

## 项目基本信息

项目名称：${name}
场景类型：${scenarioType}
预算范围：${budget}
交付时间：${timeline}
核心干系人：${stakeholders}

**方案解决对策（核心参考依据）**：
${solutionStrategy}

${filesAnalysis}

## 分析要求

**优先级规则**：
1. **【最高优先级】方案对策优先**：所有分析必须围绕用户提供的"方案解决对策"展开，将其作为核心框架和指导原则
2. **【次优先级】文档分析**：综合分析所有${projectData?.fileAnalyses?.length || 0}个已采纳文档，提取每个文档的关键信息
3. **【第三优先级】文档时间**：已按文件修改时间排序，最新的文档排在前面
4. **【冲突解决】**：当多个来源对同一类型信息有不同描述时，优先级为：方案对策 > 最新文档 > 其他文档 > AI知识库
5. **【信息融合】**：综合所有信息，避免遗漏重要内容，确保每个文档的信息都被分析并纳入最终结果

**【⚠️ 强制要求 - 必须在报告中明确引用文档】**：
- **必须在"### 0.5 文档分析摘要"章节中，列出每个已采纳文档的核心信息摘要**
- **对于每个文档，必须提取：文档名称、核心内容、关键发现、对项目的影响**
- **在每个分析章节中，必须用【文档X: 文档名】的形式明确标注信息来源**
- **必须确保每个文档都有被引用，不得遗漏任何文档**

请综合以上所有信息，按照以下格式输出两份报告：

================================================================================
## 📝 输出格式（必须严格遵守）

**【重要】**：你必须生成**两份独立的报告**，使用以下明确的分隔符：

\`\`\`第一份报告：项目核心信息总结报告\`\`\`

[在这里插入第一份报告的完整内容，包含所有7个模块]

\`\`\`第二份报告：项目理解描述报告\`\`\`

[在这里插入第二份报告的完整内容，包含所有5个章节]

**【报告要求】**：
1. 两份报告必须完整，不得遗漏任何模块或章节
2. 每个模块/章节都必须填写详细内容
3. 所有信息必须标注来源
4. 不得编造任何数值或信息
5. 未提供的信息必须明确标注"未提供"

**【⚠️ 最终输出格式提醒】**：
你必须严格按照以下格式输出，使用明确的分隔符：

===第一份报告：项目核心信息总结报告===

# 项目核心信息总结报告

### 0. 场景类型验证
[场景类型验证内容]

### 0.5 文档分析摘要
[列出所有已采纳文档的分析摘要]

## 模块一：项目背景与规模
[模块一内容，必须包含项目背景、建设规模、业务范围]

## 模块二：现有建设与系统使用情况
[模块二内容，必须包含现有系统概述、使用现状、存在的问题]

## 模块三：痛点难点及关注点
[模块三内容，必须包含核心痛点、技术难点、业务关注点]

## 模块四：软硬件投入情况
[模块四内容，必须包含硬件投入、软件投入、运维投入]

## 模块五：项目建设目标
[模块五内容，必须包含总体目标、阶段性目标、预期效果]

## 模块六：方案解决对策核心要点
[模块六内容，必须包含对策概述、对策与痛点对应关系、对策实施要点]

## 模块七：信息来源汇总表
[模块七内容，用表格列出每个模块的主要信息来源]

===第二份报告：项目理解描述报告===

# 项目理解描述报告

## 章节一：项目核心定位
[章节一内容，必须包含业务定位、技术定位、价值定位]

## 章节二：软件模块梳理
[章节二内容，按${scenarioType}的业务逻辑划分模块]

## 章节三：建设边界界定
[章节三内容，必须包含包含范围、不包含范围、待定范围]

## 章节四：技术适配初步方向
[章节四内容，必须包含万物互联引擎、场景专用技术、技术选型建议]

## 章节五：实施建议
[章节五内容，必须包含建设策略、关键成功因素、风险提示]

**现在请开始分析，并严格按照上述格式输出两份报告。**
`;

            console.log('=== 完整 Prompt 构建 ===');
            console.log(`Prompt 总长度: ${fullPrompt.length} 字符`);
            console.log('包含文档数量:', projectData?.fileAnalyses?.length || 0);
            console.log('--- Prompt 开始 ---');
            console.log(fullPrompt);
            console.log('--- Prompt 结束 ---');

            return fullPrompt;
        },

        formatFileDate(dateString) {
            if (!dateString) return '时间未知';
            const date = new Date(dateString);
            return date.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
        },

        buildSolutionDesignPrompt(projectData) {
            const name = projectData?.name || '未命名项目';
            const scenarioType = projectData?.scenarioType || '智慧园区';
            const budget = projectData?.budget || '未提供';
            const timeline = projectData?.timeline || '未提供';
            const stakeholders = projectData?.stakeholders || '未提供';
            const solutionStrategy = projectData?.solutionStrategy || '未提供';

            // Get scenario type info from knowledge base
            const scenarioInfo = window.KnowledgeBase?.getScenarioTypeInfo ?
                window.KnowledgeBase.getScenarioTypeInfo(scenarioType) :
                { scale: '园区级', deviceCount: '1,000-5,000', visualization: 'BIM L3', features: [], systems: [] };
            const techRec = window.KnowledgeBase?.getTechRecommendation ?
                window.KnowledgeBase.getTechRecommendation(scenarioType) :
                'BIM L3 + IoT平台 + 移动APP';
            const languageStyle = window.KnowledgeBase?.getLanguageStyle ?
                window.KnowledgeBase.getLanguageStyle(scenarioType) :
                { style: '专业', tone: '效益导向', vocabulary: ['效率', '成本', '管理'] };

            // Get Wanwulian Engine description from knowledge base
            const wanwulianEngine = window.KnowledgeBase?.WanwulianEngine?.fullDescription ||
                '万物互联引擎是公司自主研发的智能物联网平台';

            // 整合文件分析结果
            let filesAnalysis = '';
            if (projectData?.fileAnalyses && projectData.fileAnalyses.length > 0) {
                filesAnalysis = '\n\n## 已采纳文档分析结果\n\n';
                projectData.fileAnalyses.forEach((file, index) => {
                    if (file.analysis && file.analysis.trim()) {
                        filesAnalysis += `### 文档 ${index + 1}：${file.name}\n${file.analysis}\n\n`;
                    }
                });
            }

            // 整合需求分析结果
            let requirementAnalysis = '';
            if (projectData?.requirementAnalysis && projectData.requirementAnalysis.trim()) {
                requirementAnalysis = `\n\n## 上一步骤：需求分析结果\n\n${projectData.requirementAnalysis}\n\n`;
            }

            // Build recommended systems based on scenario
            const recommendedSystems = scenarioInfo.systems?.join('、') || '智慧安防系统、智慧能耗系统、智慧停车系统';

            return `# 智慧城市项目方案设计任务

你作为专业的智慧城市项目方案设计助手，需严格按照以下核心规则执行方案设计工作。

================================================================================
**【核心规则】全程必须遵守**
================================================================================

1. **【最高优先级】方案解决对策优先**：
   用户提供的"方案解决对策"无论完整与否，均作为全程核心参考依据。
   即使内容不完整，也优先围绕该对策展开方案设计。
   基于AI知识库的行业通用方案仅作为冲突时的参考选项，不主动替换用户的对策。

2. **信息标注要求**：
   所有信息必须清晰标注来源，使用以下格式：
   - 【方案对策】用户提供的方案解决对策内容
   - 【需求分析】来自需求分析结果的信息
   - 【文档资料】上传文档中的信息
   - 【AI知识库】基于AI模型知识库（截至2025年初）的通用信息
   - 【行业通用】行业通用规范和标准
   - 【核心技术融合点】方案中的核心技术创新点
   - 【待补充】信息不足需要补充

3. **可编辑性要求**：
   所有输出的文档、表格均需支持用户直接编辑、复用，无需额外格式调整，
   适配主流办公软件及编辑工具。

4. **需求分析导向**：
   本阶段的设计必须基于上一步骤的"需求分析结果"进行。请务必：
   - 仔细阅读需求分析中识别的痛点难点
   - 设计的架构和应用系统必须直接解决这些痛点
   - 核心应用系统要对应需求分析中的核心需求
   - 技术选型要贴合需求分析中提到的实际场景

================================================================================

## 项目基本信息

项目名称：${name}
场景类型：${scenarioType}
场景规模：${scenarioInfo.scale}
设备数量预估：${scenarioInfo.deviceCount}
推荐可视化：${scenarioInfo.visualization}
预算范围：${budget}
交付时间：${timeline}
核心干系人：${stakeholders}

**方案解决对策（核心参考依据）**：
${solutionStrategy}

${filesAnalysis}
${requirementAnalysis}
## 方案设计要求

**设计优先级**：
1. **【最高】** 必须紧密围绕用户提供的"方案解决对策"展开设计
2. **【次之】** 参考需求分析结果，解决识别出的痛点难点
3. **【第三】** 整合文档资料中的技术方案和行业经验
4. **【参考】** 如有冲突，优先级为：方案对策 > 需求分析 > 最新文档 > AI知识库

**场景特征参考**（来自知识库）：
- 典型特征：${scenarioInfo.features?.join('、') || '智慧化管理、数据融合、可视化运营'}
- 推荐系统：${recommendedSystems}
- 推荐技术栈：${techRec}
- 语言风格：${languageStyle.style}，${languageStyle.tone}，关键词：${languageStyle.vocabulary?.join('、')}

请严格按照以下结构设计完整的方案：

# 方案设计

## 总体架构设计

### 五层架构

本方案采用五层架构设计，从感知层到展示层实现全栈覆盖，基于需求分析结果进行定制化设计。

#### 1. 感知层

**设计原则**：根据需求分析中的业务范围和数据采集需求设计

【核心设备类型】
- 设备类型1：数量预估、部署位置、功能描述
- 设备类型2：数量预估、部署位置、功能描述
- 设备类型3：数量预估、部署位置、功能描述

【数据采集点布局策略】
- 关键区域布点策略
- 传感器部署密度
- 数据采集频率设置

【设备接入方式】
- 接入协议：MQTT/CoAP/HTTP/TCP-UDP等
- 接入网关配置
- 边缘节点部署

【信息来源】请标注：【手工输入/资料专属/行业通用规范】

#### 2. 网络层

**设计原则**：根据需求分析中的场景规模和覆盖需求设计

【有线网络架构】
- 网络类型：千兆以太网/光纤网络
- 覆盖范围：${scenarioInfo.scale}全覆盖
- 带宽配置：核心层/汇聚层/接入层带宽规划
- 网络拓扑：星型/环型/网状拓扑

【无线网络架构】
- 5G网络：覆盖范围、带宽配置、应用场景
- Wi-Fi 6：覆盖范围、接入点数量、并发能力
- LoRa/NB-IoT：低功耗广域覆盖、适用于${scenarioInfo.keywords?.join('、') || '智慧园区'}场景
- 其他无线技术：根据场景需求补充

【专用网络】（根据场景类型配置）
${scenarioType === '智慧医疗' ? '- 医疗专网：隔离医疗设备数据，保障数据安全和隐私' : ''}
${scenarioType === '智慧园区' || scenarioType === '商业综合体' ? '- 安防专网：独立安防视频传输，确保视频质量和实时性' : ''}

【网络覆盖范围】具体描述覆盖的地理范围和区域划分
【信息来源】【行业通用规范】

#### 3. 平台层（万物互联引擎）

【核心技术融合点】万物互联引擎整体架构

万物互联引擎是本方案的底层核心平台，提供设备统一接入、数据融合分析、业务流程编排、三维可视化决策支持四大核心能力。

**完整技术描述**：

${wanwulianEngine}

**四大核心组件详细说明**：

**3.1 IoT统一接入平台**
- 多协议支持：MQTT、CoAP、HTTP、TCP/UDP等，兼容${scenarioInfo.deviceCount}台设备接入
- 兼容主流厂商：海康威视、大华、华为等，避免厂商锁定
- 设备全生命周期管理：注册、认证、监控、维护、告警、升级
- 边缘计算能力：支持数据预处理、边缘推理、离线缓存

【核心技术融合点】IoT统一接入平台在本项目中的集成
- 集成位置：感知层设备的统一接入层
- 集成方式：设备侧SDK + 平台侧设备管理服务
- 核心价值：统一接入降低多厂商集成复杂度，设备管理效率提升50%，运维成本降低30%

**3.2 数据中台**
- 数据汇聚：实时采集${scenarioInfo.deviceCount}台设备数据和业务数据
- 数据治理：数据清洗、标准化、质量监控、数据血缘追踪
- 数据分析：实时分析（流式计算）、离线分析（批处理）、AI分析（机器学习）
- 数据服务：API接口、数据订阅、数据可视化、数据导出

【核心技术融合点】数据中台在本项目中的集成
- 集成位置：平台层的数据处理层
- 集成方式：MQTT消息队列 + 数据清洗服务 + 数据存储
- 核心价值：数据采集频率从每小时提升至每分钟，异常检测准确率提升40%，数据质量提升80%

**3.3 业务中台**
- 统一流程引擎：可视化流程编排、规则引擎、事件驱动
- 统一服务编排：微服务架构、服务治理、API网关
- 统一业务规则：规则配置、动态调整、版本管理

【核心技术融合点】业务中台在本项目中的集成
- 集成位置：应用层的业务逻辑层
- 集成方式：业务流程API + 事件总线 + 规则引擎
- 核心价值：业务流程定制效率提升70%，新业务上线时间缩短60%

**3.4 IOC可视化平台**
- 三维可视化：${scenarioInfo.visualization}模型，支持建筑/城市三维展示
- 实时数据展示：设备状态、业务数据、告警信息、KPI指标
- 智能决策支持：数据分析、预测预警、辅助决策、应急指挥
- 多端展示：大屏（IOC运营中心）、PC（管理平台）、移动端（APP/小程序）

【核心技术融合点】IOC可视化平台在本项目中的集成
- 集成位置：展示层的可视化层
- 集成方式：WebSocket实时推送 + WebGL渲染 + 数据可视化组件
- 核心价值：决策响应时间缩短80%，运营态势一目了然，应急指挥效率提升50%

【核心技术优势】
1. 设备统一管理，降低运维成本30%+
2. 数据实时汇聚，支撑智能决策
3. 三维可视化（${scenarioInfo.visualization}），直观展示运行态势
4. 模块化架构，灵活扩展，按需定制

【信息来源】【贴合场景需求】

#### 4. 应用层

核心应用系统详见下一章节，所有应用系统均基于万物互联引擎构建。

#### 5. 展示层

【可视化方式】根据场景类型"${scenarioType}"选择：${scenarioInfo.visualization}

**展示终端配置**：

1. **智慧运营中心大屏**
   - 尺寸建议：根据${scenarioInfo.scale}配置
   - 分辨率：4K/8K超高清
   - 展示内容：${scenarioInfo.features?.slice(0, 3).join('、') || '综合态势、关键指标、实时告警'}

2. **PC端管理平台**
   - 功能模块：根据应用系统配置对应管理界面
   - 用户权限：多级权限管理（管理员/操作员/访客）
   - 浏览器兼容：Chrome/Edge/Firefox最新版本

3. **移动端APP**（${scenarioType.includes('物业') || scenarioType.includes('社区') ? '核心功能' : '辅助功能'}）
   - 功能特性：移动办公、消息推送、现场作业
   - 使用场景：${scenarioInfo.keywords?.filter(k => ['APP', '移动', '便民'].some(s => k.includes(s))).join('、') || '移动办公、现场管理'}

【信息来源】【行业通用规范/贴合场景需求】

## 核心应用系统设计

**设计要求**：
- **【核心】** 必须基于"需求分析结果"中识别的核心痛点和需求
- 每个系统都要明确解决需求分析中的具体问题
- 在【系统概述】中引用需求分析的相关内容，说明解决哪些痛点
- 根据场景类型"${scenarioType}"和推荐系统，设计3-5个核心应用系统

**推荐系统参考**：${recommendedSystems}

请设计以下核心应用系统（每个系统必须完整描述）：

### 系统一：[系统名称]

【系统概述】
本系统旨在解决需求分析中识别的[具体痛点]，通过[核心技术手段]，实现[核心价值]。
基于万物互联引擎构建，整合[相关数据来源]，提供[关键功能]。

【核心功能】（3-5个功能，每个功能1-2句话描述）
1. **功能名称**：功能描述，实现效果【信息来源】
2. **功能名称**：功能描述，实现效果【信息来源】
3. **功能名称**：功能描述，实现效果【信息来源】
4. **功能名称**：功能描述，实现效果【信息来源】
5. **功能名称**：功能描述，实现效果【信息来源】

【核心技术融合点】万物互联引擎-[IoT统一接入平台/数据中台/业务中台/IOC可视化平台]
- **集成位置**：本系统的[设备接入层/数据层/业务逻辑层/展示层]
- **集成方式**：通过[API接口/数据管道/事件总线/消息队列]与万物互联引擎集成
- **核心价值**：
  - 设备管理效率提升XX%，运维成本降低XX%
  - 数据实时性提升XX%，决策响应速度提升XX%
  - 业务流程自动化率提升XX%，人工成本降低XX%

【技术选型】
- 核心技术：【贴合场景需求/行业通用适配】
- 硬件设备：推荐配置【行业通用适配】
- 软件架构：微服务/模块化【贴合场景需求】

【信息来源】请标注：【手工输入/资料专属/行业通用规范】

### 系统二：[系统名称]

【系统概述】
本系统旨在解决需求分析中识别的[具体痛点]，通过[核心技术手段]，实现[核心价值]。
基于万物互联引擎构建，整合[相关数据来源]，提供[关键功能]。

【核心功能】（3-5个功能，每个功能1-2句话描述）
1. **功能名称**：功能描述，实现效果【信息来源】
2. **功能名称**：功能描述，实现效果【信息来源】
3. **功能名称**：功能描述，实现效果【信息来源】
4. **功能名称**：功能描述，实现效果【信息来源】
5. **功能名称**：功能描述，实现效果【信息来源】

【核心技术融合点】万物互联引擎-[IoT统一接入平台/数据中台/业务中台/IOC可视化平台]
- **集成位置**：本系统的[设备接入层/数据层/业务逻辑层/展示层]
- **集成方式**：通过[API接口/数据管道/事件总线/消息队列]与万物互联引擎集成
- **核心价值**：
  - 设备管理效率提升XX%，运维成本降低XX%
  - 数据实时性提升XX%，决策响应速度提升XX%
  - 业务流程自动化率提升XX%，人工成本降低XX%

【技术选型】
- 核心技术：【贴合场景需求/行业通用适配】
- 硬件设备：推荐配置【行业通用适配】
- 软件架构：微服务/模块化【贴合场景需求】

【信息来源】请标注：【手工输入/资料专属/行业通用规范】

### 系统三：[系统名称]

【系统概述】
本系统旨在解决需求分析中识别的[具体痛点]，通过[核心技术手段]，实现[核心价值]。
基于万物互联引擎构建，整合[相关数据来源]，提供[关键功能]。

【核心功能】（3-5个功能，每个功能1-2句话描述）
1. **功能名称**：功能描述，实现效果【信息来源】
2. **功能名称**：功能描述，实现效果【信息来源】
3. **功能名称**：功能描述，实现效果【信息来源】
4. **功能名称**：功能描述，实现效果【信息来源】
5. **功能名称**：功能描述，实现效果【信息来源】

【核心技术融合点】万物互联引擎-[IoT统一接入平台/数据中台/业务中台/IOC可视化平台]
- **集成位置**：本系统的[设备接入层/数据层/业务逻辑层/展示层]
- **集成方式**：通过[API接口/数据管道/事件总线/消息队列]与万物互联引擎集成
- **核心价值**：
  - 设备管理效率提升XX%，运维成本降低XX%
  - 数据实时性提升XX%，决策响应速度提升XX%
  - 业务流程自动化率提升XX%，人工成本降低XX%

【技术选型】
- 核心技术：【贴合场景需求/行业通用适配】
- 硬件设备：推荐配置【行业通用适配】
- 软件架构：微服务/模块化【贴合场景需求】

【信息来源】请标注：【手工输入/资料专属/行业通用规范】

### 系统四：[系统名称]（可选，根据场景需求添加）

【系统概述】
本系统旨在解决需求分析中识别的[具体痛点]，通过[核心技术手段]，实现[核心价值]。
基于万物互联引擎构建，整合[相关数据来源]，提供[关键功能]。

【核心功能】（3-5个功能，每个功能1-2句话描述）
1. **功能名称**：功能描述，实现效果【信息来源】
2. **功能名称**：功能描述，实现效果【信息来源】
3. **功能名称**：功能描述，实现效果【信息来源】
4. **功能名称**：功能描述，实现效果【信息来源】
5. **功能名称**：功能描述，实现效果【信息来源】

【核心技术融合点】万物互联引擎-[IoT统一接入平台/数据中台/业务中台/IOC可视化平台]
- **集成位置**：本系统的[设备接入层/数据层/业务逻辑层/展示层]
- **集成方式**：通过[API接口/数据管道/事件总线/消息队列]与万物互联引擎集成
- **核心价值**：
  - 设备管理效率提升XX%，运维成本降低XX%
  - 数据实时性提升XX%，决策响应速度提升XX%
  - 业务流程自动化率提升XX%，人工成本降低XX%

【技术选型】
- 核心技术：【贴合场景需求/行业通用适配】
- 硬件设备：推荐配置【行业通用适配】
- 软件架构：微服务/模块化【贴合场景需求】

【信息来源】请标注：【手工输入/资料专属/行业通用规范】

### 系统五：[系统名称]（可选，根据场景需求添加）

【系统概述】
本系统旨在解决需求分析中识别的[具体痛点]，通过[核心技术手段]，实现[核心价值]。
基于万物互联引擎构建，整合[相关数据来源]，提供[关键功能]。

【核心功能】（3-5个功能，每个功能1-2句话描述）
1. **功能名称**：功能描述，实现效果【信息来源】
2. **功能名称**：功能描述，实现效果【信息来源】
3. **功能名称**：功能描述，实现效果【信息来源】
4. **功能名称**：功能描述，实现效果【信息来源】
5. **功能名称**：功能描述，实现效果【信息来源】

【核心技术融合点】万物互联引擎-[IoT统一接入平台/数据中台/业务中台/IOC可视化平台]
- **集成位置**：本系统的[设备接入层/数据层/业务逻辑层/展示层]
- **集成方式**：通过[API接口/数据管道/事件总线/消息队列]与万物互联引擎集成
- **核心价值**：
  - 设备管理效率提升XX%，运维成本降低XX%
  - 数据实时性提升XX%，决策响应速度提升XX%
  - 业务流程自动化率提升XX%，人工成本降低XX%

【技术选型】
- 核心技术：【贴合场景需求/行业通用适配】
- 硬件设备：推荐配置【行业通用适配】
- 软件架构：微服务/模块化【贴合场景需求】

【信息来源】请标注：【手工输入/资料专属/行业通用规范】

## 技术选型建议

### 核心技术栈

1. **万物互联引擎**【贴合场景需求】
   - 推荐理由：公司核心技术产品，深度适配${scenarioType}场景需求，提供设备统一接入、数据融合、业务编排、三维可视化四大核心能力
   - 适用场景：${scenarioInfo.scale}的设备统一接入、数据融合分析、业务流程编排、三维可视化决策

2. **${techRec}**【贴合场景需求】
   - 推荐理由：根据场景类型"${scenarioType}"的技术特点，深度适配场景需求
   - 适用场景：${scenarioInfo.features?.slice(0, 3).join('、') || '智慧化管理场景'}

3. **大数据与AI分析**【行业通用适配】
   - 推荐理由：提供智能分析和预测能力
   - 适用场景：数据分析、智能预警、预测性维护

### 软硬件配套建议

1. **硬件设备**
   - 感知设备：根据场景需求选型（摄像头、传感器、网关等）【贴合场景需求】
   - 服务器设备：推荐配置【行业通用适配】
   - 网络设备：推荐配置【行业通用适配】
   - 存储设备：推荐配置【行业通用适配】

2. **软件系统**
   - 操作系统：Linux服务器版【行业通用适配】
   - 数据库：关系型数据库+时序数据库【行业通用适配】
   - 中间件：消息队列、缓存等【行业通用适配】

3. **网络通信**
   - 有线网络：千兆以太网/光纤网络【行业通用适配】
   - 无线网络：5G/Wi-Fi 6/LoRa/NB-IoT等【贴合场景需求】

## 方案亮点

1. **[亮点1]**
   - 具体描述和优势

2. **[亮点2]**
   - 具体描述和优势

3. **[亮点3]**
   - 具体描述和优势

## 投资结构建议（概要）

**说明**：以下为基于行业经验的概要投资结构，具体投资需根据详细方案测算。

- 硬件成本：XX%【行业通用规范】
- 软件成本：XX%【行业通用规范】
- 服务成本：XX%【行业通用规范】

**效益预估**：
- 投资回收期：X.X年【行业通用规范】
- 年节约成本：XX万元【行业通用规范，基于同类项目经验】

---

## 重要要求

**核心原则**：本方案设计必须基于上一步骤的"需求分析结果"，架构和系统设计要直接解决需求分析中识别的问题。

1. **参考需求分析**：
   - 感知层设备要对应需求分析中的数据采集需求
   - 网络层要满足需求分析中的覆盖和性能要求
   - **核心应用系统必须逐一对应需求分析中识别的核心痛点和需求**
   - 每个系统的【系统概述】要说明它解决了需求分析中的哪些具体问题

2. **标注要求**：
   - 所有内容必须标注信息来源：【手工输入】/【资料专属】/【行业通用规范】/【贴合场景需求】
   - 万物互联引擎集成部分必须标注【核心技术融合点】

3. **撰写规范**：
   - 采用总-分结构 + 观点前置
   - 每章3-5个分支论点，每个论点≤50字
   - 每个论点1-3个支撑点，每个支撑点≤30字

4. **信息来源优先级**：
   - 优先级1：需求分析结果（必须参考）
   - 优先级2：用户手工输入信息
   - 优先级3：用户提供的方案解决对策
   - 优先级4：已采纳文档的分析结果
   - 优先级5：行业通用规范

请严格按照以上要求生成完整的方案设计文档。`;
        },

        // 新增：构建调用 solution-design-agent 的 Prompt
        buildSolutionDesignAgentPrompt(projectData) {
            const name = projectData?.name || '未命名项目';
            const scenarioType = projectData?.scenarioType || '智慧园区';
            const budget = projectData?.budget || '未提供';
            const timeline = projectData?.timeline || '未提供';
            const stakeholders = projectData?.stakeholders || '未提供';
            const solutionStrategy = projectData?.solutionStrategy || '未提供';

            // 获取场景信息
            const scenarioInfo = window.KnowledgeBase?.getScenarioTypeInfo ?
                window.KnowledgeBase.getScenarioTypeInfo(scenarioType) :
                { scale: '园区级', features: [], systems: [] };

            // 整合需求分析结果
            let requirementAnalysis = '';
            if (projectData?.requirementAnalysis && projectData.requirementAnalysis.trim()) {
                requirementAnalysis = `\n\n## 需求分析结果\n\n${projectData.requirementAnalysis}\n\n`;
            }

            // 整合文件分析结果
            let filesAnalysis = '';
            if (projectData?.fileAnalyses && projectData.fileAnalyses.length > 0) {
                filesAnalysis = '\n\n## 已采纳文档分析结果\n\n';
                projectData.fileAnalyses.forEach((file, index) => {
                    if (file.analysis && file.analysis.trim()) {
                        filesAnalysis += `### 文档 ${index + 1}：${file.name}\n${file.analysis}\n\n`;
                    }
                });
            }

            return `你现在是专业的智慧城市项目方案设计专家（solution-design-agent）。

**核心任务**：基于需求分析结果，为项目生成三份结构化报告，为后续方案设计奠定基础。

================================================================================
**【核心规则】全程必须遵守**
================================================================================

1. **【最高优先级】基于需求分析**：
   所有内容必须严格基于需求分析结果，不得脱离需求分析进行无意义扩展。

2. **【信息来源标注】**：
   所有信息必须清晰标注来源：
   - 【需求分析】来自需求分析结果
   - 【手工输入】用户手工输入的信息
   - 【XX资料】来自具体的文档名称
   - 【基于XX信息推导】基于现有信息逻辑推导
   - 【行业通用规范补充】行业标准内容

3. **【数值真实性】**：
   软硬件投入信息中，无明确数值的标注"未提供具体数值（XX资料中无相关信息）"，
   **不得自行估算**任何数值。

4. **【模块化呈现】**：
   每份报告按独立模块结构化呈现，逻辑连贯，不打乱信息梳理顺序。

================================================================================

## 项目基本信息

项目名称：${name}
场景类型：${scenarioType}
场景规模：${scenarioInfo.scale}
预算范围：${budget}
交付时间：${timeline}
核心干系人：${stakeholders}

**方案解决对策**：
${solutionStrategy}

${filesAnalysis}
${requirementAnalysis}
================================================================================

## 输出要求

请严格按照以下结构生成三份报告：

---

### **第一份报告：项目核心信息总结报告**

#### 模块一：项目背景与规模
**1.1 项目背景**
- 项目建设背景描述【来源标注】

**1.2 项目规模**
- 建筑面积、覆盖范围、服务对象等【来源标注】

#### 模块二：现有建设与系统使用情况
**2.1 现有系统**
- 现有系统名称、建设情况【来源标注】

**2.2 使用情况**
- 系统使用效果、问题等【来源标注】

#### 模块三：痛点难点及关注点
**3.1 核心痛点**
- 痛点描述【来源标注】
- 至少列出3-5个核心痛点

**3.2 关注重点**
- 用户关注的重点【来源标注】

#### 模块四：软硬件投入情况
**4.1 硬件投入**
- 设备类型、数量、预算
- 无明确数值的标注"未提供具体数值（手工输入/XX资料中无相关信息）"

**4.2 软件投入**
- 系统类型、预算
- 无明确数值的标注"未提供具体数值"

**4.3 运维投入**
- 运维成本、人力投入
- 无明确数值的标注"未提供具体数值"

#### 模块五：项目建设目标
**5.1 总体目标**
- 总体建设目标【来源标注】

**5.2 具体目标**
- 具体建设目标【来源标注】
- 至少列出3-5个具体目标

#### 模块六：政策适配性（可选）
- 政策符合性分析【行业通用规范补充】

#### 模块七：现有资源复用性（可选）
- 可复用资源分析【来源标注】

#### 模块八：项目建设周期建议（可选）
- 建设周期建议【行业通用规范补充】

---

### **第二份报告：项目理解描述报告**

#### 模块一：项目核心定位
**1.1 业务定位**
- 项目在业务层面的定位【基于需求分析信息推导】

**1.2 技术定位**
- 项目在技术层面的定位【基于需求分析信息推导 + 行业通用规范补充】

#### 模块二：软件模块梳理
根据场景类型"${scenarioType}"的核心业务逻辑划分软件模块：

${scenarioType === '智慧园区' ? `
**2.1 安防管理模块**
- 核心功能【基于需求分析推导】
- 系统组成【行业通用规范补充】

**2.2 能耗管理模块**
- 核心功能【基于需求分析推导】

**2.3 停车管理模块**
- 核心功能【基于需求分析推导】

**2.4 运营管理模块**
- 核心功能【行业通用规范补充】
` : scenarioType === '智慧医疗' ? `
**2.1 智慧门诊模块**
- 核心功能【基于需求分析推导】

**2.2 智慧病房模块**
- 核心功能【基于需求分析推导】

**2.3 护理管理模块**
- 核心功能【基于需求分析推导】

**2.4 医院运营管理模块**
- 核心功能【行业通用规范补充】
` : `
**2.1 核心业务模块1**
- 核心功能【基于需求分析推导】

**2.2 核心业务模块2**
- 核心功能【基于需求分析推导】

**2.3 核心业务模块3**
- 核心功能【行业通用规范补充】
`}

#### 模块三：建设边界界定
**3.1 建设内容边界**
- 本项目建设内容【基于需求分析推导】
- 不包含内容【基于需求分析推导】

**3.2 技术边界**
- 技术范围【基于需求分析推导】
- 集成边界【行业通用规范补充】

#### 模块四：技术适配初步方向
**4.1 万物互联引擎适配**
- IoT统一接入平台适用场景【基于需求分析推导】
- 数据中台适用场景【行业通用规范补充】
- 业务中台适用场景【行业通用规范补充】
- IOC可视化平台适用场景【基于需求分析推导】

**4.2 场景技术栈**
- 推荐技术栈【基于场景类型推导】
- 技术选型理由【基于场景特征推导】

---

### **第三份报告：技术提示与选型分析报告**

#### 模块一：核心技术落地适配【贴合场景需求】
**1.1 万物互联引擎 - IoT统一接入平台**
- 推荐理由：具体说明为什么推荐
- 适用场景：具体适用哪些设备/系统
- 集成方式：如何集成
- 核心价值：带来什么价值（具体数据）

**1.2 万物互联引擎 - 数据中台**
- 推荐理由、适用场景、集成方式、核心价值

**1.3 万物互联引擎 - 业务中台**
- 推荐理由、适用场景、集成方式、核心价值

**1.4 万物互联引擎 - IOC可视化平台**
- 推荐理由、适用场景、集成方式、核心价值

**1.5 场景特定技术【贴合场景需求】**
- 根据场景类型推荐特定技术
- 推荐理由、适用场景

#### 模块二：行业通用技术选型【行业通用适配】
**2.1 网络通信**
- 有线网络技术选型
- 无线网络技术选型

**2.2 服务器设备**
- 应用服务器选型
- 数据库服务器选型
- 存储设备选型

**2.3 软件系统**
- 操作系统选型
- 数据库选型
- 中间件选型

#### 模块三：软硬件配套建议
**3.1 硬件设备配套**
- 感知设备配套【贴合场景需求】
- 网络设备配套【行业通用适配】
- 服务器设备配套【行业通用适配】

**3.2 软件系统配套**
- 基础软件配套【行业通用适配】
- 应用软件配套【贴合场景需求】

**3.3 网络通信配套**
- 有线网络配套【行业通用适配】
- 无线网络配套【贴合场景需求】

---

## 输出格式

请严格按照以下格式输出三份报告，使用明确的分隔符：

\`\`\`第一份报告：项目核心信息总结报告\`\`\`

[报告内容...]

\`\`\`第二份报告：项目理解描述报告\`\`\`

[报告内容...]

\`\`\`第三份报告：技术提示与选型分析报告\`\`\`

[报告内容...]

---

**重要提示**：
1. 每个模块的信息都要标注来源
2. 软硬件投入数值不得估算，未提供的明确标注
3. 软件模块梳理要结合场景类型的业务逻辑
4. 技术选型要区分【贴合场景需求】和【行业通用适配】
5. 所有内容必须基于需求分析结果，不得脱离实际`;
        },

        // 新增：构建生成项目理解报告的Prompt（需求分析阶段调用）
        buildProjectUnderstandingReportsPrompt(projectData) {
            const name = projectData?.name || '未命名项目';
            const scenarioType = projectData?.scenarioType || '智慧园区';
            const budget = projectData?.budget || '未提供';
            const timeline = projectData?.timeline || '未提供';
            const stakeholders = projectData?.stakeholders || '未提供';
            const solutionStrategy = projectData?.solutionStrategy || '未提供';

            // 获取场景信息
            const scenarioInfo = window.KnowledgeBase?.getScenarioTypeInfo ?
                window.KnowledgeBase.getScenarioTypeInfo(scenarioType) :
                { scale: '园区级', features: [], systems: [] };

            // 整合需求分析结果
            let requirementAnalysis = '';
            if (projectData?.requirementAnalysis && projectData.requirementAnalysis.trim()) {
                requirementAnalysis = `\n\n## 需求分析结果\n\n${projectData.requirementAnalysis}\n\n`;
            }

            // 整合文件分析结果
            let filesAnalysis = '';
            if (projectData?.fileAnalyses && projectData.fileAnalyses.length > 0) {
                filesAnalysis = '\n\n## 已采纳文档分析结果\n\n';
                projectData.fileAnalyses.forEach((file, index) => {
                    if (file.analysis && file.analysis.trim()) {
                        filesAnalysis += `### 文档 ${index + 1}：${file.name}\n${file.analysis}\n\n`;
                    }
                });
            }

            return `你现在是专业的智慧城市项目方案设计专家。

**核心任务**：基于需求分析结果，为项目生成三份结构化报告，作为后续方案设计的基础。

================================================================================
**【核心规则】全程必须遵守**
================================================================================

1. **【最高优先级】基于需求分析**：
   所有内容必须严格基于需求分析结果，不得脱离需求分析进行无意义扩展。

2. **【信息来源标注】**：
   所有信息必须清晰标注来源：
   - 【需求分析】来自需求分析结果
   - 【手工输入】用户手工输入的信息
   - 【XX资料】来自具体的文档名称
   - 【基于XX信息推导】基于现有信息逻辑推导
   - 【行业通用规范补充】行业标准内容

3. **【数值真实性】**：
   软硬件投入信息中，无明确数值的标注"未提供具体数值（XX资料中无相关信息）"，
   **不得自行估算**任何数值。

4. **【模块化呈现】**：
   每份报告按独立模块结构化呈现，逻辑连贯，不打乱信息梳理顺序。

================================================================================

## 项目基本信息

项目名称：${name}
场景类型：${scenarioType}
场景规模：${scenarioInfo.scale}
预算范围：${budget}
交付时间：${timeline}
核心干系人：${stakeholders}

**方案解决对策**：
${solutionStrategy}

${filesAnalysis}
${requirementAnalysis}
================================================================================

## 输出要求

请严格按照以下结构生成三份报告：

---

### **第一份报告：项目核心信息总结报告**

#### 模块一：项目背景与规模
**1.1 项目背景**
- 项目建设背景描述【来源标注】

**1.2 项目规模**
- 建筑面积、覆盖范围、服务对象等【来源标注】

#### 模块二：现有建设与系统使用情况
**2.1 现有系统**
- 现有系统名称、建设情况【来源标注】

**2.2 使用情况**
- 系统使用效果、问题等【来源标注】

#### 模块三：痛点难点及关注点
**3.1 核心痛点**
- 痛点描述【来源标注】
- 至少列出3-5个核心痛点

**3.2 关注重点**
- 用户关注的重点【来源标注】

#### 模块四：软硬件投入情况
**4.1 硬件投入**
- 设备类型、数量、预算
- 无明确数值的标注"未提供具体数值（手工输入/XX资料中无相关信息）"

**4.2 软件投入**
- 系统类型、预算
- 无明确数值的标注"未提供具体数值"

**4.3 运维投入**
- 运维成本、人力投入
- 无明确数值的标注"未提供具体数值"

#### 模块五：项目建设目标
**5.1 总体目标**
- 总体建设目标【来源标注】

**5.2 具体目标**
- 具体建设目标【来源标注】
- 至少列出3-5个具体目标

#### 模块六：政策适配性（可选）
- 政策符合性分析【行业通用规范补充】

#### 模块七：现有资源复用性（可选）
- 可复用资源分析【来源标注】

#### 模块八：项目建设周期建议（可选）
- 建设周期建议【行业通用规范补充】

---

### **第二份报告：项目理解描述报告**

#### 模块一：项目核心定位
**1.1 业务定位**
- 项目在业务层面的定位【基于需求分析信息推导】

**1.2 技术定位**
- 项目在技术层面的定位【基于需求分析信息推导 + 行业通用规范补充】

#### 模块二：软件模块梳理
根据场景类型"${scenarioType}"的核心业务逻辑划分软件模块：

${scenarioType === '智慧园区' ? `
**2.1 安防管理模块**
- 核心功能【基于需求分析推导】
- 系统组成【行业通用规范补充】

**2.2 能耗管理模块**
- 核心功能【基于需求分析推导】

**2.3 停车管理模块**
- 核心功能【基于需求分析推导】

**2.4 运营管理模块**
- 核心功能【行业通用规范补充】
` : scenarioType === '智慧医疗' ? `
**2.1 智慧门诊模块**
- 核心功能【基于需求分析推导】

**2.2 智慧病房模块**
- 核心功能【基于需求分析推导】

**2.3 护理管理模块**
- 核心功能【基于需求分析推导】

**2.4 医院运营管理模块**
- 核心功能【行业通用规范补充】
` : `
**2.1 核心业务模块1**
- 核心功能【基于需求分析推导】

**2.2 核心业务模块2**
- 核心功能【基于需求分析推导】

**2.3 核心业务模块3**
- 核心功能【行业通用规范补充】
`}

#### 模块三：建设边界界定
**3.1 建设内容边界**
- 本项目建设内容【基于需求分析推导】
- 不包含内容【基于需求分析推导】

**3.2 技术边界**
- 技术范围【基于需求分析推导】
- 集成边界【行业通用规范补充】

#### 模块四：技术适配初步方向
**4.1 万物互联引擎适配**
- IoT统一接入平台适用场景【基于需求分析推导】
- 数据中台适用场景【行业通用规范补充】
- 业务中台适用场景【行业通用规范补充】
- IOC可视化平台适用场景【基于需求分析推导】

**4.2 场景技术栈**
- 推荐技术栈【基于场景类型推导】
- 技术选型理由【基于场景特征推导】

---

### **第三份报告：技术提示与选型分析报告**

#### 模块一：核心技术落地适配【贴合场景需求】
**1.1 万物互联引擎 - IoT统一接入平台**
- 推荐理由：具体说明为什么推荐
- 适用场景：具体适用哪些设备/系统
- 集成方式：如何集成
- 核心价值：带来什么价值（具体数据）

**1.2 万物互联引擎 - 数据中台**
- 推荐理由、适用场景、集成方式、核心价值

**1.3 万物互联引擎 - 业务中台**
- 推荐理由、适用场景、集成方式、核心价值

**1.4 万物互联引擎 - IOC可视化平台**
- 推荐理由、适用场景、集成方式、核心价值

**1.5 场景特定技术【贴合场景需求】**
- 根据场景类型推荐特定技术
- 推荐理由、适用场景

#### 模块二：行业通用技术选型【行业通用适配】
**2.1 网络通信**
- 有线网络技术选型
- 无线网络技术选型

**2.2 服务器设备**
- 应用服务器选型
- 数据库服务器选型
- 存储设备选型

**2.3 软件系统**
- 操作系统选型
- 数据库选型
- 中间件选型

#### 模块三：软硬件配套建议
**3.1 硬件设备配套**
- 感知设备配套【贴合场景需求】
- 网络设备配套【行业通用适配】
- 服务器设备配套【行业通用适配】

**3.2 软件系统配套**
- 基础软件配套【行业通用适配】
- 应用软件配套【贴合场景需求】

**3.3 网络通信配套**
- 有线网络配套【行业通用适配】
- 无线网络配套【贴合场景需求】

---

## 输出格式

请严格按照以下格式输出三份报告，使用明确的分隔符：

\`\`\`第一份报告：项目核心信息总结报告\`\`\`

[报告内容...]

\`\`\`第二份报告：项目理解描述报告\`\`\`

[报告内容...]

\`\`\`第三份报告：技术提示与选型分析报告\`\`\`

[报告内容...]

---

**重要提示**：
1. 每个模块的信息都要标注来源
2. 软硬件投入数值不得估算，未提供的明确标注
3. 软件模块梳理要结合场景类型的业务逻辑
4. 技术选型要区分【贴合场景需求】和【行业通用适配】
5. 所有内容必须基于需求分析结果，不得脱离实际`;
        },

        buildOutlineGenerationPrompt(projectData) {
            const name = projectData?.name || '未命名项目';
            const scenarioType = projectData?.scenarioType || '智慧园区';
            const solutionStrategy = projectData?.solutionStrategy || '未提供';

            // 整合方案设计结果
            let solutionDesign = '';
            if (projectData?.solutionDesign && projectData.solutionDesign.trim()) {
                solutionDesign = `\n\n## 上一步骤：方案设计结果\n\n${projectData.solutionDesign}\n\n`;
            }

            return `请为${name}生成方案大纲。

================================================================================
**【核心规则】全程必须遵守**
================================================================================

1. **【最高优先级】方案解决对策优先**：
   用户提供的"方案解决对策"无论完整与否，均作为全程核心参考依据。
   大纲结构必须紧密围绕方案对策展开。

2. **信息标注要求**：
   - 【方案对策】用户提供的方案解决对策内容
   - 【方案设计】来自方案设计结果的信息
   - 【文档资料】上传文档中的信息
   - 【行业通用】行业通用规范和标准
   - 【待补充】信息不足需要补充

3. **可编辑性要求**：
   所有输出均需支持用户直接编辑、复用，适配主流办公软件。

================================================================================

## 项目基本信息

项目名称：${name}
场景类型：${scenarioType}

**方案解决对策（核心参考依据）**：
${solutionStrategy}

${solutionDesign}
## 大纲生成要求

**生成优先级**：
1. **【最高】** 必须紧密围绕用户提供的"方案解决对策"构建大纲框架
2. **【次之】** 参考方案设计结果，确保大纲覆盖所有设计要点
3. **【第三】** 整合文档资料中的标准结构和行业经验

**具体要求**：
1. 生成6-8章节的标准大纲，每章包含3-5个小节
2. 大纲结构应符合方案设计的整体思路和方案对策的核心框架
3. 章节安排要逻辑清晰，层次分明
4. 每章的小节要支撑该章的核心主题
5. 确保大纲覆盖方案对策中的所有关键要点`;
        },

        buildDetailWritingPrompt(projectData) {
            const name = projectData?.name || '未命名项目';
            const scenarioType = projectData?.scenarioType || '智慧园区';
            const solutionStrategy = projectData?.solutionStrategy || '未提供';

            // 整合大纲生成结果
            let outline = '';
            if (projectData?.outlineGeneration && projectData.outlineGeneration.trim()) {
                outline = `\n\n## 上一步骤：大纲生成结果\n\n${projectData.outlineGeneration}\n\n`;
            }

            // 整合方案设计结果
            let solutionDesign = '';
            if (projectData?.solutionDesign && projectData.solutionDesign.trim()) {
                solutionDesign = `\n\n## 方案设计结果\n\n${projectData.solutionDesign}\n\n`;
            }

            // 根据场景类型确定语言风格
            const languageStyle = this.getLanguageStyle(scenarioType);

            return `# 智慧城市项目方案细节撰写任务

你作为专业的智慧城市方案撰写专家，需严格按照以下核心规则执行方案细节撰写工作。

================================================================================
**【核心规则】全程必须遵守**
================================================================================

1. **【最高优先级】方案解决对策优先**：
   用户提供的"方案解决对策"无论完整与否，均作为全程核心参考依据。
   所有细节撰写必须紧密围绕方案对策展开，优先表达用户提出的核心思路。

2. **信息标注要求**：
   - 【方案对策】用户提供的方案解决对策内容（最高优先级标注）
   - 【方案设计】来自方案设计结果的信息
   - 【大纲】来自大纲结构的框架性内容
   - 【文档资料】上传文档中的信息
   - 【行业通用规范】行业标准内容
   - 【核心技术融合点】万物互联引擎集成时必须使用
   - 【待补充】信息不足需要补充

3. **可编辑性要求**：
   所有输出的文档、表格均需支持用户直接编辑、复用，无需额外格式调整，
   适配主流办公软件及编辑工具。

================================================================================

## 项目基本信息

项目名称：${name}
场景类型：${scenarioType}

**方案解决对策（核心参考依据）**：
${solutionStrategy}

${outline}
${solutionDesign}
## 核心写作规则（必须严格遵守）

### 1. 结构要求：总-分结构 + 观点前置
- **首先**：在开头清晰陈述主要观点（1-2句话，≤100字）
- **然后**：提供3-5个支撑论点（分支），最多6个
- **每个论点**：有1-3个支撑点

### 2. 字数限制（严格）
- **分支论点**：每个≤50字，每章3-5个
- **二级支撑点**：每个≤30字，每个论点1-3个

### 3. 内容要求
每个支撑点必须包含以下至少一项：
- 解决思路（如何做）
- 实现效果（达到什么效果）
- 功能特性（有什么功能）
- 技术逻辑（技术实现路径）
- 解决痛点（解决了什么问题）

### 4. 标注要求（必须标注）
- **用户专属内容**：【方案对策】或【文档资料】
- **行业标准内容**：【行业通用规范】
- **技术集成内容**：【核心技术融合点】（万物互联引擎集成时必须使用）
- 所有标注必须包含具体细节，不能泛泛而谈

### 5. 语言风格：${languageStyle.style}

**风格特点**：${languageStyle.description}

**关键词**：${languageStyle.keywords}

### 6. 万物互联引擎集成规范

当描述万物互联引擎集成时，必须使用以下格式：

【核心技术融合点】万物互联引擎-XX组件

在XX系统中，通过XX组件实现XX功能。
- **集成位置**：XX系统的XX层
- **集成方式**：XX API/数据管道/事件总线
- **核心价值**：XX（效率提升/成本降低/体验改善的具体数据）

## 撰写格式要求

请按照以下格式撰写每章内容：

\`\`\`markdown
## {章节标题}

{开篇段落：清晰陈述主要观点，1-2句话，≤100字}

### {小节1标题}

**1.1 {分支论点1}** 【标注：手工输入/资料专属/行业通用规范/核心技术融合点】

{1-2句话展开论点，≤50字}

- **支撑点1**：{≤30字}
- **支撑点2**：{≤30字}

【核心技术融合点】万物互联引擎-XX组件（如适用）

在XX系统中，通过XX组件实现XX功能。
- **集成位置**：XX系统的XX层
- **集成方式**：XX API/数据管道/事件总线
- **核心价值**：XX（效率提升/成本降低/体验改善的具体数据）

**1.2 {分支论点2}**

{1-2句话展开，≤50字}

- **支撑点1**：{≤30字}
- **支撑点2**：{≤30字}

### {小节2标题}
...
\`\`\`

## 质量检查清单

撰写每章前请检查：

**结构检查**：
- ✓ 主要观点在开头陈述（观点前置）
- ✓ 3-5个分支论点（或按大纲要求）
- ✓ 每个分支论点≤50字
- ✓ 每个论点有1-3个支撑点
- ✓ 每个支撑点≤30字

**标注检查**：
- ✓ 所有用户专属内容标记【手工输入/资料专属】
- ✓ 所有行业标准内容标记【行业通用规范】
- ✓ 所有万物互联引擎集成标记【核心技术融合点】
- ✓ 所有标注包含具体细节（不泛泛而谈）

**内容检查**：
- ✓ 描述了解决思路、实现效果、功能特性或技术逻辑
- ✓ 包含具体数据和指标（如适用）
- ✓ 语言风格匹配场景类型
- ✓ 内容与前置阶段保持一致

## 常见错误（避免）

❌ 缺少来源标注 - 必须标记用户专属/行业标准/技术融合
❌ 模糊描述 - 必须具体说明是什么、怎么做
❌ 缺少技术融合点 - 描述万物互联引擎集成时必须用【核心技术融合点】
❌ 论点过多/过少 - 坚持每章3-5个主要论点（最多6个）
❌ 超出字数限制 - 分支论点≤50字，支撑点≤30字
❌ 语言风格不符 - 风格必须匹配场景类型
❌ 缺少数据/指标 - 使用具体数字支持主张
❌ 泛泛而谈 - 标注必须包含具体细节

请严格按照以上要求撰写完整的方案细节文档。`;
        },

        getLanguageStyle(scenarioType) {
            const styles = {
                '智慧城市一网统管': {
                    style: '专业、正式、权威',
                    description: '政府项目风格，强调统筹、协同、治理能力',
                    keywords: '治理、协同、统筹、提升、优化'
                },
                '智慧园区': {
                    style: '专业、注重效率',
                    description: '商业项目风格，强调效率、成本、收益',
                    keywords: '效率、成本、收益、优化、管理'
                },
                '商业综合体': {
                    style: '专业、注重效率',
                    description: '商业项目风格，强调效率、成本、收益',
                    keywords: '效率、成本、收益、优化、管理'
                },
                '智慧社区': {
                    style: '亲切、便民',
                    description: '公共服务风格，强调便民、服务、改善',
                    keywords: '便民、服务、改善、提升、便捷'
                },
                '智慧农业': {
                    style: '亲切、便民',
                    description: '公共服务风格，强调便民、服务、改善',
                    keywords: '便民、服务、改善、提升、便捷'
                },
                '智慧后勤': {
                    style: '专业、注重效率',
                    description: '商业项目风格，强调规范化、流程化',
                    keywords: '规范、流程、效率、监管、优化'
                },
                '智慧物业': {
                    style: '专业、注重服务',
                    description: '服务导向风格，强调服务品质、业主体验',
                    keywords: '服务、品质、体验、满意、提升'
                },
                '智慧医疗': {
                    style: '专业、严谨',
                    description: '医疗项目风格，强调安全、效率、质量',
                    keywords: '安全、效率、质量、规范、提升'
                }
            };

            return styles[scenarioType] || {
                style: '专业',
                description: '通用专业风格',
                keywords: '优化、提升、改善、管理'
            };
        },

        buildPPTGenerationPrompt(projectData) {
            const name = projectData?.name || '未命名项目';
            const scenarioType = projectData?.scenarioType || '智慧园区';

            // 整合细节撰写结果 - 优先使用选择的文档
            let detailWriting = '';
            let selectedDocInfo = '';

            if (projectData?.detailWritingDocuments && projectData.detailWritingDocuments.length > 0) {
                const selectedDoc = projectData.detailWritingDocuments.find(d => d.selectedForPPT) ||
                                  projectData.detailWritingDocuments[0];

                if (selectedDoc) {
                    detailWriting = `\n\n## PPT参考文档\n\n文档名称：${selectedDoc.name}\n文档来源：${selectedDoc.source === 'ai' ? 'AI生成' : '导入文档'}\n\n${selectedDoc.content}\n\n`;
                    selectedDocInfo = `\n\n**说明**：PPT将基于您选择的文档"${selectedDoc.name}"进行生成。`;
                }
            } else if (projectData?.detailWriting && projectData.detailWriting.trim()) {
                detailWriting = `\n\n## 上一步骤：细节撰写结果\n\n${projectData.detailWriting}\n\n`;
            }

            return `请为${name}生成PPT结构：

场景类型：${scenarioType}
${detailWriting}
请基于以上方案细节，生成10-15页的PPT内容结构。

要求：
1. 每页包含标题和核心要点（3-5个要点）
2. 提炼关键信息，突出方案亮点
3. 建议适当的图表类型（架构图、流程图、对比表等）
4. PPT结构要清晰，逻辑连贯${selectedDocInfo}`;
        },

        buildFinalOutputPrompt(projectData) {
            const name = projectData?.name || '未命名项目';
            const scenarioType = projectData?.scenarioType || '智慧园区';

            // 整合所有前置步骤结果
            let allPreviousResults = '';

            if (projectData?.solutionDesign && projectData.solutionDesign.trim()) {
                allPreviousResults += `\n\n## 方案设计结果\n\n${projectData.solutionDesign}\n\n`;
            }

            if (projectData?.outlineGeneration && projectData.outlineGeneration.trim()) {
                allPreviousResults += `\n\n## 大纲生成结果\n\n${projectData.outlineGeneration}\n\n`;
            }

            if (projectData?.detailWriting && projectData.detailWriting.trim()) {
                allPreviousResults += `\n\n## 细节撰写结果\n\n${projectData.detailWriting}\n\n`;
            }

            if (projectData?.pptGeneration && projectData.pptGeneration.trim()) {
                allPreviousResults += `\n\n## PPT生成结果\n\n${projectData.pptGeneration}\n\n`;
            }

            return `请生成${name}的最终输出文档：

场景类型：${scenarioType}
${allPreviousResults}
请基于以上所有前置步骤的结果，生成一份完整、规范、可直接交付的方案文档。

要求：
1. 整合所有步骤的核心内容
2. 形成完整的方案文档结构
3. 内容连贯、逻辑清晰
4. 符合行业规范和标准格式`;
        },

        // ========== 资料收集：合并文件分析结果 ==========
        mergeFileAnalyses(fileAnalyses) {
            if (!fileAnalyses || fileAnalyses.length === 0) {
                return '';
            }

            // 按最后修改时间排序（最新的在前）
            const sortedFiles = [...fileAnalyses].sort((a, b) => {
                const timeA = new Date(a.lastModified || a.uploadTime || 0).getTime();
                const timeB = new Date(b.lastModified || b.uploadTime || 0).getTime();
                return timeB - timeA;
            });

            let mergedContent = '';
            sortedFiles.forEach((file, index) => {
                if (index > 0) {
                    mergedContent += '\n\n' + '='.repeat(100) + '\n\n';
                }

                mergedContent += `【文档 ${index + 1}】${file.name}\n`;
                mergedContent += `文件大小：${file.size ? (file.size / 1024).toFixed(2) : '未知'} KB\n`;
                mergedContent += `修改时间：${file.lastModified || '未知'}\n\n`;

                if (file.analysis && file.analysis.trim()) {
                    mergedContent += file.analysis;
                } else {
                    mergedContent += '（暂无分析结果）';
                }
            });

            return mergedContent;
        },

        saveProjectState() {
            const state = {
                currentStage: this.currentStage,
                projectData: this.projectData,
                stages: this.stages
            };
            sessionStorage.setItem('project_state', JSON.stringify(state));
        },

        loadProjectState() {
            const saved = sessionStorage.getItem('project_state');
            if (saved) {
                try {
                    const state = JSON.parse(saved);
                    this.currentStage = state.currentStage || 0;
                    this.projectData = state.projectData || this.projectData;
                    this.stages = state.stages || this.stages;
                } catch (e) {
                    console.error('Failed to load project state:', e);
                }
            }
        }
    },
    mounted() {
        // 🔧 重要：将app实例暴露到window，供Agent使用
        window.app = this;

        // 🔍 诊断：检查Agent系统是否已加载
        console.log('========================================');
        console.log('🔍 Agent系统诊断开始');
        console.log('========================================');
        console.log('1. 检查 window.AgentSystem:', typeof window.AgentSystem);
        console.log('2. 检查 BaseAgent:', typeof BaseAgent);
        console.log('3. 检查 AgentOrchestrator:', typeof AgentOrchestrator);
        console.log('4. window.app已设置:', !!window.app);

        // 如果window.AgentSystem不存在，手动创建
        if (typeof window.AgentSystem === 'undefined') {
            console.warn('⚠️ window.AgentSystem 未定义，手动创建...');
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

                initializeAgentSystem: function(rootInstance) {
                    console.log('🚀 [AgentSystem] 初始化AgentOrchestrator...');
                    const orchestrator = new AgentOrchestrator(rootInstance);
                    orchestrator.initializeAgents();
                    console.log('✅ [AgentSystem] AgentOrchestrator初始化完成');
                    return orchestrator;
                }
            };
            console.log('✅ window.AgentSystem 已手动创建');
        }

        console.log('✅ window.AgentSystem 已定义');
        console.log('5. AgentSystem包含的类:', Object.keys(window.AgentSystem));

        // 初始化Agent系统
        console.log('🚀 开始初始化Agent系统...');
        try {
            this.orchestrator = window.AgentSystem.initializeAgentSystem(this);
            window.orchestrator = this.orchestrator;
            console.log('✅ Agent系统初始化成功');
            console.log('6. Orchestrator已创建:', !!this.orchestrator);
            console.log('7. 已注册的Agent数量:', Object.keys(this.orchestrator.agents).length);
        } catch (error) {
            console.error('❌ Agent系统初始化失败:', error);
            console.error('错误堆栈:', error.stack);
            this.orchestrator = null;
        }

        console.log('========================================');
        console.log('🔍 Agent系统诊断完成');
        console.log('========================================\n');

        // 先尝试加载配置文件
        this.loadConfigFromFile().then(() => {
            // 配置文件加载完成后，再加载localStorage中的配置（优先级更高）
            const savedProvider = localStorage.getItem('api_provider');
            const savedApiKey = localStorage.getItem('api_key');
            const savedBaseUrl = localStorage.getItem('api_base_url');
            const savedModel = localStorage.getItem('api_model');

            // localStorage的配置优先级高于配置文件
            if (savedProvider) {
                this.apiProvider = savedProvider;
            }

            if (savedApiKey) {
                this.apiKey = savedApiKey;
            }

            if (savedBaseUrl) {
                this.apiBaseUrl = savedBaseUrl;
            }

            // 如果有provider但没有model，或者model为空，初始化默认值
            if (savedProvider && (!savedModel || savedModel === '')) {
                this.handleProviderChange();
            } else if (savedModel) {
                this.apiModel = savedModel;
            }

            // 【重要】自动修复：如果apiBaseUrl为空或undefined，从APIProviders获取默认值
            if (!this.apiBaseUrl || this.apiBaseUrl === '' || this.apiBaseUrl === 'undefined') {
                console.warn('⚠️ 检测到 apiBaseUrl 为空，自动使用默认值');
                const provider = APIProviders[this.apiProvider];
                if (provider && provider.baseUrl) {
                    this.apiBaseUrl = provider.baseUrl;
                    // 保存到localStorage
                    localStorage.setItem('api_base_url', this.apiBaseUrl);
                    console.log('✅ 已自动修复 baseUrl:', this.apiBaseUrl);
                }
            }

            // 如果apiKey为空，显示配置弹窗
            if (!this.apiKey) {
                this.showApiConfig = true;
            }

            this.loadProjectState();
        });
    },
    provide() {
        return {
            executeStage: this.executeStage.bind(this),
            rootInstance: this
        };
    }
})
.component('stage-initialization', StageInitialization)
.component('stage-data-collection', StageDataCollectionEnhanced)
.component('stage-requirement-analysis', StageRequirementAnalysisEnhanced)
.component('stage-solution-design', {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">方案设计</h2>

            <!-- 未执行状态 -->
            <div v-if="!loading && !result" class="space-y-6">
                <div class="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
                    <div class="flex items-start">
                        <div class="flex-shrink-0">
                            <i class="fas fa-sitemap text-3xl text-blue-600"></i>
                        </div>
                        <div class="ml-4 flex-1">
                            <h3 class="text-lg font-semibold text-gray-900 mb-2">智慧城市5层架构设计</h3>
                            <p class="text-sm text-gray-700 mb-4">
                                基于需求分析结果，Agent将设计包含感知层、网络层、数据层、平台层、应用层的完整技术架构，并提供万物互联引擎、应用系统和技术选型建议。
                            </p>
                            <div class="grid grid-cols-2 gap-3 text-sm">
                                <div class="flex items-center text-gray-600">
                                    <i class="fas fa-check-circle text-green-500 mr-2"></i>
                                    <span>5层架构设计</span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <i class="fas fa-check-circle text-green-500 mr-2"></i>
                                    <span>万物互联引擎</span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <i class="fas fa-check-circle text-green-500 mr-2"></i>
                                    <span>应用系统设计</span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <i class="fas fa-check-circle text-green-500 mr-2"></i>
                                    <span>技术选型建议</span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <i class="fas fa-check-circle text-green-500 mr-2"></i>
                                    <span>部署架构方案</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <button @click="startStage"
                        class="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                    <i class="fas fa-play mr-2"></i>开始方案设计
                </button>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading" class="space-y-6">
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
                    <div class="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                    <p class="text-lg font-medium text-gray-900 mb-2">{{ loadingMessage }}</p>
                    <p class="text-sm text-gray-600">AI正在设计5层架构和技术方案...</p>
                </div>
            </div>

            <!-- 执行完成状态 -->
            <div v-if="result" class="space-y-6">
                <!-- 成功提示 -->
                <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div class="flex items-center">
                        <i class="fas fa-check-circle text-green-600 text-2xl mr-3"></i>
                        <div>
                            <p class="font-semibold text-green-900">方案设计完成</p>
                            <p class="text-sm text-green-700">已生成完整的5层架构设计方案</p>
                        </div>
                    </div>
                </div>

                <!-- 方案设计结果 -->
                <div class="bg-white border-2 border-indigo-200 rounded-lg overflow-hidden shadow-lg">
                    <div class="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 px-6 py-4">
                        <h3 class="text-lg font-semibold text-white">
                            <i class="fas fa-file-alt mr-2"></i>方案设计结果
                        </h3>
                        <p class="text-sm text-indigo-100 mt-1">完整的5层架构设计方案</p>
                    </div>
                    <div class="p-6">
                        <div v-html="renderMarkdown(result)" class="markdown-content"></div>
                    </div>
                </div>


                <!-- 技术选型 -->
                <div id="tech-selection" class="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div class="bg-gradient-to-r from-rose-600 to-pink-600 px-6 py-4 flex items-center justify-between">
                        <h3 class="text-lg font-semibold text-white">
                            <i class="fas fa-cogs mr-2"></i>技术选型建议
                        </h3>
                        <div class="flex items-center space-x-2">
                            <button v-if="!techSelectionGenerated && !generatingTechSelection"
                                    @click="generateTechSelection"
                                    class="text-sm px-3 py-1 bg-white bg-opacity-20 text-white rounded-md hover:bg-opacity-30 transition-colors">
                                <i class="fas fa-magic mr-1"></i>AI生成选型
                            </button>
                            <button v-if="techSelectionGenerated"
                                    @click="startEditingTechSelection"
                                    class="text-sm px-3 py-1 bg-white bg-opacity-20 text-white rounded-md hover:bg-opacity-30 transition-colors">
                                <i class="fas fa-edit mr-1"></i>编辑
                            </button>
                            <button v-if="techSelectionGenerated"
                                    @click="generateTechSelection"
                                    class="text-sm px-3 py-1 bg-blue-500 bg-opacity-50 text-white rounded-md hover:bg-opacity-70 transition-colors">
                                <i class="fas fa-sync mr-1"></i>重新生成
                            </button>
                            <div v-if="editingTechSelection" class="flex items-center space-x-2">
                                <button @click="cancelEditingTechSelection"
                                        class="text-sm px-3 py-1 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">
                                    <i class="fas fa-times mr-1"></i>取消
                                </button>
                                <button @click="saveTechSelection"
                                        class="text-sm px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                                    <i class="fas fa-save mr-1"></i>保存
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 生成中状态 -->
                    <div v-if="generatingTechSelection" class="p-8 text-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto mb-4"></div>
                        <p class="text-lg font-medium text-gray-900 mb-2">AI正在生成技术选型方案...</p>
                        <p class="text-sm text-gray-600">基于项目场景、需求分析和AI知识库进行智能分析</p>
                    </div>

                    <!-- 预览模式 -->
                    <div v-if="!editingTechSelection && !generatingTechSelection" class="p-6">
                        <div v-if="!techSelectionGenerated" class="text-center py-8 text-gray-500">
                            <i class="fas fa-robot text-4xl mb-3 text-gray-300"></i>
                            <p class="text-lg mb-2">暂无技术选型方案</p>
                            <p class="text-sm">点击右上角"AI生成选型"按钮，基于项目需求智能生成技术选型</p>
                        </div>
                        <div v-else>
                            <div v-html="getTechSelectionContent()" class="markdown-content"></div>
                        </div>
                    </div>

                    <!-- 编辑模式 -->
                    <div v-if="editingTechSelection && !generatingTechSelection" class="p-6 space-y-6">
                        <!-- 核心技术落地适配 -->
                        <div class="border border-gray-200 rounded-lg p-4">
                            <h4 class="font-semibold text-gray-900 mb-3 flex items-center">
                                <i class="fas fa-star text-amber-500 mr-2"></i>核心技术落地适配
                                <span class="text-xs font-normal text-gray-500 ml-2">【贴合场景需求】</span>
                            </h4>
                            <textarea v-model="techSelectionData.scenarioSpecific"
                                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"
                                      rows="6"
                                      placeholder="针对【项目场景类型】的特定技术选型，标注【贴合场景需求】"></textarea>
                        </div>

                        <!-- 行业通用技术选型 -->
                        <div class="border border-gray-200 rounded-lg p-4">
                            <h4 class="font-semibold text-gray-900 mb-3 flex items-center">
                                <i class="fas fa-industry text-blue-500 mr-2"></i>行业通用技术选型
                                <span class="text-xs font-normal text-gray-500 ml-2">【行业通用适配】</span>
                            </h4>
                            <textarea v-model="techSelectionData.industryGeneric"
                                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                      rows="5"
                                      placeholder="智慧城市行业通用的主流技术栈，标注【行业通用适配】"></textarea>
                        </div>

                        <!-- 软硬件配套建议 -->
                        <div class="border border-gray-200 rounded-lg p-4">
                            <h4 class="font-semibold text-gray-900 mb-3 flex items-center">
                                <i class="fas fa-tools text-emerald-500 mr-2"></i>软硬件配套建议
                            </h4>
                            <textarea v-model="techSelectionData.hardwareSoftware"
                                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                                      rows="4"
                                      placeholder="服务器、网络设备、终端设备等软硬件配套方案"></textarea>
                        </div>
                    </div>
                </div>

                <!-- 操作按钮 -->
                <div class="flex justify-between">
                    <button @click="$emit('back')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                        <i class="fas fa-arrow-left mr-2"></i>上一步
                    </button>
                    <button @click="handleNext" class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        确认并继续<i class="fas fa-arrow-right ml-2"></i>
                    </button>
                </div>
            </div>
        </div>
    `,
    props: ['projectData'],
    inject: ['executeStage', 'rootInstance'],
    data() {
        return {
            loading: false,
            loadingMessage: '',  // 添加缺失的 loadingMessage 属性
            result: null,
            showAnalysisRef: false,
            showFullSolution: false,
            activeSection: '',
            expandedLayers: {
                perception: true,
                network: true,
                data: true,
                platform: true,
                application: true
            },
            solutionSections: [
                { id: 'overall-architecture', title: '总体架构', icon: 'fas fa-layer-group' },
                { id: 'application-systems', title: '核心应用系统', icon: 'fas fa-th-large' },
                { id: 'tech-selection', title: '技术选型', icon: 'fas fa-cogs' }
            ],
            // 技术选型编辑相关
            editingTechSelection: false,
            generatingTechSelection: false,
            techSelectionGenerated: false,
            techSelectionData: {
                scenarioSpecific: '',  // 核心技术落地适配
                industryGeneric: '',    // 行业通用技术选型
                hardwareSoftware: ''    // 软硬件配套建议
            },
            techSelectionBackup: null,  // 用于取消编辑时恢复

            // 应用系统编辑相关
            editingApplicationSystems: false,
            applicationSystems: [],  // 应用系统列表
            applicationSystemsBackup: null  // 用于取消编辑时恢复
        };
    },
    methods: {
        async startStage() {
            this.loading = true;
            this.loadingMessage = '正在生成方案设计，预计需要 2-3 分钟...';
            try {
                console.log('🚀 [方案设计] 开始执行方案设计阶段');
                console.log('📊 [方案设计] projectData:', this.projectData);

                this.result = await this.executeStage('solutionDesign', this.projectData);

                console.log('✅ [方案设计] 收到结果');
                console.log('📊 [方案设计] result类型:', typeof this.result);
                console.log('📊 [方案设计] result长度:', this.result?.length || 0);
                console.log('📋 [方案设计] result前1000字符:', this.result?.substring(0, 1000));

                // 保存到sessionStorage以便调试
                sessionStorage.setItem('lastSolutionDesignResult', this.result);
            } catch (error) {
                console.error('❌ [方案设计] 执行失败:', error);
                alert('执行失败：' + error.message);
            } finally {
                this.loading = false;
            }
        },

        handleNext() {
            if (!this.result) {
                alert('请先完成方案设计');
                return;
            }
            this.$emit('next', { solutionDesign: this.result });
        },

        renderMarkdown(markdown) {
            if (!markdown) return '';
            // 使用marked.js将Markdown转换为HTML
            if (typeof marked !== 'undefined') {
                return marked.parse(markdown);
            }
            // 如果marked不可用，返回原始文本（保留换行）
            return markdown.replace(/\n/g, '<br>');
        },

        getRequirementAnalysisSummary() {
            // 获取需求分析的完整内容（不再截断）
            const reqAnalysis = this.projectData?.requirementAnalysis || this.projectData?.mergedAnalysisContent;
            if (!reqAnalysis) return null;
            // 返回完整内容
            return reqAnalysis;
        },

        toggleLayer(layer) {
            this.expandedLayers[layer] = !this.expandedLayers[layer];
        },

        scrollToSection(sectionId) {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                this.activeSection = sectionId;
            }
        },

        getLayerContent(layerName) {
            if (!this.result) return '';
            // 提取指定层的内容
            const patterns = {
                '感知层': [/第1层[：:]\s*感知层[^\n]*/i, /感知层[：:][^\n]*/i, /####?\s*\d*\.?\s*感知层/i],
                '网络层': [/第2层[：:]\s*网络层[^\n]*/i, /网络层[：:][^\n]*/i, /####?\s*\d*\.?\s*网络层/i],
                '数据层': [/第3层[：:]\s*数据层[^\n]*/i, /数据层[：:][^\n]*/i, /####?\s*\d*\.?\s*数据层/i],
                '平台层': [/第4层[：:]\s*平台层[^\n]*/i, /平台层[：:][^\n]*/i, /####?\s*\d*\.?\s*平台层/i],
                '应用层': [/第5层[：:]\s*应用层[^\n]*/i, /应用层[：:][^\n]*/i, /####?\s*\d*\.?\s*应用层/i]
            };

            const layerPatterns = patterns[layerName];
            if (!layerPatterns) return '';

            for (let pattern of layerPatterns) {
                const match = this.result.match(new RegExp(pattern.source + '([\\s\\S]*?)(?=第\\d+层|平台层|数据层|应用层|网络层|感知层|万物互联|应用系统|技术选型|$)', 'i'));
                if (match && match[1]) {
                    return this.formatMarkdown(match[1].trim());
                }
            }

            // 如果没有找到，返回整个结果中包含该层名称的部分
            const sectionMatch = this.result.match(new RegExp(layerName + '[\\s\\S]*?(?=第\\d+层|$)', 'i'));
            return sectionMatch ? this.formatMarkdown(sectionMatch[0].trim()) : '暂无详细内容';
        },

        getSectionContent(sectionKeyword) {
            if (!this.result) return '';

            console.log(`🔍 [getSectionContent] 查找章节: ${sectionKeyword}`);

            // 更灵活的章节匹配模式
            const sectionPatterns = [
                // 1. 匹配 === 标题 === 格式
                new RegExp('===\\s*' + sectionKeyword + '.*?===[\\s\\S]*?(?=====|===|$)', 'i'),
                // 2. 匹配 ## 标题 格式
                new RegExp('##\\s*' + sectionKeyword + '.*?[\\s\\S]*?(?=##\\s|##$|$)', 'i'),
                // 3. 匹配 ### 标题 格式
                new RegExp('###\\s*' + sectionKeyword + '.*?[\\s\\S]*?(?=###\\s|###$|##\\s|$)', 'i'),
                // 4. 匹配 # 标题 格式
                new RegExp('#\\s*' + sectionKeyword + '.*?[\\s\\S]*?(?=#\\s|$)', 'i'),
                // 5. 宽松匹配：包含关键词的行开始
                new RegExp('[#一\\d]+[、.．:：]*\\s*' + sectionKeyword + '[\\s\\S]*?(?=[#一\\d]+[、.．:：]|$)', 'i')
            ];

            for (let i = 0; i < sectionPatterns.length; i++) {
                const pattern = sectionPatterns[i];
                const match = this.result.match(pattern);
                if (match) {
                    console.log(`✅ [getSectionContent] 找到匹配 (模式${i+1}):`, match[0].substring(0, 100) + '...');
                    return this.formatMarkdown(match[0].trim());
                }
            }

            // 如果所有模式都匹配失败，尝试在结果中搜索关键词
            const keywordIndex = this.result.toLowerCase().indexOf(sectionKeyword.toLowerCase());
            if (keywordIndex !== -1) {
                // 提取从关键词开始到下一个章节标题或结尾的内容
                const afterKeyword = this.result.substring(keywordIndex);

                // 改进的章节分割逻辑 - 匹配各种章节标题格式
                const nextSectionPatterns = [
                    /(?:^|\n)#{1,3}\s+/, // ### 或 ## 标题
                    /(?:^|\n)===+/,      // === 标题
                    /(?:^|\n)\d+[、.．]/, // 1. 或 一、 标题
                    /(?:^|\n)[一二三四五六七八九十]+[、.．]/ // 中文数字标题
                ];

                let nextSectionIndex = -1;
                for (const pattern of nextSectionPatterns) {
                    const match = afterKeyword.substring(1).match(pattern); // 从第2个字符开始，避免匹配到关键词行本身
                    if (match && match.index !== -1) {
                        if (nextSectionIndex === -1 || match.index < nextSectionIndex) {
                            nextSectionIndex = match.index + 1; // +1 因为我们从第2个字符开始搜索
                        }
                    }
                }

                if (nextSectionIndex > 0) {
                    const content = afterKeyword.substring(0, nextSectionIndex);
                    console.log(`✅ [getSectionContent] 使用关键词提取:`, content.substring(0, 100) + '...');
                    console.log(`   提取的内容长度: ${content.length} 字符`);
                    return this.formatMarkdown(content.trim());
                } else {
                    // 没有找到下一个章节，提取到结尾
                    const content = afterKeyword;
                    console.log(`✅ [getSectionContent] 使用关键词提取(到结尾):`, content.substring(0, 100) + '...');
                    console.log(`   提取的内容长度: ${content.length} 字符`);
                    return this.formatMarkdown(content.trim());
                }
            }

            console.warn(`⚠️ [getSectionContent] 未找到章节: ${sectionKeyword}`);
            return `该部分内容未找到。请确保AI生成的内容包含"${sectionKeyword}"相关的章节标题。`;
        },

        // 提取总体架构内容（包含"总体架构设计"和"万物互联引擎核心平台设计"）
        getOverallArchitectureContent() {
            if (!this.result) {
                console.warn('⚠️ [getOverallArchitectureContent] result为空');
                return '';
            }

            console.log('🔍 [getOverallArchitectureContent] 提取总体架构内容');
            console.log('📊 [getOverallArchitectureContent] result总长度:', this.result.length);
            console.log('📋 [getOverallArchitectureContent] result前500字符:', this.result.substring(0, 500));

            // 尝试匹配"一、总体架构设计"到"三、核心应用系统设计"之间的内容
            // 或者"总体架构设计"到"核心应用系统"之间的内容
            const patterns = [
                // 匹配"一、总体架构设计"或"## 一、总体架构设计"
                /(?:^|\n)[#一\d]*[、.．:：]\s*总体架构设计[\s\S]*?(?:[#一\d]+[、.．:：]\s*核心应用系统|[#一\d]+[、.．:：]\s*万物互联引擎)/i,
                // 匹配"总体架构设计"章节到下一个主章节
                /(?:^|\n)[#一\d]*[、.．:：]\s*总体架构设计[\s\S]*?(?=(?:\n[#一\d]+[、.．:：])|$)/i
            ];

            for (let pattern of patterns) {
                const match = this.result.match(pattern);
                if (match) {
                    console.log('✅ [getOverallArchitectureContent] 找到匹配，长度:', match[0].length);
                    return this.formatMarkdown(match[0].trim());
                }
            }

            // 如果上面的模式匹配失败，手动提取两个章节并合并
            let content = '';
            const archContent = this.getSectionContent('总体架构设计');
            const iotContent = this.getSectionContent('万物互联引擎');

            if (archContent && !archContent.includes('未找到')) {
                content += archContent;
            }
            if (iotContent && !iotContent.includes('未找到')) {
                content += (content ? '\n\n' : '') + iotContent;
            }

            if (content) {
                console.log('✅ [getOverallArchitectureContent] 合并提取成功');
                return this.formatMarkdown(content);
            }

            console.warn('⚠️ [getOverallArchitectureContent] 未找到总体架构内容');
            return '总体架构内容未找到。';
        },

        // 提取核心应用系统内容
        getCoreApplicationSystemsContent() {
            if (!this.result) return '';

            console.log('🔍 [getCoreApplicationSystemsContent] 提取核心应用系统内容');

            // 直接使用getSectionContent提取"核心应用系统"或"应用系统"
            const content = this.getSectionContent('核心应用系统');

            if (content && !content.includes('未找到')) {
                console.log('✅ [getCoreApplicationSystemsContent] 找到内容');
                return content;
            }

            // 尝试匹配"三、核心应用系统设计"或类似章节
            const pattern = /(?:^|\n)[#一\d]*[、.．:：]\s*核心应用系统设计[\s\S]*?(?=(?:\n[#一\d]+[、.．:：])|$)/i;
            const match = this.result.match(pattern);

            if (match) {
                console.log('✅ [getCoreApplicationSystemsContent] 通过模式匹配找到内容');
                return this.formatMarkdown(match[0].trim());
            }

            console.warn('⚠️ [getCoreApplicationSystemsContent] 未找到核心应用系统内容');
            return '核心应用系统内容未找到。请确保AI生成的内容包含"核心应用系统"或"应用系统"相关的章节。';
        },

        // 技术选型相关方法
        async generateTechSelection() {
            console.log('🤖 [generateTechSelection] 开始生成技术选型');

            // 检查是否有需求分析结果
            const requirementAnalysis = this.projectData?.requirementAnalysis ||
                                       this.projectData?.mergedAnalysisContent;

            if (!requirementAnalysis) {
                alert('⚠️ 请先完成需求分析，然后再生成技术选型方案。');
                return;
            }

            this.generatingTechSelection = true;

            try {
                // 构建技术选型提示词
                const prompt = this.buildTechSelectionPrompt(requirementAnalysis);
                console.log('📝 技术选型提示词构建完成，长度:', prompt.length);

                // 调用AI生成（使用rootInstance）
                if (!this.rootInstance || !this.rootInstance.callAI) {
                    throw new Error('rootInstance.callAI 不可用');
                }

                const result = await this.rootInstance.callAI(prompt);
                console.log('✅ 技术选型生成完成，长度:', result.length);

                // 解析并保存结果
                this.parseTechSelectionResult(result);
                this.techSelectionGenerated = true;

                // 更新到result中
                this.updateTechSelectionInResult();

                console.log('✅ 技术选型已保存到方案中');
            } catch (error) {
                console.error('❌ 技术选型生成失败:', error);
                alert('技术选型生成失败：' + error.message);
            } finally {
                this.generatingTechSelection = false;
            }
        },

        buildTechSelectionPrompt(requirementAnalysis) {
            const scenarioType = this.projectData?.scenarioType || '智慧城市';
            const projectName = this.projectData?.name || '项目';

            return `作为智慧城市技术选型专家，请基于以下项目信息和需求分析结果，进行技术选型分析（基于AI模型知识库，截至2025年初）。

# 项目基本信息
- 项目名称：${projectName}
- 场景类型：${scenarioType}
- 预算范围：${this.projectData?.budget || '待定'}
- 项目周期：${this.projectData?.timeline || '待定'}

# 需求分析结果
${requirementAnalysis.substring(0, 3000)}

# 技术选型分析要求

## 1. 核心分析依据
严格以「用户手工输入专属信息 + 确认后的项目理解描述 + 知识库内场景模板/核心技术适配表」为核心，不脱离项目实际需求进行无意义选型。

## 2. 结构化呈现要求
按以下三大模块结构化输出，逻辑清晰，贴合${scenarioType}场景的建设需求：

### 模块一：核心技术落地适配【贴合场景需求】
针对${scenarioType}场景的特殊技术选型，包括：
- 场景特定的核心技术栈
- 适配该场景的专用技术组件
- 场景定制化的技术方案

每项技术选型必须标注：**【贴合场景需求】**

### 模块二：行业通用技术选型【行业通用适配】
智慧城市${scenarioType}领域的主流通用技术，包括：
- 后端技术栈（Java/Go/Node.js等）
- 前端技术栈（Vue/React/Angular等）
- 数据库选型（MySQL/PostgreSQL/MongoDB/Redis等）
- 中间件选型（Kafka/RabbitMQ/Nginx/ELK等）
- 容器化与编排（Docker/Kubernetes）
- 监控与运维（Prometheus/Grafana/ELK等）

每项技术选型必须标注：**【行业通用适配】**

### 模块三：软硬件配套建议
- 服务器硬件配置
- 网络设备选型
- 终端设备建议
- 安全防护设备
- 存储设备选型

## 3. 选型标注规则
⚠️ **重要**：所有技术选型、软硬件配套建议，均**必须明确标注**：
- **【贴合场景需求】**：针对${scenarioType}场景的特定技术
- **【行业通用适配】**：智慧城市行业通用的主流技术

确保选型的实用性和可落地性，符合行业主流标准。

# 输出格式要求

请使用以下结构输出（严格按格式）：

=== 核心技术落地适配 ===

### 【贴合场景需求】后端技术栈
- 技术选型1：说明
- 技术选型2：说明

### 【贴合场景需求】前端技术栈
- 技术选型1：说明
- 技术选型2：说明

（其他场景特定技术...）

=== 行业通用技术选型 ===

### 【行业通用适配】后端技术栈
- 技术选型1：版本及说明
- 技术选型2：版本及说明

### 【行业通用适配】前端技术栈
...

### 【行业通用适配】数据库选型
...

### 【行业通用适配】中间件选型
...

（其他通用技术...）

=== 软硬件配套建议 ===

### 服务器硬件
...

### 网络设备
...

### 其他配套
...

=== 技术选型完成 ===

请基于以上要求，生成详细、专业、可落地的技术选型方案。`;
        },

        parseTechSelectionResult(result) {
            console.log('🔍 解析技术选型结果...');
            console.log('  - result类型:', typeof result);
            console.log('  - result内容预览:', result?.substring?.(0, 200));

            // 确保result是字符串
            let content = result;
            if (typeof result !== 'string') {
                console.warn('⚠️ result不是字符串，尝试转换');
                content = JSON.stringify(result);
            }

            // 提取三大模块
            const sections = {
                scenarioSpecific: this.extractSection(content, '核心技术落地适配'),
                industryGeneric: this.extractSection(content, '行业通用技术选型'),
                hardwareSoftware: this.extractSection(content, '软硬件配套建议')
            };

            console.log('✅ 解析完成:', {
                scenarioSpecific: sections.scenarioSpecific?.length || 0,
                industryGeneric: sections.industryGeneric?.length || 0,
                hardwareSoftware: sections.hardwareSoftware?.length || 0
            });

            this.techSelectionData = sections;
        },

        extractSection(content, sectionTitle) {
            // 匹配 === 标题 === 到下一个 === 之间的内容
            const pattern = new RegExp(`===\\s*${sectionTitle}\\s*===([\\s\\S]*?)(?===\\s|===|$)`, 'i');
            const match = content.match(pattern);

            if (match && match[1]) {
                return match[1].trim();
            }

            // 备用：匹配 ## 标题格式
            const headingPattern = new RegExp(`#{1,3}\\s*${sectionTitle}([\\s\\S]*?)(?=#{1,3}|$)`, 'i');
            const headingMatch = content.match(headingPattern);

            if (headingMatch && headingMatch[1]) {
                return headingMatch[1].trim();
            }

            return '';
        },

        getTechSelectionContent() {
            if (!this.techSelectionGenerated) {
                return '<p class="text-gray-500">暂无技术选型内容，请点击"AI生成选型"按钮。</p>';
            }

            // 格式化显示技术选型内容
            let content = '<div class="space-y-6">';

            // 核心技术落地适配
            if (this.techSelectionData.scenarioSpecific) {
                content += `
                    <div class="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                        <h4 class="font-semibold text-amber-900 mb-3 flex items-center">
                            <i class="fas fa-star mr-2"></i>核心技术落地适配
                            <span class="ml-2 px-2 py-1 bg-amber-200 text-amber-800 text-xs rounded">【贴合场景需求】</span>
                        </h4>
                        <div class="markdown-content text-sm">${this.formatMarkdown(this.techSelectionData.scenarioSpecific)}</div>
                    </div>
                `;
            }

            // 行业通用技术选型
            if (this.techSelectionData.industryGeneric) {
                content += `
                    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                        <h4 class="font-semibold text-blue-900 mb-3 flex items-center">
                            <i class="fas fa-industry mr-2"></i>行业通用技术选型
                            <span class="ml-2 px-2 py-1 bg-blue-200 text-blue-800 text-xs rounded">【行业通用适配】</span>
                        </h4>
                        <div class="markdown-content text-sm">${this.formatMarkdown(this.techSelectionData.industryGeneric)}</div>
                    </div>
                `;
            }

            // 软硬件配套建议
            if (this.techSelectionData.hardwareSoftware) {
                content += `
                    <div class="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded">
                        <h4 class="font-semibold text-emerald-900 mb-3 flex items-center">
                            <i class="fas fa-tools mr-2"></i>软硬件配套建议
                        </h4>
                        <div class="markdown-content text-sm">${this.formatMarkdown(this.techSelectionData.hardwareSoftware)}</div>
                    </div>
                `;
            }

            content += '</div>';
            return content;
        },


        cancelEditingTechSelection() {
            console.log('❌ 取消编辑技术选型');

            // 恢复备份数据
            if (this.techSelectionBackup) {
                this.techSelectionData = JSON.parse(JSON.stringify(this.techSelectionBackup));
            }

            this.editingTechSelection = false;
        },

        saveTechSelection() {
            console.log('💾 保存技术选型修改');

            // 更新result中的技术选型部分
            this.updateTechSelectionInResult();

            // 退出编辑模式
            this.editingTechSelection = false;

            alert('✅ 技术选型已保存！');
        },

        startEditingTechSelection() {
            console.log('✏️ 开始编辑技术选型');

            // 备份当前数据
            this.techSelectionBackup = JSON.parse(JSON.stringify(this.techSelectionData));

            // 进入编辑模式
            this.editingTechSelection = true;
        },

        updateTechSelectionInResult() {
            if (!this.result) return;

            console.log('🔄 更新result中的技术选型内容');

            // 构建新的技术选型内容
            const newTechSection = this.buildTechSelectionSection();

            // 查找并替换技术选型章节
            const techSectionPattern = /===\s*技术选型[^=]*===[\s\S]*?(?=====|===|$)/i;

            if (this.result.match(techSectionPattern)) {
                // 替换现有章节
                this.result = this.result.replace(techSectionPattern, newTechSection);
                console.log('✅ 已替换技术选型章节');
            } else {
                // 如果没有找到现有章节，追加到result末尾
                this.result += '\n\n' + newTechSection;
                console.log('✅ 已追加技术选型章节');
            }
        },

        buildTechSelectionSection() {
            const sections = [];

            // 核心技术落地适配
            if (this.techSelectionData.scenarioSpecific) {
                sections.push(`=== 核心技术落地适配 ===\n\n${this.techSelectionData.scenarioSpecific}\n\n=== 章节结束 ===`);
            }

            // 行业通用技术选型
            if (this.techSelectionData.industryGeneric) {
                sections.push(`=== 行业通用技术选型 ===\n\n${this.techSelectionData.industryGeneric}\n\n=== 章节结束 ===`);
            }

            // 软硬件配套建议
            if (this.techSelectionData.hardwareSoftware) {
                sections.push(`=== 软硬件配套建议 ===\n\n${this.techSelectionData.hardwareSoftware}\n\n=== 章节结束 ===`);
            }

            return sections.join('\n\n');
        },

        formatMarkdown(text) {
            if (!text) return '';
            // 确保文本是字符串类型
            const textStr = String(text);

            if (typeof marked !== 'undefined') {
                try {
                    const parsed = marked.parse(textStr);
                    // 检查解析结果是否为空
                    if (!parsed || parsed.trim() === '') {
                        console.warn('[formatMarkdown] marked.parse 返回空结果，使用简单格式');
                        return this.simpleFormatMarkdown(textStr);
                    }
                    return parsed;
                } catch (e) {
                    console.warn('[formatMarkdown] Markdown解析失败:', e);
                    return this.simpleFormatMarkdown(textStr);
                }
            }
            return this.simpleFormatMarkdown(textStr);
        },

        simpleFormatMarkdown(text) {
            if (!text) return '';
            const textStr = String(text);
            return textStr
                .replace(/^### (.*$)/gim, '<h3>$1</h3>')
                .replace(/^## (.*$)/gim, '<h2>$1</h2>')
                .replace(/^# (.*$)/gim, '<h1>$1</h1>')
                .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
                .replace(/\*(.*)\*/gim, '<em>$1</em>')
                .replace(/`([^`]+)`/gim, '<code>$1</code>')
                .replace(/\n\n/gim, '</p><p>')
                .replace(/\n/gim, '<br>');
        },

        // ==================== 应用系统 CRUD 方法 ====================

        /**
         * 开始编辑应用系统
         */
        startEditingApplicationSystems() {
            console.log('🔧 [startEditingApplicationSystems] 开始编辑应用系统');

            // 尝试从结果中解析现有系统
            const existingSystems = this.parseApplicationSystemsFromResult();

            if (existingSystems.length > 0) {
                console.log(`✅ 解析到 ${existingSystems.length} 个现有系统`);
                this.applicationSystems = existingSystems;
            } else if (this.applicationSystems.length === 0) {
                // 如果没有现有系统，初始化一个空模板
                console.log('📝 初始化新的应用系统列表');
                this.applicationSystems = [
                    {
                        name: '核心应用系统1',
                        description: '请输入系统描述',
                        modulesText: '功能模块1\n功能模块2\n功能模块3',
                        tagsText: '技术栈, 数据库, API'
                    }
                ];
            }

            // 备份当前数据以便取消时恢复
            this.applicationSystemsBackup = JSON.parse(JSON.stringify(this.applicationSystems));

            this.editingApplicationSystems = true;
            console.log('✅ 进入编辑模式');
        },

        /**
         * 从结果中解析应用系统
         */
        parseApplicationSystemsFromResult() {
            console.log('🔍 [parseApplicationSystemsFromResult] 开始解析');

            const systems = [];
            const content = this.getSectionContent('核心应用系统设计');

            if (!content) {
                console.log('⚠️ 未找到核心应用系统设计内容');
                return systems;
            }

            // 模式1: 查找表格或列表形式的应用系统
            const systemPattern = /(?:###?\s*)?(?:\d+[、.．:：])?\s*([^#【\n]{3,30}?系统)[\s\S]*?核心功能模块[：:]\s*([\s\S]*?)(?=(?:###?\s*)?(?:\d+[、.．:：])?\s*[^#【\n]{3,30}?系统|###\s*[三四五六]|===|$)/gi;
            let match;
            let index = 0;

            while ((match = systemPattern.exec(content)) !== null && index < 20) {
                const systemName = match[1].trim();
                const modulesText = match[2].trim();

                // 提取系统描述
                let description = '';
                const descMatch = content.substring(Math.max(0, match.index - 200), match.index)
                    .match(/(?:系统简介|功能概述|描述)[：:]\s*([\s\S]*?)(?=\n|核心功能)/i);

                if (descMatch) {
                    description = descMatch[1].trim().substring(0, 200);
                }

                // 提取技术标签
                let tagsText = '';
                const techMatch = content.substring(match.index, match.index + 500)
                    .match(/(?:技术栈|技术实现)[：:]\s*([\s\S]*?)(?=\n|$)/i);

                if (techMatch) {
                    tagsText = techMatch[1].trim().substring(0, 150);
                }

                systems.push({
                    name: systemName,
                    description: description || `这是${systemName}的核心功能系统`,
                    modulesText: modulesText.substring(0, 500),
                    tagsText: tagsText || '微服务, RESTful API, 数据库'
                });

                console.log(`  ✅ 解析系统 ${index + 1}: ${systemName}`);
                index++;
            }

            // 模式2: 如果没找到，尝试查找带序号的系统列表
            if (systems.length === 0) {
                const listPattern = /(?:^|\n)[\s]*(?:###?\s*)?\d+[、.．:：]\s*([^#\n]+?系统)[\s\S]*?(?=(?:###?\s*)?\d+[、.．:：]\s*[^#\n]+?系统|$)/gi;
                let listIndex = 0;

                while ((match = listPattern.exec(content)) !== null && listIndex < 10) {
                    const systemText = match[0];
                    const systemName = match[1].trim();

                    // 提取功能模块
                    const modulesMatch = systemText.match(/(?:功能|模块)[：:]\s*([\s\S]*?)(?=(?:###?\s*)?\d+|$)/i);
                    const modulesText = modulesMatch ? modulesMatch[1].trim() : '核心功能模块\n业务支撑模块\n数据管理模块';

                    systems.push({
                        name: systemName,
                        description: `${systemName}提供全面的业务功能支撑`,
                        modulesText: modulesText.substring(0, 300),
                        tagsText: '云原生, 微服务架构, 数据驱动'
                    });

                    console.log(`  ✅ 解析系统 (模式2) ${listIndex + 1}: ${systemName}`);
                    listIndex++;
                }
            }

            console.log(`🎯 总共解析到 ${systems.length} 个应用系统`);
            return systems;
        },

        /**
         * 添加新应用系统
         */
        addApplicationSystem() {
            console.log('➕ [addApplicationSystem] 添加新系统');

            const newSystem = {
                name: `新应用系统${this.applicationSystems.length + 1}`,
                description: '请输入系统描述',
                modulesText: '功能模块1\n功能模块2\n功能模块3',
                tagsText: '技术栈, 数据库, 框架'
            };

            this.applicationSystems.push(newSystem);
            console.log(`✅ 已添加，当前共有 ${this.applicationSystems.length} 个系统`);
        },

        /**
         * 删除应用系统
         */
        deleteApplicationSystem(index) {
            console.log(`🗑️ [deleteApplicationSystem] 删除系统 ${index + 1}`);

            if (this.applicationSystems.length <= 1) {
                alert('⚠️ 至少需要保留一个应用系统！');
                return;
            }

            if (confirm(`确定要删除「${this.applicationSystems[index].name}」吗？`)) {
                const deletedName = this.applicationSystems[index].name;
                this.applicationSystems.splice(index, 1);
                console.log(`✅ 已删除: ${deletedName}`);
            }
        },

        /**
         * 取消编辑应用系统
         */
        cancelEditingApplicationSystems() {
            console.log('❌ [cancelEditingApplicationSystems] 取消编辑');

            if (this.applicationSystemsBackup) {
                this.applicationSystems = JSON.parse(JSON.stringify(this.applicationSystemsBackup));
                console.log('✅ 已恢复到编辑前的状态');
            }

            this.editingApplicationSystems = false;
        },

        /**
         * 保存应用系统
         */
        saveApplicationSystems() {
            console.log('💾 [saveApplicationSystems] 保存应用系统');

            // 验证每个系统
            for (let i = 0; i < this.applicationSystems.length; i++) {
                const system = this.applicationSystems[i];

                if (!system.name || system.name.trim() === '') {
                    alert(`⚠️ 第 ${i + 1} 个系统：系统名称不能为空！`);
                    return;
                }

                if (system.name.length > 50) {
                    alert(`⚠️ 第 ${i + 1} 个系统：系统名称过长（不超过50字）！`);
                    return;
                }

                if (!system.description || system.description.trim() === '') {
                    alert(`⚠️ 第 ${i + 1} 个系统：系统描述不能为空！`);
                    return;
                }
            }

            // 解析模块文本和标签文本为数组
            this.applicationSystems.forEach(system => {
                system.modules = system.modulesText
                    .split('\n')
                    .map(line => line.trim())
                    .filter(line => line.length > 0);

                system.tags = system.tagsText
                    .split(/[,，、\n]/)
                    .map(tag => tag.trim())
                    .filter(tag => tag.length > 0);
            });

            // 更新到result中
            this.updateApplicationSystemsInResult();

            this.editingApplicationSystems = false;
            console.log('✅ 应用系统保存成功');
        },

        /**
         * 更新结果中的应用系统部分
         */
        updateApplicationSystemsInResult() {
            console.log('🔄 [updateApplicationSystemsInResult] 更新结果内容');

            const newContent = this.buildApplicationSystemsContent();

            // 尝试替换现有的核心应用系统设计部分
            const patterns = [
                /===\s*四、核心应用系统设计[\s\S]*?(?=====|$)/i,
                /##\s*四、核心应用系统设计[\s\S]*?(?=##\s*[五五六七八九十]|$)/i,
                /###\s*核心应用系统设计[\s\S]*?(?=###\s*[五五六七八九十]|===|$)/i
            ];

            let replaced = false;
            for (let pattern of patterns) {
                if (pattern.test(this.result)) {
                    this.result = this.result.replace(pattern, newContent);
                    replaced = true;
                    console.log('✅ 成功替换现有的应用系统部分');
                    break;
                }
            }

            // 如果没找到现有部分，追加到结果末尾
            if (!replaced) {
                this.result += '\n\n' + newContent;
                console.log('✅ 追加新的应用系统部分到结果末尾');
            }
        },

        /**
         * 构建应用系统的Markdown内容
         */
        buildApplicationSystemsContent() {
            console.log('📝 [buildApplicationSystemsContent] 构建Markdown内容');

            let content = `=== 四、核心应用系统设计 ===

### 4.1 应用系统清单

基于【${this.projectData.scenarioType || '智慧城市'}】场景，设计以下${this.applicationSystems.length}个核心应用系统：

`;

            this.applicationSystems.forEach((system, index) => {
                content += `#### ${index + 1}. ${system.name}

**系统描述**
${system.description}

**核心功能模块**
`;
                const modules = system.modulesText
                    .split('\n')
                    .map(line => line.trim())
                    .filter(line => line.length > 0);

                modules.forEach(module => {
                    content += `- ${module}\n`;
                });

                if (system.tagsText) {
                    content += `
**技术实现**
- 技术栈：${system.tagsText}
- 部署方式：微服务架构
- 接口规范：RESTful API

`;
                } else {
                    content += '\n';
                }
            });

            content += `### 4.2 典型业务流程

以上应用系统通过统一的API网关进行交互，实现数据共享和业务协同，为${this.projectData.scenarioType || '智慧城市'}场景提供全面的智能化支撑。`;

            console.log(`✅ 内容构建完成，共 ${this.applicationSystems.length} 个系统`);
            return content;
        }
    }
})

.component('stage-outline-generation', StageOutlineGenerationEnhanced)
.component('stage-detail-writing', StageDetailWritingEnhanced)
.component('stage-ppt-generation', {
    ...GenericStage,
    props: {
        title: { type: String, default: 'PPT生成' },
        description: { type: String, default: '智能体将生成PPT内容' },
        loadingMessage: { type: String, default: '正在生成PPT...' },
        successMessage: { type: String, default: '生成完成' },
        startButtonText: { type: String, default: '开始生成' },
        stageName: { type: String, default: 'pptGeneration' },
        tasks: { type: Array, default: () => [
            '生成10-15页PPT结构',
            '每页包含标题和要点',
            '提供图表建议'
        ]},
        projectData: { type: Object, required: true }
    },
    inject: ['executeStage'],
    data() {
        return {
            ...GenericStage.data?.(),
            // PPT生成相关状态
            slides: [],
            parsedSlides: [],
            // MCP模板相关
            mcpTemplates: [],
            loadingTemplates: false,
            selectedTemplateId: 'basic',
            // PPT尺寸选项
            pptSizes: [
                { id: '16:9', name: '16:9 标准宽屏', width: 13.333, height: 7.5, description: '33.87×19.05cm' },
                { id: '4:3', name: '4:3 传统标准', width: 10, height: 7.5, description: '25.4×19.05cm' },
                { id: '16:10', name: '16:10 笔记本', width: 10, height: 6.25, description: '25.4×15.88cm' },
                { id: 'A4', name: 'A4 纸张', width: 11.69, height: 8.27, description: '29.7×21cm' },
                { id: '35mm', name: '35mm 胶片', width: 11.14, height: 7.5, description: '28.58×19.05cm' }
            ],
            selectedPptSize: '16:9',
            // 布局配置
            slideLayouts: {},
            currentSlideIndex: 0,
            // 配图
            slideImages: {},
            uploadedImages: [],
            // 图片库
            imageLibraryOpen: false,
            imageCategories: ['all', 'city', 'tech', 'business', 'education', 'nature', 'abstract'],
            selectedImageCategory: 'all',
            // 输出格式
            outputFormats: {
                ppt: true,
                html: false
            },
            // 生成状态
            generating: false,
            generated: false,
            generateProgress: 0,
            currentStepName: '',
            generateSteps: [
                { key: 'prepare', label: '准备PPT数据结构' },
                { key: 'create', label: '创建PPT文档' },
                { key: 'content', label: '添加幻灯片内容' },
                { key: 'format', label: '应用样式和格式' },
                { key: 'save', label: '保存PPT文件' }
            ],
            currentStepIndex: 0,
            // 下载链接
            downloadUrls: {
                ppt: null,
                html: null
            },
            fileName: '',
            downloadUrl: '',  // 下载URL（从后端返回）
            // 下载状态
            downloaded: false,
            downloadFileName: '',
            // 预览
            showContentPreview: false,
            backendBaseUrl: 'http://localhost:4000'
        };
    },
    async mounted() {
        // 调用父组件的mounted
        if (GenericStage.mounted) {
            GenericStage.mounted.call(this);
        }

        // 加载MCP模板列表
        this.loadMcpTemplates();

        // 设置全局Vue实例引用（用于预览中的点击事件）
        window.vueInstance = this;
    },
    computed: {
        canGeneratePPT() {
            return this.result && this.result.length > 0;
        },
        displayResult() {
            return this.result || '';
        }
    },
    watch: {
        result(newVal, oldVal) {
            // 当result更新时，解析幻灯片
            if (newVal && newVal !== oldVal) {
                console.log('[watch] result已更新，调用parseSlides()');
                this.parseSlides();
            }
        },
        selectedTemplateId(newVal, oldVal) {
            // 当模板改变时，更新预览（如果已有预览）
            if (newVal !== oldVal && this.parsedSlides.length > 0) {
                console.log(`[watch] 模板从 ${oldVal} 切换到 ${newVal}，更新预览配色`);
                this.$nextTick(() => {
                    this.showPreview(this.parsedSlides);
                });
            }
        }
    },
    methods: {
        ...GenericStage.methods,

        // 加载MCP模板列表
        async loadMcpTemplates() {
            this.loadingTemplates = true;
            try {
                const response = await fetch(`${this.backendBaseUrl}/api/ppt-mcp/templates`);
                const data = await response.json();

                if (data.success && data.templates) {
                    this.mcpTemplates = data.templates;
                    console.log('已加载MCP模板:', this.mcpTemplates.length);
                }
            } catch (error) {
                console.error('加载模板失败:', error);
            } finally {
                this.loadingTemplates = false;
            }
        },

        // 解析PPT内容为幻灯片
        parseSlides() {
            if (!this.result) {
                console.log('[parseSlides] 没有内容，跳过解析');
                return;
            }

            console.log('[parseSlides] 开始解析PPT内容，长度:', this.result.length);
            console.log('[parseSlides] 内容前500字符:', this.result.substring(0, 500));

            // 过滤掉PPT制作相关的元信息章节（注意：只过滤制作建议，不过滤实际内容）
            const metaKeywords = [
                'PPT制作思路', '核心技术融合点', '技术融合方案',
                '实施方案总结', '注意事项', '制作说明', '设计说明',
                '版权声明', '免责声明', '附录', '附件',
                '章节的PPT制作建议', 'PPT制作建议', '制作建议',
                '页面布局建议', '内容组织建议', '视觉设计建议',
                '设计理念', '设计风格', '色彩方案'
            ];

            // 检测是否找到"详细页面内容"章节，只保留该章节之后的内容
            let inContentSection = false;
            let filteredLines = [];
            const lines = this.result.split('\n');

            console.log('[parseSlides] 开始逐行分析内容...');
            console.log('[parseSlides] 原始内容行数:', lines.length);

            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                const trimmedLine = line.trim();
                const isHeader = trimmedLine.match(/^#+\s+(.+)/);
                const headerText = isHeader ? isHeader[1].trim() : '';

                // 检测是否进入"详细页面内容"章节
                if (headerText.includes('详细页面内容规划') || headerText.includes('详细页面内容设计') ||
                    headerText.includes('详细内容设计') || headerText.includes('PPT页面内容') ||
                    headerText.includes('详细页面内容') || headerText.includes('PPT内容') ||
                    headerText.includes('页面内容规划') || headerText.includes('页面内容设计')) {
                    inContentSection = true;
                    console.log('[parseSlides] ✅ 找到详细页面内容章节:', headerText);
                    continue;  // 跳过章节标题本身
                }

                // 如果还没进入内容章节，跳过元信息章节
                if (!inContentSection) {
                    const shouldSkip = metaKeywords.some(keyword => headerText.includes(keyword));
                    if (shouldSkip && isHeader) {
                        console.log('[parseSlides] ⏭️  跳过元信息章节:', headerText);
                        continue;
                    }
                    // 没进入内容章节前，只保留"第X页："格式的行（向后兼容）
                    const pageMatch = trimmedLine.match(/^(###\s*)?第\d+页[：:]/);
                    if (pageMatch || trimmedLine.startsWith('-') || trimmedLine.startsWith('*') ||
                        !trimmedLine || trimmedLine.match(/^#+\s+/)) {
                        filteredLines.push(line);
                    }
                } else {
                    // 已进入内容章节，保留所有内容（包括空行，保持原有排版）
                    filteredLines.push(line);
                }
            }

            console.log('[parseSlides] 过滤后行数:', filteredLines.length);
            const filteredContent = filteredLines.join('\n');
            console.log('[parseSlides] 过滤后内容长度:', filteredContent.length);
            console.log('[parseSlides] 过滤后前300字符:', filteredContent.substring(0, 300));

            // 自定义解析逻辑：识别"第X页：标题"格式
            // 标题行可能格式：### 第1页：现状诊断 或 第1页：现状诊断
            const pageHeaderRegex = /^(###\s*)?第?\d+页[：:]\s*(.+)/;

            const rawSlides = [];
            let currentSlide = null;
            let currentPageNum = 1;

            // 逐行解析
            for (let i = 0; i < filteredLines.length; i++) {
                const line = filteredLines[i];
                const trimmedLine = line.trim();

                if (!trimmedLine) continue;

                // 检测是否是页面标题行（第X页：标题）
                const pageTitleMatch = trimmedLine.match(pageHeaderRegex);

                if (pageTitleMatch) {
                    // 这是一个新页面的标题
                    // 保存上一页
                    if (currentSlide) {
                        rawSlides.push(currentSlide);
                    }

                    // 创建新页面（标题是"第X页："后面的内容）
                    const pageTitle = pageTitleMatch[2].trim();
                    currentSlide = {
                        title: pageTitle,
                        content: [],
                        isTitle: false
                    };

                    console.log(`[parseSlides] 检测到第${currentPageNum}页标题: ${pageTitle}`);
                    currentPageNum++;
                } else if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
                    // 这是一个列表项，作为当前页面的内容
                    const bulletPoint = trimmedLine.replace(/^[-*]\s*/, '').trim();
                    if (currentSlide) {
                        currentSlide.content.push(bulletPoint);
                        console.log(`[parseSlides] 添加内容点: ${bulletPoint.substring(0, 30)}...`);
                    } else {
                        // 如果还没有页面标题，创建一个默认页面
                        currentSlide = {
                            title: '内容',
                            content: [bulletPoint],
                            isTitle: false
                        };
                        console.log('[parseSlides] 创建默认页面并添加内容');
                    }
                } else if (trimmedLine.startsWith('#')) {
                    // 这是一个markdown标题（可能是章节标题）
                    // 可能是封面、目录等特殊页面
                    const headerText = trimmedLine.replace(/^#+\s*/, '').trim();

                    // 保存上一页
                    if (currentSlide && currentSlide.content.length > 0) {
                        rawSlides.push(currentSlide);
                        currentSlide = null;
                    }

                    // 特殊页面检测
                    const lowerTitle = headerText.toLowerCase();
                    if (['封面', '标题', '标题页'].some(kw => lowerTitle.includes(kw))) {
                        currentSlide = {
                            title: headerText,
                            content: [],
                            isTitle: true
                        };
                        console.log('[parseSlides] 检测到封面页');
                    } else if (['目录', 'catalog', 'contents', '大纲', 'outline', '议程', 'agenda'].some(kw => lowerTitle.includes(kw))) {
                        currentSlide = {
                            title: headerText,
                            content: [],
                            isTitle: true
                        };
                        console.log('[parseSlides] 检测到目录页');
                    } else {
                        // 其他章节标题，可能需要创建新页面
                        // 先保存当前页面
                        if (currentSlide) {
                            rawSlides.push(currentSlide);
                        }
                        // 创建新页面
                        currentSlide = {
                            title: headerText,
                            content: [],
                            isTitle: false
                        };
                        console.log(`[parseSlides] 检测到章节标题页面: ${headerText}`);
                    }
                }
            }

            // 保存最后一页
            if (currentSlide) {
                rawSlides.push(currentSlide);
            }

            console.log(`[parseSlides] 解析完成，共${rawSlides.length}页`);
            rawSlides.forEach((slide, idx) => {
                console.log(`[parseSlides] 第${idx + 1}页: 标题="${slide.title}", 内容点数=${slide.content.length}`);
            });

            // 转换为统一格式并清理markdown符号
            this.parsedSlides = rawSlides.map((slide, index) => {
                // 清理标题：移除markdown符号
                let title = this.cleanMarkdownText(slide.title);

                // 清理内容：移除markdown符号
                let content = slide.content.map(item => this.cleanMarkdownText(item));

                // 过滤空内容
                content = content.filter(item => item && item.trim());

                // 判断是否是标题页（没有内容或包含特殊关键词）
                const isTitle = slide.isTitle || content.length === 0 ||
                    ['目录', 'catalog', 'contents', '大纲', 'outline', '议程', 'agenda',
                     '封面', '标题', '标题页'].some(kw =>
                        (title || '').toLowerCase().includes(kw));

                console.log(`[parseSlides] 幻灯片 ${index + 1}:`, {
                    title: title,
                    isTitle: isTitle,
                    contentCount: content.length,
                    contentPreview: content.slice(0, 2)
                });

                return {
                    title: title,
                    content: content,
                    isTitle: isTitle
                };
            });

            this.slides = rawSlides; // 保存原始数据
            console.log('[parseSlides] 解析完成，共', this.parsedSlides.length, '页幻灯片');
        },

        // 生成预览
        generatePreview() {
            console.log('[generatePreview] 开始生成预览');
            console.log('[generatePreview] result存在?', !!this.result, '长度:', this.result?.length);
            console.log('[generatePreview] parsedSlides长度:', this.parsedSlides.length);

            // 如果parsedSlides为空，尝试重新解析
            if (this.parsedSlides.length === 0 && this.result) {
                console.log('[generatePreview] parsedSlides为空，尝试重新解析...');
                this.parseSlides();
            }

            if (!this.result || this.parsedSlides.length === 0) {
                console.error('[generatePreview] 没有内容或解析失败');
                alert('请先完成内容生成！\n\n如果已完成生成，请刷新页面重试。');
                return;
            }

            // 显示预览
            console.log('[generatePreview] 调用showPreview，幻灯片数量:', this.parsedSlides.length);
            this.showPreview(this.parsedSlides);
            console.log('[generatePreview] 预览已生成');
        },

        // 显示预览（从ppt-test-tool.html移植）
        showPreview(slides) {
            console.log('[showPreview] 开始显示预览，幻灯片数量:', slides.length);

            const previewArea = document.getElementById('slidePreviewArea');
            if (!previewArea) {
                console.error('[showPreview] 找不到slidePreviewArea元素！');
                alert('预览区域未找到，请刷新页面重试！');
                return;
            }

            console.log('[showPreview] previewArea元素已找到');

            // 获取当前选择的模板
            const selectedTemplateData = this.mcpTemplates.find(t => t.id === this.selectedTemplateId);

            // 根据模板获取配色
            let primaryColor = '#0078D4';
            let accentColor = '#00BCF2';
            let bgColor = '#FFFFFF';
            let templateNotice = '';

            if (selectedTemplateData && selectedTemplateData.colors) {
                primaryColor = selectedTemplateData.colors.primary || '#0078D4';
                accentColor = selectedTemplateData.colors.accent || primaryColor;
                bgColor = selectedTemplateData.colors.secondary || '#FFFFFF';

                templateNotice = `
                    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 text-sm">
                        <div class="flex items-center">
                            <i class="fas fa-palette text-yellow-600 mr-2"></i>
                            <span class="text-yellow-800">
                                <strong>MCP Server 模板：${selectedTemplateData.name}</strong>
                                ${selectedTemplateData.preview ? ` - ${selectedTemplateData.preview}` : ''}
                            </span>
                        </div>
                    </div>
                `;
            }

            // 将生成的HTML设置到预览区域
            const slidesHTML = slides.map((slide, index) => {
                // 获取用户选择的布局
                const userLayout = this.slideLayouts[index];

                // 自动检测逻辑
                const autoIsTitle = slide.isTitle || index === 0;
                const autoHasImagePlaceholder = !autoIsTitle && slide.content.length <= 3 && (index % 3 === 2);
                const autoHasChartPlaceholder = !autoIsTitle && ['图表', '数据', '对比', '分析', '增长'].some(kw => slide.title.includes(kw));
                const autoIsTwoColumn = !autoIsTitle && slide.content.length >= 5;

                // 使用用户选择的布局或自动检测结果
                let layoutType = userLayout || 'auto';
                let isTitle, hasImagePlaceholder, hasChartPlaceholder, isTwoColumn;

                if (layoutType === 'auto') {
                    isTitle = autoIsTitle;
                    hasImagePlaceholder = autoHasImagePlaceholder;
                    hasChartPlaceholder = autoHasChartPlaceholder;
                    isTwoColumn = autoIsTwoColumn;
                } else {
                    isTitle = layoutType === 'title';
                    hasImagePlaceholder = layoutType === 'image';
                    hasChartPlaceholder = layoutType === 'chart';
                    isTwoColumn = layoutType === 'twocolumn';
                }

                // 点击事件
                const clickHandler = `onclick="window.vueInstance.selectSlide(${index})"`;
                const cursorStyle = 'cursor: pointer;';

                // 检查是否选中
                const isSelected = this.currentSlideIndex === index;
                const selectedBorder = isSelected ? 'box-shadow: 0 0 0 3px ' + accentColor + ';' : '';

                // 标题页样式
                if (isTitle) {
                    return `
                        <div class="slide-preview mb-4" ${clickHandler} style="${cursorStyle}${selectedBorder} aspect-ratio: 16/9; max-width: 100%; background: linear-gradient(135deg, ${primaryColor} 0%, ${this.adjustColor(primaryColor, -30)} 100%); border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                            <div class="h-full flex flex-col justify-center items-center text-white p-8">
                                <h1 class="text-3xl font-bold text-center leading-tight">${slide.title}</h1>
                                ${slide.content.length > 0 ? `
                                    <p class="text-lg mt-4 text-center opacity-90">${slide.content[0]}</p>
                                ` : ''}
                            </div>
                        </div>
                    `;
                }

                // 图片占位符布局
                if (hasImagePlaceholder) {
                    const slideImage = this.slideImages[index];
                    const hasRealImage = slideImage && slideImage.url;

                    return `
                        <div class="slide-preview mb-4" ${clickHandler} style="${cursorStyle}${selectedBorder} aspect-ratio: 16/9; max-width: 100%; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                            <div style="background: ${primaryColor}; padding: 12px 24px;">
                                <h2 class="text-xl font-bold text-white">${slide.title}</h2>
                            </div>
                            <div class="flex h-full" style="height: calc(100% - 56px);">
                                ${hasRealImage ? `
                                    <div style="width: 45%; margin: 12px; border-radius: 8px; overflow: hidden; border: 3px solid ${accentColor};">
                                        <img src="${slideImage.url}" alt="${slideImage.name}" style="width: 100%; height: 100%; object-fit: cover;">
                                    </div>
                                ` : `
                                    <div style="width: 45%; background: #f0f0f0; border: 3px solid ${accentColor}; display: flex; align-items: center; justify-content: center; margin: 12px; border-radius: 8px;">
                                        <div class="text-center">
                                            <div style="font-size: 48px;">📷</div>
                                            <p style="color: #888; font-size: 14px; margin-top: 8px;">图片占位符</p>
                                        </div>
                                    </div>
                                `}
                                <div style="width: 50%; padding: 12px;">
                                    <ul class="space-y-2 text-gray-700 text-sm">
                                        ${slide.content.map(line => `
                                            <li class="flex items-start">
                                                <span class="inline-block w-2 h-2 rounded-full mt-1.5 mr-2 flex-shrink-0" style="background-color: ${accentColor};"></span>
                                                <span>${line}</span>
                                            </li>
                                        `).join('')}
                                    </ul>
                                </div>
                            </div>
                            <div class="text-right text-xs text-gray-400 pr-2">${index + 1} / ${slides.length}</div>
                        </div>
                    `;
                }

                // 图表占位符布局
                if (hasChartPlaceholder) {
                    return `
                        <div class="slide-preview mb-4" ${clickHandler} style="${cursorStyle}${selectedBorder} aspect-ratio: 16/9; max-width: 100%; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                            <div style="background: ${primaryColor}; padding: 12px 24px;">
                                <h2 class="text-xl font-bold text-white">${slide.title}</h2>
                            </div>
                            <div class="flex h-full" style="height: calc(100% - 56px);">
                                <div style="width: 55%; background: linear-gradient(135deg, #f5faff 0%, #e8f4ff 100%); border: 3px solid ${accentColor}; display: flex; align-items: center; justify-content: center; margin: 12px; border-radius: 8px;">
                                    <div class="text-center">
                                        <div style="font-size: 48px;">📊</div>
                                        <p style="color: ${accentColor}; font-size: 16px; font-weight: bold; margin-top: 8px;">图表占位符</p>
                                        <p style="color: #888; font-size: 12px;">（双击插入图表）</p>
                                    </div>
                                </div>
                                <div style="width: 40%; padding: 12px;">
                                    <ul class="space-y-2 text-gray-700 text-xs">
                                        ${slide.content.map(line => `
                                            <li class="flex items-start">
                                                <span class="inline-block w-1.5 h-1.5 rounded-full mt-1 mr-2 flex-shrink-0" style="background-color: ${accentColor};"></span>
                                                <span>${line}</span>
                                            </li>
                                        `).join('')}
                                    </ul>
                                </div>
                            </div>
                            <div class="text-right text-xs text-gray-400 pr-2">${index + 1} / ${slides.length}</div>
                        </div>
                    `;
                }

                // 双栏布局
                if (isTwoColumn) {
                    return `
                        <div class="slide-preview mb-4" ${clickHandler} style="${cursorStyle}${selectedBorder} aspect-ratio: 16/9; max-width: 100%; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                            <div style="background: ${primaryColor}; padding: 12px 24px;">
                                <h2 class="text-xl font-bold text-white">${slide.title}</h2>
                            </div>
                            <div style="padding: 12px;" class="h-full" style="height: calc(100% - 56px);">
                                <div class="grid grid-cols-2 gap-4">
                                    <div>
                                        <ul class="space-y-2 text-gray-700 text-xs">
                                            ${slide.content.slice(0, Math.ceil(slide.content.length / 2)).map(line => `
                                                <li class="flex items-start">
                                                    <span class="inline-block w-1.5 h-1.5 rounded-full mt-1 mr-2 flex-shrink-0" style="background-color: ${accentColor};"></span>
                                                    <span>${line}</span>
                                                </li>
                                            `).join('')}
                                        </ul>
                                    </div>
                                    <div>
                                        <ul class="space-y-2 text-gray-700 text-xs">
                                            ${slide.content.slice(Math.ceil(slide.content.length / 2)).map(line => `
                                                <li class="flex items-start">
                                                    <span class="inline-block w-1.5 h-1.5 rounded-full mt-1 mr-2 flex-shrink-0" style="background-color: ${accentColor};"></span>
                                                    <span>${line}</span>
                                                </li>
                                            `).join('')}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <div class="text-right text-xs text-gray-400 pr-2">${index + 1} / ${slides.length}</div>
                        </div>
                    `;
                }

                // 标准内容布局
                return `
                    <div class="slide-preview mb-4" ${clickHandler} style="${cursorStyle}${selectedBorder} aspect-ratio: 16/9; max-width: 100%; background: ${bgColor}; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                        <div style="background: ${primaryColor}; padding: 12px 24px;">
                            <h2 class="text-xl font-bold text-white">${slide.title}</h2>
                        </div>
                        <div style="padding: 12px;">
                            <ul class="space-y-2 text-gray-700 text-sm">
                                ${slide.content.map(line => `
                                    <li class="flex items-start">
                                        <span class="inline-block w-2 h-2 rounded-full mt-1.5 mr-2 flex-shrink-0" style="background-color: ${accentColor};"></span>
                                        <span>${line}</span>
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                        <div class="text-right text-xs text-gray-400 pr-2">${index + 1} / ${slides.length}</div>
                    </div>
                `;
            }).join('');

            previewArea.innerHTML = templateNotice + slidesHTML;
            console.log('[showPreview] 预览HTML已插入到DOM，总长度:', (templateNotice + slidesHTML).length);
        },

        // 调整颜色亮度（用于渐变）
        adjustColor(color, amount) {
            const hex = color.replace('#', '');
            const num = parseInt(hex, 16);
            const r = Math.max(0, Math.min(255, (num >> 16) + amount));
            const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
            const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
            return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
        },

        // 清理Markdown格式符号
        cleanMarkdownText(text) {
            if (!text || typeof text !== 'string') return '';

            let cleaned = text;

            // 移除页数标记（如 "P13：" 或 "P13："）
            cleaned = cleaned.replace(/^P?\d+[:：]\s*/g, '');
            cleaned = cleaned.replace(/^第\d+页[:：]\s*/g, '');

            // 移除markdown标题符号（# ## ###等）
            cleaned = cleaned.replace(/^#+\s+/g, '');

            // 移除markdown粗体符号（**text**）
            cleaned = cleaned.replace(/\*\*([^*]+)\*\*/g, '$1');

            // 移除markdown斜体符号（*text*）
            cleaned = cleaned.replace(/\*([^*]+)\*/g, '$1');

            // 移除markdown代码符号（`code`）
            cleaned = cleaned.replace(/`([^`]+)`/g, '$1');

            // 移除markdown链接符号
            cleaned = cleaned.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1');

            // 移除多余的空格
            cleaned = cleaned.trim();

            return cleaned;
        },

        // 选择幻灯片
        selectSlide(index) {
            const previousIndex = this.currentSlideIndex;
            this.currentSlideIndex = index;

            // 切换幻灯片时，如果预览已存在，重新生成以更新选中状态
            if (previousIndex !== index && this.parsedSlides.length > 0) {
                const previewArea = document.getElementById('slidePreviewArea');
                // 检查是否已经有预览内容（不是初始提示）
                if (previewArea && !previewArea.textContent.includes('点击"生成预览"查看幻灯片效果')) {
                    console.log(`[selectSlide] 从${previousIndex + 1}页切换到${index + 1}页，更新选中状态`);
                    this.showPreview(this.parsedSlides);
                }
            }
        },

        // 修改幻灯片布局
        changeSlideLayout(layout) {
            // Vue 3 使用直接赋值（参考 ppt-test-tool.html）
            this.slideLayouts[this.currentSlideIndex] = layout;

            // 立即更新预览显示
            if (this.parsedSlides.length > 0) {
                console.log(`[changeSlideLayout] 第${this.currentSlideIndex + 1}页布局已改为: ${layout}，正在更新预览...`);
                this.showPreview(this.parsedSlides);
            }
        },

        // 获取当前选中模板的颜色
        getTemplateColors() {
            const template = this.mcpTemplates.find(t => t.id === this.selectedTemplateId);
            return template ? template.colors : { primary: '#4472C4', secondary: '#FFFFFF', accent: '#5B9BD5' };
        },

        // 使用MCP方式生成PPT
        async generatePPT() {
            // 确保有幻灯片数据
            if (this.parsedSlides.length === 0) {
                this.parseSlides();
            }

            if (this.parsedSlides.length === 0) {
                alert('没有可生成的内容');
                return;
            }

            // 重置状态
            this.generating = true;
            this.generated = false;
            this.generateProgress = 0;
            this.currentStepIndex = 0;
            this.downloadUrls = { ppt: null, html: null };

            try {
                // 模拟进度更新
                const progressInterval = setInterval(() => {
                    if (this.generateProgress < 90) {
                        this.generateProgress += 10;
                        this.currentStepIndex = Math.floor(this.generateProgress / 20);
                    }
                }, 500);

                // 获取选中的尺寸配置
                const selectedSize = this.pptSizes.find(s => s.id === this.selectedPptSize) || this.pptSizes[0];

                console.log('[generatePPT] 选中的PPT尺寸:', selectedSize);
                console.log('[generatePPT] parsedSlides数量:', this.parsedSlides.length);
                console.log('[generatePPT] parsedSlides内容预览:', this.parsedSlides.slice(0, 3).map(s => ({ title: s.title, contentCount: s.content?.length, contentPreview: s.content?.slice(0, 2) })));
                console.log('[generatePPT] 原始 result 长度:', this.result?.length);
                console.log('[generatePPT] 原始 result 前500字符:', this.result?.substring(0, 500));

                // 将 parsedSlides 转换为标准格式字符串（与预览一致）
                const formattedContent = this.parsedSlides.map((slide, index) => {
                    const lines = [`### 第${index + 1}页：${slide.title}`];
                    if (slide.content && slide.content.length > 0) {
                        slide.content.forEach(item => {
                            lines.push(`- ${item}`);
                        });
                    }
                    return lines.join('\n');
                }).join('\n\n');

                console.log('[generatePPT] 使用格式化内容（与预览一致）:');
                console.log('[generatePPT] 内容长度:', formattedContent.length);
                console.log('[generatePPT] 前500字符:', formattedContent.substring(0, 500));

                // 构建请求体
                const requestData = {
                    ...this.projectData,
                    template_id: this.selectedTemplateId,
                    ppt_width: selectedSize.width,
                    ppt_height: selectedSize.height,
                    pptContent: formattedContent,  // 使用格式化后的内容
                    slideLayouts: this.slideLayouts,
                    slideImages: this.slideImages,
                    outputFormats: this.outputFormats
                };

                console.log('[generatePPT] 发送请求到:', `${this.backendBaseUrl}/api/ppt-mcp/generate-ppt`);
                console.log('[generatePPT] 请求数据:', {
                    template_id: requestData.template_id,
                    ppt_width: requestData.ppt_width,
                    ppt_height: requestData.ppt_height,
                    pptContent_length: requestData.pptContent?.length,
                    slideLayouts: requestData.slideLayouts,
                    slideImages_count: Object.keys(requestData.slideImages || {}).length,
                    outputFormats: requestData.outputFormats
                });

                // 调用MCP生成API（直接返回文件内容，不保存到服务器）
                const response = await fetch(`${this.backendBaseUrl}/api/ppt-mcp/generate-ppt`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestData)
                });

                clearInterval(progressInterval);
                this.generateProgress = 95;
                this.currentStepIndex = 4;

                if (!response.ok) {
                    throw new Error(`生成失败: ${response.status}`);
                }

                const result = await response.json();

                console.log('[generatePPT] 后端返回结果:', result);
                console.log('[generatePPT] result.success:', result.success);
                console.log('[generatePPT] result.fileName:', result.fileName);
                console.log('[generatePPT] result.downloadUrl:', result.downloadUrl);
                console.log('[generatePPT] result.base64Content存在?', !!result.base64Content);

                if (result.success) {
                    this.fileName = result.fileName;
                    this.downloadUrl = result.downloadUrl;  // 保存下载URL
                    this.generateProgress = 100;
                    this.generated = true;
                    console.log('[generatePPT] ✅ 已保存 fileName 和 downloadUrl');
                    console.log('PPT生成成功:', result);

                    // 自动触发下载（使用 downloadUrl）
                    console.log('[generatePPT] 自动下载到浏览器默认位置');
                    await this.downloadPPT('ppt');
                } else {
                    throw new Error(result.error || '生成失败');
                }

            } catch (error) {
                console.error('PPT生成失败:', error);
                alert('PPT生成失败: ' + error.message);
                this.generateProgress = 0;
            } finally {
                this.generating = false;
            }
        },

        // 下载PPT（使用浏览器默认下载位置）- 参考 ppt-test-tool.html
        async downloadPPT(format = 'ppt') {
            console.log('[downloadPPT] 开始下载，format:', format);
            console.log('[downloadPPT] fileName:', this.fileName);
            console.log('[downloadPPT] downloadUrl:', this.downloadUrl);

            const fileName = this.fileName;

            try {
                // 使用 downloadUrl 从服务器下载（与 ppt-test-tool.html 相同的方式）
                if (this.downloadUrl && format === 'ppt') {
                    console.log('[downloadPPT] 使用 downloadUrl 从服务器下载');

                    const downloadUrl = `${this.backendBaseUrl}${this.downloadUrl}`;
                    console.log('[downloadPPT] 完整下载URL:', downloadUrl);

                    const pptResponse = await fetch(downloadUrl);
                    if (!pptResponse.ok) {
                        throw new Error(`下载失败: ${pptResponse.status}`);
                    }

                    const blob = await pptResponse.blob();
                    console.log('[downloadPPT] blob大小:', blob.size, '字节');

                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = fileName || 'presentation.pptx';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);

                    console.log('[downloadPPT] ✅ 已触发浏览器下载，文件将保存到默认下载位置');

                    // 标记为已下载
                    this.downloaded = true;
                    this.downloadFileName = fileName;

                    // 显示成功提示（不使用 alert，避免阻塞）
                    // 文件已自动下载，用户可以在浏览器下载历史中查看

                } else {
                    console.error('[downloadPPT] 没有可下载的内容');
                    alert('没有可下载的内容，请先生成PPT');
                    return;
                }

            } catch (error) {
                console.error('[downloadPPT] 下载失败:', error);
                console.error('[downloadPPT] 错误名称:', error.name);
                console.error('[downloadPPT] 错误消息:', error.message);
                alert('下载失败: ' + error.message);
            }
        },

        // 打开下载文件夹
        openDownloadsFolder() {
            console.log('[openDownloadsFolder] 尝试打开下载文件夹');

            // 打开浏览器下载页面
            const downloadsUrl = 'chrome://downloads/';
            window.open(downloadsUrl, '_blank');

            console.log('[openDownloadsFolder] ✅ 已打开浏览器下载页面');
        },

        // 直接生成 PPT 内容（不使用旧 Agent 系统）
        async generatePPTContentDirectly() {
            console.log('[generatePPTContentDirectly] 开始生成 PPT 内容（直接调用后端）');

            this.loading = true;
            this.loadingMessage = '正在生成 PPT 内容，预计需要 30-60 秒...';

            try {
                // 使用细节撰写的结果作为 PPT 内容
                const contentSource = this.projectData.detailWriting ||
                                    this.projectData.documentContent ||
                                    this.getPreviousStageResult();

                if (!contentSource) {
                    throw new Error('没有找到内容源，请先完成前面的步骤');
                }

                console.log('[generatePPTContentDirectly] 内容来源长度:', contentSource.length);
                console.log('[generatePPTContentDirectly] 内容来源预览:', contentSource.substring(0, 300));

                // 直接设置结果（不调用后端，因为内容已经在 detailWriting 中生成）
                this.result = contentSource;

                // 解析内容到幻灯片
                this.$nextTick(() => {
                    this.parseSlides();
                    this.loading = false;
                    console.log('[generatePPTContentDirectly] ✅ PPT 内容生成完成');
                });

            } catch (error) {
                console.error('[generatePPTContentDirectly] 生成失败:', error);
                alert('生成失败: ' + error.message);
                this.loading = false;
            }
        },

        // 切换内容预览
        toggleContentPreview() {
            this.showContentPreview = !this.showContentPreview;
        },

        // 获取幻灯片布局类型
        getSlideLayoutType(index) {
            const userLayout = this.slideLayouts[index];
            if (userLayout && userLayout !== 'auto') return userLayout;

            const slide = this.parsedSlides[index];
            if (!slide) return 'standard';

            // 自动检测
            if (slide.isTitle || index === 0) return 'title';
            if (['图表', '数据', '对比', '分析', '增长'].some(kw => slide.title.includes(kw))) return 'chart';
            if (slide.content && slide.content.length >= 5) return 'twocolumn';
            return 'standard';
        },

        // 获取幻灯片预览样式
        getSlidePreviewStyle(index) {
            const isSelected = this.currentSlideIndex === index;
            const colors = this.getTemplateColors();
            return {
                borderColor: isSelected ? colors.primary : '#e5e7eb',
                backgroundColor: isSelected ? `${colors.primary}10` : '#ffffff',
                borderWidth: isSelected ? '2px' : '1px'
            };
        },

        // 获取布局类型标签
        getLayoutTypeLabel(type) {
            const labels = {
                'title': '📄 标题页',
                'image': '📷 图片页',
                'chart': '📊 图表页',
                'twocolumn': '📑 双栏页',
                'standard': '📝 内容页',
                'auto': '🤖 自动'
            };
            return labels[type] || labels['standard'];
        },

        // 重置所有布局为自动
        resetAllLayouts() {
            this.slideLayouts = {};
            console.log('[resetAllLayouts] 已重置所有幻灯片布局为自动检测');

            // 立即更新预览显示
            if (this.parsedSlides.length > 0) {
                console.log('[resetAllLayouts] 正在更新预览...');
                this.showPreview(this.parsedSlides);
            }
        },

        // 打开图片库
        openImageLibrary() {
            this.imageLibraryOpen = true;
        },

        // 关闭图片库
        closeImageLibrary() {
            this.imageLibraryOpen = false;
        },

        // 过滤图片分类
        filterImageCategory(category) {
            this.selectedImageCategory = category;
        },

        // 触发图片上传
        triggerImageUpload() {
            const input = document.getElementById('imageUploadInput');
            if (input) {
                input.click();
            }
        },

        // 处理图片上传
        handleImageUpload(event) {
            const file = event.target.files[0];
            if (!file) return;

            if (!file.type.startsWith('image/')) {
                alert('请选择图片文件！');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                alert('图片大小不能超过5MB！');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const imageDataUrl = e.target.result;
                this.uploadedImages.push({
                    url: imageDataUrl,
                    name: file.name,
                    category: 'uploaded',
                    isUploaded: true  // 标记为用户上传的图片
                });

                // Vue 3 使用直接赋值（参考 ppt-test-tool.html）
                this.slideImages[this.currentSlideIndex] = {
                    url: imageDataUrl,
                    name: file.name,
                    category: 'uploaded',
                    isUploaded: true  // 后端需要这个字段来识别上传的图片
                };

                console.log(`[handleImageUpload] 第${this.currentSlideIndex + 1}页图片已上传: ${file.name}`);

                // 立即刷新预览
                if (this.parsedSlides.length > 0) {
                    this.$nextTick(() => {
                        this.showPreview(this.parsedSlides);
                    });
                }
            };
            reader.readAsDataURL(file);
            event.target.value = '';
        },

        // 从图库选择图片
        selectImageFromLibrary(imageUrl, imageName, category) {
            // Vue 3 使用直接赋值（参考 ppt-test-tool.html）
            this.slideImages[this.currentSlideIndex] = {
                url: imageUrl,
                name: imageName,
                category: category,
                isUploaded: false  // 图库图片不是用户上传的
            };

            console.log(`[selectImageFromLibrary] 第${this.currentSlideIndex + 1}页图片已选择: ${imageName}`);

            this.closeImageLibrary();

            // 立即刷新预览
            if (this.parsedSlides.length > 0) {
                this.$nextTick(() => {
                    this.showPreview(this.parsedSlides);
                });
            }
        },

        // 移除选中的图片
        removeSelectedImage() {
            // Vue 3 使用直接赋值（参考 ppt-test-tool.html）
            this.slideImages[this.currentSlideIndex] = null;

            console.log(`[removeSelectedImage] 第${this.currentSlideIndex + 1}页图片已移除`);

            // 立即刷新预览
            if (this.parsedSlides.length > 0) {
                this.$nextTick(() => {
                    this.showPreview(this.parsedSlides);
                });
            }
        },

        // 获取图库图片（模拟数据）
        getImageLibraryImages() {
            // 返回一些示例图片URL
            const sampleImages = [
                { url: 'https://via.placeholder.com/400x300/4A90E2/ffffff?text=City', name: '城市景观', category: 'city' },
                { url: 'https://via.placeholder.com/400x300/50C878/ffffff?text=Tech', name: '科技背景', category: 'tech' },
                { url: 'https://via.placeholder.com/400x300/FF6B6B/ffffff?text=Business', name: '商务会议', category: 'business' },
                { url: 'https://via.placeholder.com/400x300/4ECDC4/ffffff?text=Education', name: '教育培训', category: 'education' },
                { url: 'https://via.placeholder.com/400x300/95E1D3/ffffff?text=Nature', name: '自然风光', category: 'nature' },
                { url: 'https://via.placeholder.com/400x300/FFD93D/ffffff?text=Abstract', name: '抽象图形', category: 'abstract' }
            ];

            if (this.selectedImageCategory === 'all') {
                return sampleImages;
            }
            return sampleImages.filter(img => img.category === this.selectedImageCategory);
        }
    },
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">{{ title }}</h2>

            <!-- 未执行状态 -->
            <div v-if="!loading && !result" class="space-y-6">
                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <p class="text-sm text-blue-800">{{ description }}</p>
                </div>

                <!-- 任务列表 -->
                <div class="bg-gray-50 rounded-md p-4">
                    <h3 class="text-sm font-semibold text-gray-700 mb-2">
                        <i class="fas fa-tasks mr-2"></i>将完成以下任务
                    </h3>
                    <ul class="space-y-1">
                        <li v-for="task in tasks" :key="task" class="text-xs text-gray-600 flex items-start">
                            <i class="fas fa-check-circle text-green-500 mr-2 mt-0.5"></i>
                            {{ task }}
                        </li>
                    </ul>
                </div>

                <!-- 开始按钮 - 直接生成 PPT 内容（不使用旧 Agent 系统） -->
                <button @click="generatePPTContentDirectly"
                        class="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors">
                    <i class="fas fa-play mr-2"></i>开始生成
                </button>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading" class="text-center py-12">
                <i class="fas fa-spinner fa-spin text-4xl text-blue-600 mb-4"></i>
                <p class="text-gray-700">{{ loadingMessage }}</p>
            </div>

            <!-- PPT生成区域 -->
            <div v-if="!loading && result" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- 左侧：配置区域 -->
                <div class="space-y-4">
                    <!-- 成功提示 -->
                    <div class="bg-green-50 border border-green-200 rounded-md p-3 flex items-center">
                        <i class="fas fa-check-circle text-green-600 mr-2"></i>
                        <p class="text-sm text-green-800">{{ successMessage }}</p>
                    </div>

                    <!-- 方案内容预览（可折叠） -->
                    <div class="bg-white rounded-lg shadow border border-gray-200">
                        <button @click="toggleContentPreview"
                                class="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors">
                            <div class="flex items-center text-sm">
                                <i class="fas fa-file-alt text-blue-600 mr-2"></i>
                                <span class="font-semibold text-gray-900">方案内容</span>
                                <span class="ml-2 text-gray-500">({{ result.length }} 字符)</span>
                            </div>
                            <div class="flex items-center space-x-2">
                                <span class="text-xs text-gray-400">点击展开/收起</span>
                                <i :class="showContentPreview ? 'fas fa-chevron-up' : 'fas fa-chevron-down'" class="text-gray-500"></i>
                            </div>
                        </button>
                        <div v-if="showContentPreview" class="p-3 border-t border-gray-200 text-sm bg-gray-50 overflow-y-auto" style="max-height: 600px;">
                            <div class="markdown-content" v-html="formatMarkdown(result)"></div>
                        </div>
                    </div>

                    <!-- 选择PPT模板 -->
                    <div class="bg-white rounded-lg shadow p-4 border border-gray-200">
                        <h4 class="text-sm font-semibold text-gray-700 mb-3">
                            <i class="fas fa-palette text-green-500 mr-2"></i>选择PPT模板 (MCP Server)
                        </h4>
                        <div v-if="loadingTemplates" class="text-center py-4 text-gray-500 text-sm">
                            <i class="fas fa-spinner fa-spin mr-2"></i>加载模板中...
                        </div>
                        <div v-else class="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                            <label v-for="template in mcpTemplates" :key="template.id"
                                   class="relative cursor-pointer group">
                                <input type="radio" :value="template.id" v-model="selectedTemplateId" class="sr-only">
                                <div class="template-card p-3 border-2 rounded-lg transition-all hover:shadow-md"
                                     :class="selectedTemplateId === template.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'">
                                    <div class="flex items-center mb-1">
                                        <div class="w-4 h-4 rounded-full mr-2 flex-shrink-0 border border-gray-300"
                                             :style="{ backgroundColor: template.colors?.primary || '#4472C4' }"></div>
                                        <span class="font-semibold text-gray-800 text-xs">{{ template.name }}</span>
                                    </div>
                                    <p class="text-xs text-gray-500 mb-1">{{ template.style || template.description || '' }}</p>
                                    <p class="text-xs" :style="{ color: template.colors?.accent || '#5B9BD5' }">
                                        {{ template.preview || '' }}
                                    </p>
                                    <div v-if="selectedTemplateId === template.id"
                                         class="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                                        <i class="fas fa-check text-white text-xs"></i>
                                    </div>
                                </div>
                            </label>
                        </div>
                    </div>

                    <!-- PPT尺寸选择 -->
                    <div class="bg-white rounded-lg shadow p-4 border border-gray-200">
                        <div class="flex items-center justify-between mb-3">
                            <label class="text-sm font-semibold text-gray-700">
                                <i class="fas fa-expand-arrows-alt text-blue-500 mr-2"></i>PPT尺寸（比例）
                            </label>
                            <span class="text-xs text-gray-400">💡 推荐16:9</span>
                        </div>
                        <select v-model="selectedPptSize" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500">
                            <option v-for="size in pptSizes" :key="size.id" :value="size.id">
                                {{ size.name }} - {{ size.description }}
                            </option>
                        </select>
                    </div>

                    <!-- 输出格式选择 -->
                    <div class="bg-white rounded-lg shadow p-4 border border-gray-200">
                        <h4 class="text-sm font-semibold text-gray-700 mb-3">
                            <i class="fas fa-file-export text-orange-500 mr-2"></i>选择输出格式
                        </h4>
                        <div class="space-y-2">
                            <label class="flex items-start p-2 border rounded cursor-pointer hover:bg-gray-50"
                                   :class="outputFormats.ppt ? 'border-blue-600 bg-blue-50' : 'border-gray-200'">
                                <input type="checkbox" v-model="outputFormats.ppt" class="mr-3 mt-1">
                                <div>
                                    <span class="text-sm font-medium text-gray-800">📊 PPT格式</span>
                                    <p class="text-xs text-gray-500">可编辑的PowerPoint文件，用于演示和修改</p>
                                </div>
                            </label>
                            <label class="flex items-start p-2 border rounded cursor-pointer hover:bg-gray-50"
                                   :class="outputFormats.html ? 'border-blue-600 bg-blue-50' : 'border-gray-200'">
                                <input type="checkbox" v-model="outputFormats.html" class="mr-3 mt-1">
                                <div>
                                    <span class="text-sm font-medium text-gray-800">🌐 HTML格式</span>
                                    <p class="text-xs text-gray-500">网页幻灯片，真实预览效果，便于分享</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    <!-- 下一步按钮 -->
                    <button @click="handleNext"
                            class="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors">
                        <i class="fas fa-arrow-right mr-2"></i>下一步
                    </button>
                </div>

                <!-- 右侧：幻灯片预览 -->
                <div class="space-y-4">
                    <!-- 布局控制面板 -->
                    <div v-if="parsedSlides.length > 0" class="bg-blue-50 rounded-lg shadow p-4 border border-blue-200">
                        <div class="flex items-center justify-between mb-3">
                            <div class="flex items-center space-x-3">
                                <span class="text-sm font-semibold text-gray-700">
                                    <i class="fas fa-th-large text-purple-500 mr-2"></i>布局与生成控制
                                </span>
                                <span class="text-xs text-gray-600">
                                    第 <strong class="text-blue-600">{{ currentSlideIndex + 1 }}</strong> / {{ parsedSlides.length }} 页
                                </span>
                            </div>
                            <button @click="resetAllLayouts()" class="text-xs text-blue-600 hover:text-blue-800">
                                <i class="fas fa-undo mr-1"></i>重置全部
                            </button>
                        </div>

                        <!-- 布局类型选择和生成按钮 -->
                        <div class="space-y-2 mb-2">
                            <div class="flex items-center space-x-2">
                                <select :value="slideLayouts[currentSlideIndex] || 'auto'"
                                        @change="changeSlideLayout($event.target.value)"
                                        class="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500">
                                    <option value="auto">🤖 自动检测</option>
                                    <option value="title">📄 标题页</option>
                                    <option value="image">📷 图片占位符</option>
                                    <option value="chart">📊 图表占位符</option>
                                    <option value="twocolumn">📑 双栏布局</option>
                                    <option value="standard">📝 标准内容</option>
                                </select>

                                <!-- 配图按钮 -->
                                <button @click="openImageLibrary()"
                                        class="px-3 py-2 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700 transition-colors">
                                    <i class="fas fa-images mr-1"></i>图库
                                </button>
                                <button @click="triggerImageUpload"
                                        class="px-3 py-2 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition-colors">
                                    <i class="fas fa-upload mr-1"></i>上传
                                </button>
                                <input type="file" id="imageUploadInput" accept="image/*" class="hidden" @change="handleImageUpload">
                            </div>

                            <!-- 生成预览和生成按钮 -->
                            <div class="flex space-x-2">
                                <button @click="generatePreview"
                                        :disabled="parsedSlides.length === 0"
                                        class="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold">
                                    <i class="fas fa-eye mr-1"></i>生成预览
                                </button>
                                <button @click="generatePPT"
                                        :disabled="generating || parsedSlides.length === 0"
                                        class="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2 px-4 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold">
                                    <i :class="generating ? 'fas fa-spinner fa-spin' : 'fas fa-file-download'" class="mr-1"></i>
                                    {{ generating ? '生成中...' : '生成并下载' }}
                                </button>
                            </div>
                        </div>

                        <!-- 幻灯片快速导航 -->
                        <div class="flex flex-wrap gap-1 max-h-16 overflow-y-auto mb-2">
                            <button v-for="(slide, index) in parsedSlides" :key="index"
                                    @click="selectSlide(index)"
                                    class="slide-nav-btn px-2 py-1 text-xs border rounded transition-colors"
                                    :class="currentSlideIndex === index ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-blue-50 border-gray-300'">
                                {{ index + 1 }}
                            </button>
                        </div>

                        <!-- 当前选中图片显示 -->
                        <div v-if="slideImages[currentSlideIndex]" class="p-2 bg-white border border-green-300 rounded mb-2">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center flex-1 min-w-0">
                                    <i class="fas fa-image text-green-600 mr-2 flex-shrink-0"></i>
                                    <span class="text-xs text-gray-700 truncate">{{ slideImages[currentSlideIndex].name }}</span>
                                </div>
                                <button @click="removeSelectedImage()" class="text-red-500 hover:text-red-700 ml-2">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </div>

                        <!-- 生成进度 -->
                        <div v-if="generating" class="bg-white rounded-lg p-3 border border-blue-200">
                            <div class="space-y-1 mb-2">
                                <div v-for="(step, index) in generateSteps" :key="step.key"
                                     class="flex items-center text-xs"
                                     :class="index <= currentStepIndex ? 'text-blue-600' : 'text-gray-400'">
                                    <div class="w-4 h-4 rounded-full flex items-center justify-center mr-1.5 flex-shrink-0"
                                         :class="index < currentStepIndex ? 'bg-green-500 text-white' :
                                                 index === currentStepIndex ? 'bg-blue-600 text-white' : 'bg-gray-200'">
                                        <i v-if="index < currentStepIndex" class="fas fa-check text-xs"></i>
                                        <span v-else class="text-xs">{{ index + 1 }}</span>
                                    </div>
                                    <span>{{ step.label }}</span>
                                    <i v-if="index === currentStepIndex" class="fas fa-spinner fa-spin ml-1"></i>
                                </div>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-1.5">
                                <div class="bg-gradient-to-r from-blue-600 to-indigo-600 h-1.5 rounded-full transition-all duration-300"
                                     :style="{ width: generateProgress + '%' }"></div>
                            </div>
                            <p class="text-xs text-gray-600 mt-1 text-center">进度: {{ generateProgress }}%</p>
                        </div>

                        <!-- 生成完成 -->
                        <div v-if="generated && !generating" class="bg-green-50 border border-green-200 rounded-lg p-3">
                            <div class="flex items-center justify-between mb-2">
                                <div class="flex items-center">
                                    <i class="fas fa-check-circle text-green-600 mr-2"></i>
                                    <div>
                                        <h4 class="text-sm font-semibold text-green-900">PPT生成成功！</h4>
                                        <p class="text-xs text-green-700">{{ fileName }}</p>
                                    </div>
                                </div>
                            </div>
                            <div class="flex gap-2">
                                <button v-if="outputFormats.ppt" @click="downloadPPT('ppt')"
                                        class="flex-1 bg-green-600 text-white py-1.5 px-2 rounded hover:bg-green-700 text-xs">
                                    <i class="fas fa-download mr-1"></i>下载PPT
                                </button>
                                <button v-if="downloaded" @click="openDownloadsFolder()"
                                        class="flex-1 bg-blue-600 text-white py-1.5 px-2 rounded hover:bg-blue-700 text-xs">
                                    <i class="fas fa-folder-open mr-1"></i>打开文件夹
                                </button>
                                <button v-if="outputFormats.html" @click="downloadPPT('html')"
                                        class="flex-1 bg-blue-600 text-white py-1.5 px-2 rounded hover:bg-blue-700 text-xs">
                                    <i class="fas fa-globe mr-1"></i>下载HTML
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-lg shadow p-4 border border-gray-200">
                        <h4 class="text-sm font-semibold text-gray-700 mb-3">
                            <i class="fas fa-desktop text-indigo-500 mr-2"></i>幻灯片预览
                            <span class="text-xs font-normal text-gray-500 ml-1">({{ parsedSlides.length }} 页)</span>
                        </h4>

                        <div class="min-h-[500px] bg-gray-50 rounded-lg p-4 overflow-y-auto" style="max-height: 750px;">
                            <div v-if="parsedSlides.length === 0" class="text-center text-gray-400 py-16">
                                <i class="fas fa-file-powerpoint text-4xl mb-3"></i>
                                <p class="text-sm">等待解析PPT内容...</p>
                            </div>

                            <!-- 预览区域容器 -->
                            <div v-else id="slidePreviewArea" class="space-y-3">
                                <p class="text-center text-gray-400 text-sm py-8">
                                    <i class="fas fa-eye mr-2"></i>点击"生成预览"查看幻灯片效果
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 图片库弹窗 -->
            <div v-if="imageLibraryOpen" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
                    <div class="p-4 border-b flex items-center justify-between">
                        <h3 class="text-lg font-semibold">选择图片</h3>
                        <button @click="closeImageLibrary()" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>
                    <div class="p-4">
                        <!-- 分类标签 -->
                        <div class="flex flex-wrap gap-2 mb-4">
                            <button v-for="category in imageCategories" :key="category"
                                    @click="filterImageCategory(category)"
                                    class="px-3 py-1 rounded-full text-sm transition-colors"
                                    :class="selectedImageCategory === category ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'">
                                {{ category === 'all' ? '全部' : category }}
                            </button>
                        </div>
                        <!-- 图片网格 -->
                        <div class="grid grid-cols-4 gap-3 max-h-96 overflow-y-auto">
                            <div v-for="(img, idx) in getImageLibraryImages()" :key="idx"
                                 @click="selectImageFromLibrary(img.url, img.name, img.category)"
                                 class="cursor-pointer group">
                                <img :src="img.url"
                                     class="w-full h-24 object-cover rounded border-2 border-gray-200 group-hover:border-blue-500 transition-colors"
                                     :alt="img.name">
                                <p class="text-xs text-gray-600 mt-1 text-center truncate">{{ img.name }}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
})
.component('stage-final-output', StageFinalOutput)
.component('ppt-case-uploader', PPTCaseUploader)
.component('ppt-case-selector', PPTCaseSelector)
.component('ppt-enhanced-selector', PPTEnhancedSelector)
.component('ppt-preview-modal', {
    props: {
        show: Boolean,
        slides: Array,
        allowFinal: {
            type: Boolean,
            default: false
        }
    },
    emits: ['close', 'download-preview', 'generate-final'],
    template: `
        <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
                <!-- 标题栏 -->
                <div class="flex justify-between items-center p-4 border-b">
                    <h3 class="text-xl font-bold text-gray-900">PPT 预览</h3>
                    <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>

                <!-- 内容区 -->
                <div class="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                    <div v-if="slides && slides.length > 0">
                        <p class="text-gray-600 mb-4">已生成 {{ slides.length }} 张幻灯片</p>

                        <!-- 幻灯片列表 -->
                        <div class="space-y-4">
                            <div v-for="(slide, index) in slides" :key="index"
                                 class="p-4 border rounded-lg bg-gray-50">
                                <div class="flex items-start">
                                    <div class="flex-shrink-0 w-12 h-12 bg-blue-500 text-white rounded-lg flex items-center justify-center font-bold text-lg">
                                        {{ index + 1 }}
                                    </div>
                                    <div class="ml-4 flex-1">
                                        <h4 class="font-semibold text-gray-900">{{ slide.title || '幻灯片 ' + (index + 1) }}</h4>
                                        <p v-if="slide.content" class="text-sm text-gray-600 mt-1">
                                            {{ String(slide.content).substring(0, 100) }}{{ String(slide.content).length > 100 ? '...' : '' }}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div v-else class="text-center text-gray-500">
                        <i class="fas fa-file-powerpoint text-6xl mb-4"></i>
                        <p>预览内容正在加载中...</p>
                    </div>
                </div>

                <!-- 操作按钮 -->
                <div class="flex justify-end space-x-3 p-4 border-t bg-gray-50">
                    <button @click="$emit('close')"
                            class="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md">
                        关闭
                    </button>
                    <button @click="$emit('download-preview')"
                            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        <i class="fas fa-download mr-2"></i>下载预览版
                    </button>
                    <button v-if="allowFinal" @click="$emit('generate-final')"
                            class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                        <i class="fas fa-magic mr-2"></i>生成最终版
                    </button>
                </div>
            </div>
        </div>
    `
})
.mount('#app');

