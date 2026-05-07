/**
 * 文多多 AiPPT 配置模态框组件
 */

const DocmeeConfigModal = {
    name: 'DocmeeConfigModal',
    props: {
        show: {
            type: Boolean,
            default: false
        },
        apiKey: {
            type: String,
            default: ''
        },
        enabled: {
            type: Boolean,
            default: false
        }
    },
    emits: ['close', 'save'],
    template: `
        <div v-if="show" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <!-- 头部 -->
                <div class="flex items-center justify-between p-6 border-b">
                    <div>
                        <h3 class="text-xl font-bold text-gray-900">
                            <i class="fas fa-magic mr-2 text-purple-600"></i>文多多 AiPPT 配置
                        </h3>
                        <p class="text-sm text-gray-500 mt-1">
                            配置文多多 AiPPT API 以使用专业 PPT 生成服务
                        </p>
                    </div>
                    <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>

                <!-- 内容 -->
                <div class="p-6 space-y-6">
                    <!-- 说明 -->
                    <div class="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
                        <h4 class="font-semibold text-purple-900 mb-2">
                            <i class="fas fa-info-circle mr-2"></i>关于文多多 AiPPT
                        </h4>
                        <ul class="text-sm text-purple-800 space-y-1">
                            <li>• 专业的 AI PPT 生成服务</li>
                            <li>• 支持多种生成方式：主题生成、文件上传、Word转PPT等</li>
                            <li>• 丰富的模板库和智能排版</li>
                            <li>• <a href="https://docmee.cn" target="_blank" class="text-purple-600 hover:underline">访问官网</a> |
                                <a href="https://docmee.cn/open/doc/api" target="_blank" class="text-purple-600 hover:underline">API文档</a>
                            </li>
                        </ul>
                    </div>

                    <!-- 启用开关 -->
                    <div class="flex items-center justify-between">
                        <div>
                            <label class="text-sm font-medium text-gray-900">启用文多多 AiPPT</label>
                            <p class="text-xs text-gray-500 mt-1">开启后将在PPT生成阶段提供文多多生成选项</p>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" :checked="enabled" @change="$emit('update:enabled', $event.target.checked)" class="sr-only peer">
                            <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                    </div>

                    <!-- API Key -->
                    <div>
                        <label class="block text-sm font-medium text-gray-900 mb-2">
                            API Key <span class="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            :value="apiKey"
                            @input="$emit('update:apiKey', $event.target.value)"
                            placeholder="请输入文多多 AiPPT API Key"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        >
                        <p class="text-xs text-gray-500 mt-2">
                            <i class="fas fa-key mr-1"></i>
                            在 <a href="https://docmee.cn" target="_blank" class="text-purple-600 hover:underline">文多多开放平台</a> 获取 API Key
                        </p>
                    </div>

                    <!-- 测试连接 -->
                    <div class="bg-gray-50 rounded-lg p-4">
                        <button
                            @click="testConnection"
                            :disabled="testing || !apiKey"
                            class="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <i :class="testing ? 'fas fa-spinner fa-spin' : 'fas fa-plug'" class="mr-2"></i>
                            {{ testing ? '测试中...' : '测试连接' }}
                        </button>
                        <div v-if="testResult" class="mt-3 text-sm" :class="testSuccess ? 'text-green-600' : 'text-red-600'">
                            <i :class="testSuccess ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'" class="mr-2"></i>
                            {{ testResult }}
                        </div>
                    </div>
                </div>

                <!-- 底部按钮 -->
                <div class="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
                    <button @click="$emit('close')" class="px-4 py-2 text-gray-700 hover:text-gray-900">
                        取消
                    </button>
                    <button
                        @click="handleSave"
                        :disabled="!apiKey"
                        class="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <i class="fas fa-save mr-2"></i>保存配置
                    </button>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            testing: false,
            testResult: '',
            testSuccess: false
        };
    },
    methods: {
        async testConnection() {
            if (!this.apiKey) {
                alert('请先输入 API Key');
                return;
            }

            this.testing = true;
            this.testResult = '';
            this.testSuccess = false;

            try {
                const docmee = new DocmeeAiPPT(this.apiKey);
                const isValid = await docmee.validateApiKey();

                if (isValid) {
                    const userInfo = await docmee.getUserInfo();
                    this.testSuccess = true;
                    this.testResult = `连接成功！剩余积分: ${userInfo.credit || '未知'}`;
                } else {
                    this.testSuccess = false;
                    this.testResult = 'API Key 验证失败，请检查是否正确';
                }
            } catch (error) {
                this.testSuccess = false;
                this.testResult = `连接失败: ${error.message}`;
            } finally {
                this.testing = false;
            }
        },

        handleSave() {
            if (!this.apiKey) {
                alert('请输入 API Key');
                return;
            }

            this.$emit('save', {
                apiKey: this.apiKey,
                enabled: this.enabled
            });

            this.$emit('close');
        }
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DocmeeConfigModal;
}
