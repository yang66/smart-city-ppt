// ==================== 阶段3: 需求分析组件（完全重新设计）====================
const StageRequirementAnalysisEnhanced = {
    template: `
        <div>
            <h2 class="text-2xl font-bold text-gray-900 mb-6">需求分析</h2>

            <!-- 阶段说明 -->
            <div v-if="!loading && !result" class="space-y-6">
                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-info-circle text-blue-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-blue-800">
                            <p class="font-medium mb-2">需求分析流程</p>
                            <ol class="list-decimal list-inside space-y-1">
                                <li>查看已上传文档的分析结果</li>
                                <li>选择需要采纳的文档（取消不需要的）</li>
                                <li>点击"开始分析"进行AI综合分析</li>
                                <li>查看并编辑生成的需求分析报告</li>
                            </ol>
                        </div>
                    </div>
                </div>

                <!-- 已上传文档汇总区域 -->
                <div v-if="projectFiles.length > 0" class="bg-white border border-gray-200 rounded-lg p-5">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-900">
                            <i class="fas fa-file-alt mr-2 text-blue-600"></i>
                            已上传文档分析汇总 ({{ projectFiles.length }}个)
                        </h3>
                        <div class="flex items-center space-x-2">
                            <span class="text-sm text-gray-600">已采纳：</span>
                            <span class="text-sm font-medium text-green-600">{{ adoptedCount }}</span>
                            <span class="text-gray-400">/</span>
                            <span class="text-sm text-gray-600">总计：</span>
                            <span class="text-sm font-medium text-gray-900">{{ projectFiles.length }}</span>
                        </div>
                    </div>

                    <!-- 文档列表 -->
                    <div class="space-y-3">
                        <div v-for="(file, index) in projectFiles" :key="index"
                             class="border rounded-lg overflow-hidden transition-all"
                             :class="file.adopted === false ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:shadow-md'">
                            <!-- 文档头部 -->
                            <div class="flex items-center justify-between p-4 cursor-pointer"
                                 @click="toggleShowAnalysis(index)">
                                <div class="flex items-center flex-1">
                                    <div class="flex-shrink-0 mr-3">
                                        <input type="checkbox"
                                               :checked="file.adopted !== false"
                                               @click.stop="toggleAdopt(index)"
                                               class="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500">
                                    </div>
                                    <i :class="getFileIcon(file.type)" class="text-2xl mr-3"></i>
                                    <div class="flex-1">
                                        <p class="text-sm font-medium text-gray-900">{{ file.name }}</p>
                                        <p class="text-xs text-gray-500">
                                            {{ formatFileSize(file.size) }}
                                            <span v-if="file.lastModified" class="ml-2">
                                                · {{ formatDate(file.lastModified) }}
                                            </span>
                                            <span v-if="index === 0" class="ml-2 text-green-600 font-medium">
                                                <i class="fas fa-star mr-1"></i>最新
                                            </span>
                                        </p>
                                    </div>
                                </div>
                                <div class="flex items-center space-x-3">
                                    <span v-if="file.adopted === false" class="text-xs px-2 py-1 bg-red-100 text-red-800 rounded-md">
                                        未采纳
                                    </span>
                                    <span v-else class="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-md">
                                        已采纳
                                    </span>
                                    <i :class="file.showAnalysis ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"
                                       class="text-gray-400"></i>
                                </div>
                            </div>

                            <!-- 文档分析内容（可展开） -->
                            <div v-if="file.showAnalysis" class="border-t border-gray-200 p-4 bg-gray-50">
                                <div class="flex items-center justify-between mb-3">
                                    <h4 class="text-sm font-medium text-gray-700">文档分析结果</h4>
                                    <div class="flex space-x-2">
                                        <button v-if="!file.editing"
                                                @click.stop="editFileAnalysis(index)"
                                                class="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">
                                            <i class="fas fa-edit mr-1"></i>编辑
                                        </button>
                                        <button v-if="file.editing"
                                                @click.stop="saveFileAnalysis(index)"
                                                class="text-xs px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700">
                                            <i class="fas fa-save mr-1"></i>保存
                                        </button>
                                        <button v-if="file.editing"
                                                @click.stop="cancelFileEdit(index)"
                                                class="text-xs px-2 py-1 bg-gray-400 text-white rounded hover:bg-gray-500">
                                            取消
                                        </button>
                                    </div>
                                </div>

                                <div v-if="file.editing" class="space-y-2">
                                    <textarea v-model="file.analysisResult"
                                              rows="8"
                                              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                              placeholder="输入文档分析结果..."></textarea>
                                </div>
                                <div v-else-if="file.analysisResult" class="text-sm text-gray-700">
                                    <div class="bg-white rounded-md p-3 max-h-64 overflow-y-auto whitespace-pre-wrap">{{ file.analysisResult }}</div>
                                </div>
                                <div v-else class="bg-yellow-50 rounded-md p-3 text-sm text-yellow-700">
                                    <i class="fas fa-exclamation-triangle mr-1"></i>
                                    该文档尚未分析，请返回"资料收集"阶段进行AI分析
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 批量操作 -->
                    <div class="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-2">
                        <button @click="adoptAllFiles"
                                class="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">
                            <i class="fas fa-check-double mr-1"></i>全部采纳
                        </button>
                        <button @click="cancelAllFiles"
                                class="px-3 py-1.5 text-sm bg-red-600 text-white rounded-md hover:bg-red-700">
                            <i class="fas fa-times-circle mr-1"></i>全部取消
                        </button>
                        <button @click="expandAllAnalyses"
                                class="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
                            <i class="fas fa-expand-alt mr-1"></i>展开全部
                        </button>
                        <button @click="collapseAllAnalyses"
                                class="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
                            <i class="fas fa-compress-alt mr-1"></i>收起全部
                        </button>
                    </div>
                </div>

                <!-- 所有文档分析内容完整合并区域 -->
                <div v-if="adoptedCount > 0" class="bg-white border border-blue-200 rounded-lg p-5 mt-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-900">
                            <i class="fas fa-file-import mr-2 text-blue-600"></i>
                            所有文档分析内容完整合并
                            <span class="text-sm font-normal text-gray-500 ml-2">({{ adoptedCount }}个文档，保持原始内容)</span>
                        </h3>
                        <div class="flex items-center space-x-2">
                            <button @click="copyMergedAnalysis"
                                    class="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                <i class="fas fa-copy mr-1"></i>复制全部
                            </button>
                            <button @click="toggleMergedView"
                                    class="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
                                <i :class="showMergedView ? 'fas fa-chevron-up' : 'fas fa-chevron-down'" class="mr-1"></i>
                                {{ showMergedView ? '收起' : '展开' }}
                            </button>
                        </div>
                    </div>

                    <!-- 说明 -->
                    <div class="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                        <div class="flex">
                            <i class="fas fa-info-circle text-blue-600 mt-0.5 mr-2"></i>
                            <div class="text-sm text-blue-800">
                                <p class="font-medium">说明</p>
                                <p class="mt-1">以下是将所有已采纳文档的分析结果合并后的完整内容（按修改时间排序，最新的在前）。</p>
                                <p class="mt-1">所有信息保持原始状态，未做任何删减或处理。取消勾选文档时会自动移除对应内容，重新勾选会自动补充。</p>
                            </div>
                        </div>
                    </div>

                    <!-- 统计信息 -->
                    <div class="bg-gray-50 border border-gray-200 rounded-md p-3 mb-4">
                        <div class="flex items-center justify-between text-sm">
                            <div class="flex items-center space-x-4">
                                <span class="text-gray-600">
                                    文档总数：<span class="font-semibold text-gray-900">{{ adoptedCount }}</span> 个
                                </span>
                                <span class="text-gray-600">
                                    总字符数：<span class="font-semibold text-gray-900">{{ mergedAnalysisCharCount.toLocaleString() }}</span> 字
                                </span>
                            </div>
                            <div class="flex items-center space-x-4">
                                <span class="text-gray-600">
                                    有内容：<span class="font-semibold text-green-700">{{ filesWithAnalysis }}</span> 个
                                </span>
                                <span class="text-gray-600">
                                    空文档：<span class="font-semibold text-yellow-700">{{ adoptedCount - filesWithAnalysis }}</span> 个
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- 合并内容（单一整体文档） -->
                    <div v-if="showMergedView" class="border border-gray-300 rounded-lg overflow-hidden">
                        <div class="bg-gray-100 px-4 py-2 border-b border-gray-300 flex items-center justify-between">
                            <span class="text-sm font-medium text-gray-700">
                                <i class="fas fa-file-alt mr-2"></i>合并文档预览
                            </span>
                            <span class="text-xs text-gray-500">可滚动查看全部内容</span>
                        </div>
                        <div class="p-6 bg-white max-h-[600px] overflow-y-auto">
                            <div v-if="mergedAnalysisContent"
                                 class="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed font-mono">
                                {{ mergedAnalysisContent }}
                            </div>
                            <div v-else class="text-center py-12 text-gray-500">
                                <i class="fas fa-inbox text-4xl mb-3"></i>
                                <p>暂无合并内容</p>
                                <p class="text-xs mt-1">请确保已采纳的文档中有分析结果</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 无文档提示 -->
                <div v-else class="bg-yellow-50 border border-yellow-200 rounded-md p-5">
                    <div class="flex">
                        <i class="fas fa-exclamation-triangle text-yellow-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-yellow-800">
                            <p class="font-medium mb-1">暂无已上传的文档</p>
                            <p>请返回"资料收集"阶段上传项目文档。</p>
                        </div>
                    </div>
                </div>

                <!-- 开始分析按钮 -->
                <div class="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="text-lg font-semibold text-gray-900 mb-1">
                                <i class="fas fa-magic mr-2 text-blue-600"></i>
                                AI智能需求分析
                            </h3>
                            <p class="text-sm text-gray-600">
                                系统将基于已采纳的文档分析结果，生成综合的需求分析报告
                            </p>
                            <p v-if="adoptedCount > 0" class="text-xs text-green-700 mt-1">
                                <i class="fas fa-check-circle mr-1"></i>
                                已准备分析 {{ adoptedCount }} 个文档
                            </p>
                            <p v-else class="text-xs text-yellow-700 mt-1">
                                <i class="fas fa-exclamation-circle mr-1"></i>
                                请至少采纳一个文档
                            </p>
                        </div>
                        <button @click="startStage"
                                :disabled="adoptedCount === 0"
                                class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium">
                            <i class="fas fa-play mr-2"></i>
                            开始分析
                        </button>
                    </div>
                </div>
            </div>

            <!-- 加载状态 - 初始分析阶段 -->
            <div v-if="loading && !nextStageLoading" class="space-y-4">
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-8">
                    <div class="flex flex-col items-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                        <p class="text-lg font-medium text-gray-900 mb-2">{{ loadingMessage }}</p>
                        <p class="text-sm text-gray-600">AI正在综合分析文档...</p>
                        <p v-if="adoptedCount > 0" class="text-xs text-gray-500 mt-2">
                            正在处理 {{ adoptedCount }} 个文档的分析结果
                        </p>
                    </div>
                </div>
            </div>

            <!-- 加载状态 - 生成项目理解报告阶段 -->
            <div v-if="nextStageLoading" class="space-y-4">
                <!-- 进度卡片 -->
                <div class="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
                    <!-- 顶部进度条 -->
                    <div class="mb-4">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-sm font-medium text-gray-700">总体进度</span>
                            <span class="text-sm font-medium text-blue-600">{{ Math.round(nextStageProgress) }}%</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div class="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                                 :style="{ width: nextStageProgress + '%' }"></div>
                        </div>
                    </div>

                    <!-- 当前步骤 -->
                    <div class="bg-white rounded-lg p-5 border border-blue-100">
                        <div class="flex items-start">
                            <div class="flex-shrink-0 mr-4">
                                <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <i class="fas fa-cog fa-spin text-blue-600 text-xl"></i>
                                </div>
                            </div>
                            <div class="flex-1">
                                <h4 class="text-base font-semibold text-gray-900 mb-1">{{ nextStageStep }}</h4>
                                <p class="text-sm text-gray-600 mb-3">{{ nextStageDetail }}</p>

                                <!-- 步骤指示器 -->
                                <div class="space-y-2">
                                    <div v-for="(step, index) in nextStageSteps" :key="index"
                                         class="flex items-center text-sm"
                                         :class="{
                                             'text-green-600': step.status === 'completed',
                                             'text-blue-600': step.status === 'active',
                                             'text-gray-400': step.status === 'pending'
                                         }">
                                        <i v-if="step.status === 'completed'" class="fas fa-check-circle mr-2"></i>
                                        <i v-else-if="step.status === 'active'" class="fas fa-spinner fa-spin mr-2"></i>
                                        <i v-else class="fas fa-circle mr-2 text-xs"></i>
                                        <span :class="{ 'font-medium': step.status === 'active' }">{{ step.label }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 提示信息 -->
                    <div class="mt-4 bg-yellow-50 border border-yellow-200 rounded-md p-3">
                        <div class="flex">
                            <i class="fas fa-info-circle text-yellow-600 mt-0.5 mr-2"></i>
                            <div class="text-xs text-yellow-800">
                                <p class="font-medium">提示</p>
                                <p class="mt-1">此过程可能需要 30-60 秒，请耐心等待。AI正在综合分析并生成详细报告...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 分析结果 -->
            <div v-if="result" class="space-y-6">
                <!-- 成功提示 -->
                <div class="bg-green-50 border border-green-200 rounded-md p-4">
                    <div class="flex justify-between items-center">
                        <div class="flex">
                            <i class="fas fa-check-circle text-green-600 mt-0.5 mr-3"></i>
                            <div class="text-sm text-green-800">
                                <p class="font-medium">需求分析完成！</p>
                                <p v-if="adoptedCount > 0" class="text-xs mt-1">
                                    基于 {{ adoptedCount }} 个文档的综合分析
                                </p>
                            </div>
                        </div>
                        <button @click="toggleEditMode"
                                class="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                            <i :class="editMode ? 'fas fa-eye' : 'fas fa-edit'" class="mr-1"></i>
                            {{ editMode ? '预览模式' : '编辑模式' }}
                        </button>
                    </div>
                </div>

                <!-- 调试信息面板（可折叠） -->
                <div class="bg-gray-50 border border-gray-200 rounded-md p-4">
                    <div class="flex items-center justify-between cursor-pointer" @click="showDebugInfo = !showDebugInfo">
                        <div class="flex items-center">
                            <i class="fas fa-bug text-gray-600 mr-2"></i>
                            <span class="text-sm font-semibold text-gray-700">调试信息</span>
                            <span class="text-xs text-gray-500 ml-2">（查看完整数据流）</span>
                        </div>
                        <i :class="showDebugInfo ? 'fas fa-chevron-up' : 'fas fa-chevron-down'" class="text-gray-400"></i>
                    </div>

                    <div v-if="showDebugInfo" class="mt-4 space-y-4">
                        <!-- 1. 搜索结果 -->
                        <div class="bg-white rounded-md p-4">
                            <div class="flex items-center justify-between mb-2">
                                <h4 class="text-sm font-semibold text-blue-700">
                                    <i class="fas fa-search mr-1"></i>搜索结果
                                </h4>
                                <span class="text-xs text-gray-500">{{ searchResults.length }} 条</span>
                            </div>
                            <div v-if="searchResults.length > 0" class="space-y-2 max-h-60 overflow-y-auto">
                                <div v-for="(result, idx) in searchResults" :key="idx"
                                     class="text-xs p-2 bg-blue-50 rounded border border-blue-200">
                                    <div class="font-semibold text-blue-900">{{ idx + 1 }}. {{ result.title }}</div>
                                    <div class="text-gray-600 mt-1">{{ result.snippet ? result.snippet.substring(0, 150) + '...' : '无摘要' }}</div>
                                    <div class="text-gray-500 mt-1">
                                        <span>来源: {{ result.provider }}</span>
                                        <a :href="result.url" target="_blank" class="text-blue-600 ml-2">查看链接</a>
                                    </div>
                                </div>
                            </div>
                            <div v-else class="text-xs text-gray-500">无搜索结果</div>
                        </div>

                        <!-- 2. 发送给AI的数据 -->
                        <div class="bg-white rounded-md p-4">
                            <div class="flex items-center justify-between mb-2">
                                <h4 class="text-sm font-semibold text-purple-700">
                                    <i class="fas fa-paper-plane mr-1"></i>发送给AI的Prompt
                                </h4>
                                <span class="text-xs text-gray-500">{{ promptLength }} 字符</span>
                            </div>
                            <div class="max-h-40 overflow-y-auto bg-gray-50 p-2 rounded text-xs font-mono">
                                {{ promptPreview }}...
                            </div>
                            <button @click="showFullPrompt = !showFullPrompt"
                                    class="mt-2 text-xs text-blue-600">
                                {{ showFullPrompt ? '收起' : '展开完整Prompt' }}
                            </button>
                            <div v-if="showFullPrompt" class="mt-2 max-h-60 overflow-y-auto bg-gray-50 p-2 rounded text-xs whitespace-pre-wrap">{{ fullPrompt }}</div>
                        </div>

                        <!-- 3. AI返回的原始结果 -->
                        <div class="bg-white rounded-md p-4">
                            <div class="flex items-center justify-between mb-2">
                                <h4 class="text-sm font-semibold text-green-700">
                                    <i class="fas fa-robot mr-1"></i>AI返回的原始结果
                                </h4>
                                <span class="text-xs text-gray-500">{{ rawResultLength }} 字符</span>
                            </div>
                            <div class="max-h-40 overflow-y-auto bg-gray-50 p-2 rounded text-xs whitespace-pre-wrap">{{ rawResultPreview }}...</div>
                            <button @click="showFullRawResult = !showFullRawResult"
                                    class="mt-2 text-xs text-blue-600">
                                {{ showFullRawResult ? '收起' : '展开完整结果' }}
                            </button>
                            <div v-if="showFullRawResult" class="mt-2 max-h-60 overflow-y-auto bg-gray-50 p-2 rounded text-xs whitespace-pre-wrap">{{ fullRawResult }}</div>
                        </div>

                        <!-- 4. 快捷链接 -->
                        <div class="flex flex-wrap gap-2">
                            <button @click="openDataFlowViewer"
                                    class="px-3 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">
                                <i class="fas fa-chart-line mr-1"></i>打开数据流查看器
                            </button>
                            <button @click="copyDebugInfo"
                                    class="px-3 py-1.5 text-xs bg-gray-600 text-white rounded hover:bg-gray-700">
                                <i class="fas fa-copy mr-1"></i>复制调试信息
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 预览模式 - 显示完整报告 -->
                <div v-if="!editMode" class="space-y-6">
                    <!-- 说明文字 -->
                    <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                        <div class="flex">
                            <i class="fas fa-info-circle text-blue-600 mt-0.5 mr-3"></i>
                            <div class="text-sm text-blue-800">
                                <p class="font-medium">需求分析已完成</p>
                                <p class="mt-1">AI已生成完整的需求分析报告，请查看下方内容。点击"编辑模式"可修改内容。</p>
                            </div>
                        </div>
                    </div>

                    <!-- 完整报告显示区域 -->
                    <div class="bg-white border border-blue-200 rounded-lg p-6">
                        <div class="flex items-center justify-between mb-4">
                            <h3 class="text-lg font-semibold text-gray-900">
                                <i class="fas fa-clipboard-list mr-2 text-blue-600"></i>
                                需求分析完整报告
                            </h3>
                            <div class="flex items-center space-x-2">
                                <button @click="copyReport"
                                        class="text-xs px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
                                    <i class="fas fa-copy mr-1"></i>复制报告
                                </button>
                                <button @click="downloadReport"
                                        class="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                    <i class="fas fa-download mr-1"></i>下载报告
                                </button>
                            </div>
                        </div>
                        <div class="bg-gray-50 rounded-md p-6 max-h-[700px] overflow-y-auto">
                            <div class="text-base text-gray-800 markdown-content leading-relaxed"
                                 v-html="formatMarkdown(result)">
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 编辑模式 -->
                <div v-if="editMode" class="bg-white border border-blue-300 rounded-lg p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-900">
                            <i class="fas fa-edit mr-2 text-blue-600"></i>
                            编辑需求分析报告
                        </h3>
                        <div class="flex space-x-2">
                            <button @click="addNewItem"
                                    class="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">
                                <i class="fas fa-plus mr-1"></i>新增项目
                            </button>
                            <button @click="saveEdits"
                                    class="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                <i class="fas fa-save mr-1"></i>保存修改
                            </button>
                        </div>
                    </div>

                    <div class="space-y-3 max-h-[500px] overflow-y-auto">
                        <div v-for="(item, index) in contentItems" :key="index"
                             class="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                            <div class="flex justify-between items-start mb-2">
                                <span class="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    内容项 #{{ index + 1 }}
                                </span>
                                <div class="flex space-x-2">
                                    <button @click="editItem(index)"
                                            class="text-xs text-blue-600 hover:text-blue-800">
                                        <i class="fas fa-edit mr-1"></i>编辑
                                    </button>
                                    <button @click="deleteItem(index)"
                                            class="text-xs text-red-600 hover:text-red-800">
                                        <i class="fas fa-trash mr-1"></i>删除
                                    </button>
                                </div>
                            </div>
                            <div v-if="item.editing" class="space-y-2">
                                <textarea v-model="item.text"
                                          rows="5"
                                          class="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                          placeholder="输入内容..."></textarea>
                                <div class="flex justify-end space-x-2">
                                    <button @click="cancelEdit(index)"
                                            class="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                                        取消
                                    </button>
                                    <button @click="confirmEdit(index)"
                                            class="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                        确认
                                    </button>
                                </div>
                            </div>
                            <div v-else class="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 p-3 rounded">
                                {{ item.text }}
                            </div>
                        </div>

                        <div v-if="contentItems.length === 0" class="text-center py-8 text-gray-500">
                            <i class="fas fa-inbox text-4xl mb-2"></i>
                            <p>暂无内容，点击上方"新增项目"添加</p>
                        </div>
                    </div>
                </div>

                <!-- 编辑提示 -->
                <div v-if="editMode" class="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                    <div class="flex">
                        <i class="fas fa-lightbulb text-yellow-600 mt-0.5 mr-3"></i>
                        <div class="text-sm text-yellow-800">
                            <p class="font-medium mb-2">编辑说明</p>
                            <ul class="list-disc list-inside space-y-1">
                                <li>点击"编辑"修改单个内容项</li>
                                <li>点击"删除"移除不需要的内容</li>
                                <li>点击"新增项目"添加额外的需求点</li>
                                <li>完成编辑后点击"保存修改"</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 底部按钮 -->
            <div class="mt-8 flex justify-between">
                <button @click="$emit('back')" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                    <i class="fas fa-arrow-left mr-2"></i> 上一步
                </button>
                <button v-if="result" @click="handleNext"
                        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    确认并继续 <i class="fas fa-arrow-right mr-2"></i>
                </button>
            </div>
        </div>
    `,
    props: {
        title: { type: String, default: '需求分析' },
        description: { type: String, default: '智能体将综合分析项目信息' },
        loadingMessage: { type: String, default: '正在进行分析...' },
        successMessage: { type: String, default: '分析完成' },
        startButtonText: { type: String, default: '开始分析' },
        tasks: { type: Array, default: () => [
            '项目背景与规模分析',
            '现有建设与系统使用情况',
            '痛点难点及关注点识别',
            '项目核心定位与边界界定'
        ]},
        projectData: { type: Object, required: true },
        stageName: { type: String, default: 'requirementAnalysis' }
    },
    inject: ['executeStage'],
    data() {
        return {
            loading: false,
            result: null,
            editMode: false,
            contentItems: [],
            projectFiles: [],
            showMergedView: false, // 控制合并内容的显示/隐藏
            showDebugInfo: false, // 控制调试信息的显示/隐藏

            // 新增：下一步加载状态
            nextStageLoading: false,
            nextStageProgress: 0,
            nextStageStep: '准备中...',
            nextStageDetail: '正在初始化...',
            nextStageSteps: [
                { label: '准备数据', status: 'pending' },
                { label: '生成项目核心信息总结报告', status: 'pending' },
                { label: '生成项目理解描述报告', status: 'pending' },
                { label: '生成技术提示与选型分析报告', status: 'pending' },
                { label: '完成', status: 'pending' }
            ]
        };
    },
    computed: {
        adoptedCount() {
            return this.projectFiles.filter(f => f.adopted !== false).length;
        },
        // 按时间排序的已采纳文件（最新的在前）
        sortedAdoptedFiles() {
            const adopted = this.projectFiles.filter(f => f.adopted !== false);
            return adopted.sort((a, b) => {
                const timeA = new Date(a.lastModified || a.uploadTime || 0).getTime();
                const timeB = new Date(b.lastModified || b.uploadTime || 0).getTime();
                return timeB - timeA;
            });
        },
        // 合并内容的总字符数
        mergedAnalysisCharCount() {
            return this.sortedAdoptedFiles.reduce((total, file) => {
                return total + (file.analysisResult?.length || 0);
            }, 0);
        },
        // 有分析结果的文件数量
        filesWithAnalysis() {
            return this.sortedAdoptedFiles.filter(f => f.analysisResult && f.analysisResult.trim()).length;
        },
        // 将所有已采纳文档的分析内容合并成一个整体文本
        mergedAnalysisContent() {
            if (this.sortedAdoptedFiles.length === 0) return '';

            let merged = '';

            this.sortedAdoptedFiles.forEach((file, index) => {
                // 添加文档分隔标记
                if (index > 0) {
                    merged += '\n\n';
                    merged += '='.repeat(100);
                    merged += '\n\n';
                }

                // 添加文档标题
                merged += `【文档 ${index + 1}】${file.name}\n`;
                if (file.lastModified) {
                    merged += `修改时间：${this.formatDate(file.lastModified)}\n`;
                }
                merged += `文件大小：${this.formatFileSize(file.size)}\n`;
                merged += '-'.repeat(100);
                merged += '\n\n';

                // 添加分析内容
                if (file.analysisResult && file.analysisResult.trim()) {
                    merged += file.analysisResult;
                } else {
                    merged += '（该文档暂无分析结果）';
                }
            });

            return merged;
        }
    },
    mounted() {
        // 恢复历史结果（如果存在）
        this.restoreHistory();

        // 加载项目文件
        if (this.projectData?.files && this.projectData.files.length > 0) {
            console.log('加载项目文件，数量：', this.projectData.files.length);

            this.projectFiles = this.projectData.files.map(f => ({
                ...f, // 保留所有原始字段
                adopted: f.adopted !== false, // 默认采纳
                showAnalysis: false,
                editing: false,
                originalAnalysis: f.analysisResult || '',
                // 确保时间字段存在
                lastModified: f.lastModified || null,
                uploadTime: f.uploadTime || null
            }));

            console.log('项目文件加载完成：', this.projectFiles.map(f => ({
                name: f.name,
                hasAnalysis: !!f.analysisResult,
                adopted: f.adopted,
                lastModified: f.lastModified
            })));
        } else {
            console.warn('projectData中没有文件数据');
        }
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
            // 从projectData中获取需求分析的历史结果
            const requirementResult = this.projectData?.requirementAnalysis;
            if (requirementResult && requirementResult !== this.result) {
                this.result = requirementResult;
                this.parseContent(requirementResult);
                console.log('已恢复需求分析的历史记录');
            }
        },

        async startStage() {
            if (this.adoptedCount === 0) {
                alert('请至少采纳一个文档进行分析');
                return;
            }

            this.loading = true;
            try {
                // 过滤出已采纳的文件
                const adoptedFiles = this.projectFiles.filter(f => f.adopted !== false);

                console.log('=== 需求分析开始 ===');
                console.log('已采纳文档数量：', adoptedFiles.length);
                console.log('已采纳文档列表：');
                adoptedFiles.forEach((f, idx) => {
                    console.log(`  ${idx + 1}. ${f.name}`);
                    console.log(`     - 分析结果长度: ${f.analysisResult?.length || 0} 字符`);
                    console.log(`     - 最后修改: ${f.lastModified || '无'}`);
                });

                // 获取合并后的完整内容
                const mergedContent = this.mergedAnalysisContent;
                console.log('========================================');
                console.log('📊 数据完整性检查');
                console.log('========================================');
                console.log('✅ 合并内容总长度：', mergedContent.length, '字符');
                console.log('📋 前500字符预览：');
                console.log(mergedContent.substring(0, 500));
                console.log('--- 预览结束 ---');
                console.log('');
                console.log('🔍 关键确认：');
                console.log('  - mergedContent 是完整内容：', mergedContent.length, '字符');
                console.log('  - 将发送给后端的数据长度：', mergedContent.length, '字符');
                console.log('  - 后端将收到完整的 mergedAnalysisContent');
                console.log('========================================');
                console.log('');

                // 构建完整的文件分析数据，包含所有元数据
                const fileAnalyses = adoptedFiles.map(f => ({
                    name: f.name,
                    analysis: f.analysisResult || '',
                    lastModified: f.lastModified || null,
                    uploadTime: f.uploadTime || null,
                    size: f.size,
                    type: f.type
                }));

                const enhancedProjectData = {
                    ...this.projectData,
                    files: adoptedFiles,
                    fileAnalyses: fileAnalyses,
                    // 关键：添加合并后的完整内容
                    mergedAnalysisContent: mergedContent
                };

                console.log('========================================');
                console.log('🚀 准备发送给后端Agent');
                console.log('========================================');
                console.log('✅ enhancedProjectData.mergedAnalysisContent 长度：', enhancedProjectData.mergedAnalysisContent.length, '字符');
                console.log('✅ 后端Python Agent将收到完整内容');
                console.log('========================================');
                console.log('');

                // 保存完整内容到sessionStorage供调试
                sessionStorage.setItem('lastMergedContent', mergedContent);
                sessionStorage.setItem('lastMergedContentLength', mergedContent.toString());
                console.log('🔍 检查 executeStage 方法：', typeof this.executeStage);
                console.log('🔍 this.executeStage 是否存在：', !!this.executeStage);

                if (!this.executeStage) {
                    throw new Error('executeStage 方法未注入！');
                }

                const result = await this.executeStage(this.stageName, enhancedProjectData);
                this.result = result;

                // 保存原始结果用于调试
                localStorage.setItem('lastRequirementAnalysisResult', result);
                console.log('=== AI返回的原始结果 ===');
                console.log(result);
                console.log('=== 原始结果结束 ===');

                this.parseContent(result);

                console.log('=== 需求分析完成 ===');
            } catch (error) {
                console.error('需求分析失败：', error);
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

            const lines = text.split('\n');
            const items = [];
            let currentItem = '';

            for (let line of lines) {
                if (line.match(/^#{1,3}\s/)) {
                    if (currentItem.trim()) {
                        items.push({ text: currentItem.trim(), editing: false });
                    }
                    items.push({ text: line.trim(), editing: false, isTitle: true });
                    currentItem = '';
                } else if (line.match(/^\d+\.\s/)) {
                    if (currentItem.trim()) {
                        items.push({ text: currentItem.trim(), editing: false });
                    }
                    items.push({ text: line.trim(), editing: false });
                    currentItem = '';
                } else if (line.match(/^[-*]\s/)) {
                    if (currentItem.trim()) {
                        items.push({ text: currentItem.trim(), editing: false });
                    }
                    items.push({ text: line.trim(), editing: false });
                    currentItem = '';
                } else {
                    if (line.trim()) {
                        currentItem += (currentItem ? '\n' : '') + line;
                    } else if (currentItem.trim()) {
                        items.push({ text: currentItem.trim(), editing: false });
                        currentItem = '';
                    }
                }
            }

            if (currentItem.trim()) {
                items.push({ text: currentItem.trim(), editing: false });
            }

            this.contentItems = items.length > 0 ? items : [{ text: text, editing: false }];
        },

        rebuildContent() {
            return this.contentItems.map(item => item.text).join('\n\n');
        },

        toggleEditMode() {
            this.editMode = !this.editMode;
            if (this.editMode) {
                this.parseContent(this.result);
            }
        },

        editItem(index) {
            this.contentItems[index].editing = true;
        },

        cancelEdit(index) {
            this.contentItems[index].editing = false;
            this.parseContent(this.result);
        },

        confirmEdit(index) {
            this.contentItems[index].editing = false;
        },

        deleteItem(index) {
            if (confirm('确定要删除这个项目吗？')) {
                this.contentItems.splice(index, 1);
            }
        },

        addNewItem() {
            this.contentItems.push({
                text: '',
                editing: true
            });
        },

        saveEdits() {
            this.result = this.rebuildContent();
            this.editMode = false;
            alert('需求分析报告已更新！');
        },

        // 文档操作方法
        editFileAnalysis(index) {
            this.projectFiles[index].editing = true;
            this.projectFiles[index].showAnalysis = true;
        },

        saveFileAnalysis(index) {
            this.projectFiles[index].editing = false;
            this.projectFiles[index].analyzed = true;
            // 保存原始内容以便取消
            this.projectFiles[index].originalAnalysis = this.projectFiles[index].analysisResult;
        },

        cancelFileEdit(index) {
            this.projectFiles[index].editing = false;
            this.projectFiles[index].analysisResult = this.projectFiles[index].originalAnalysis;
            if (!this.projectFiles[index].analyzed) {
                this.projectFiles[index].showAnalysis = false;
            }
        },

        toggleAdopt(index) {
            this.projectFiles[index].adopted = this.projectFiles[index].adopted === false ? true : false;
        },

        toggleShowAnalysis(index) {
            this.projectFiles[index].showAnalysis = !this.projectFiles[index].showAnalysis;
        },

        adoptAllFiles() {
            this.projectFiles.forEach(f => f.adopted = true);
        },

        cancelAllFiles() {
            if (confirm('确定要取消采纳所有文档吗？')) {
                this.projectFiles.forEach(f => f.adopted = false);
            }
        },

        expandAllAnalyses() {
            this.projectFiles.forEach(f => {
                if (f.analysisResult) {
                    f.showAnalysis = true;
                }
            });
        },

        collapseAllAnalyses() {
            this.projectFiles.forEach(f => {
                f.showAnalysis = false;
            });
        },

        getFileIcon(type) {
            if (type.includes('pdf')) return 'fas fa-file-pdf text-red-500';
            if (type.includes('word') || type.includes('document')) return 'fas fa-file-word text-blue-500';
            if (type.includes('excel') || type.includes('sheet') || type.includes('spreadsheet')) return 'fas fa-file-excel text-green-500';
            if (type.includes('text') || type.includes('markdown')) return 'fas fa-file-alt text-gray-600';
            return 'fas fa-file text-gray-500';
        },

        formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
        },

        formatDate(dateString) {
            if (!dateString) return '';

            const date = new Date(dateString);
            const now = new Date();
            const diffTime = now - date;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 0) {
                const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
                if (diffHours === 0) {
                    const diffMinutes = Math.floor(diffTime / (1000 * 60));
                    return diffMinutes <= 0 ? '刚刚' : `${diffMinutes}分钟前`;
                }
                return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
            } else if (diffDays === 1) {
                return '昨天';
            } else if (diffDays < 7) {
                return `${diffDays}天前`;
            } else {
                return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
            }
        },

        handleNext() {
            console.log('✅ 需求分析完成，准备进入下一阶段');
            console.log('📊 [handleNext] this.result存在:', !!this.result);
            console.log('📊 [handleNext] this.result长度:', this.result?.length || 0);
            console.log('📊 [handleNext] this.stageName:', this.stageName);

            // 保存文档的采纳状态
            const updatedFiles = this.projectFiles.map(f => ({
                name: f.name,
                size: f.size,
                type: f.type,
                analysisResult: f.analysisResult || '',
                analyzed: f.analyzed,
                adopted: f.adopted,
                lastModified: f.lastModified,
                uploadTime: f.uploadTime
            }));

            // 准备发射的数据
            const emitData = {
                [this.stageName]: this.result,
                files: updatedFiles
            };

            console.log('📤 [handleNext] 准备发射的数据:', {
                keys: Object.keys(emitData),
                [this.stageName]: emitData[this.stageName] ? `存在 (${emitData[this.stageName].length} 字符)` : '不存在',
                filesCount: updatedFiles.length
            });

            // 直接发射事件，进入下一步（方案设计）
            console.log('📤 发射next事件，进入下一阶段');
            this.$emit('next', emitData);
        },

        // 新增：更新进度
        async updateProgress(progress, stepIndex, step, detail) {
            this.nextStageProgress = progress;
            this.nextStageStep = step;
            this.nextStageDetail = detail;

            // 更新步骤状态
            this.nextStageSteps.forEach((s, index) => {
                if (index < stepIndex - 1) {
                    s.status = 'completed';
                } else if (index === stepIndex - 1) {
                    s.status = 'active';
                } else {
                    s.status = 'pending';
                }
            });
        },

        // 新增：延迟工具方法
        async sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        },

        // 复制完整报告到剪贴板
        async copyReport() {
            try {
                await navigator.clipboard.writeText(this.result);
                alert('报告已复制到剪贴板');
            } catch (err) {
                console.error('复制失败:', err);
                // 降级方案：使用传统方法
                const textarea = document.createElement('textarea');
                textarea.value = this.result;
                document.body.appendChild(textarea);
                textarea.select();
                try {
                    document.execCommand('copy');
                    alert('报告已复制到剪贴板');
                } catch (e) {
                    alert('复制失败，请手动选择文本复制');
                }
                document.body.removeChild(textarea);
            }
        },

        // 下载完整报告为Markdown文件
        downloadReport() {
            // 创建Markdown文件内容
            const content = this.result;

            // 创建Blob对象
            const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });

            // 创建下载链接
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;

            // 生成文件名（包含项目名称和时间戳）
            const projectName = this.projectData?.name || '未命名项目';
            const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
            const filename = `需求分析报告_${projectName}_${timestamp}.md`;
            link.download = filename;

            // 触发下载
            document.body.appendChild(link);
            link.click();

            // 清理
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            console.log('报告已下载:', filename);
        },

        formatMarkdown(text) {
            if (!text) return '';
            // 使用marked库将Markdown转换为HTML
            if (typeof marked !== 'undefined') {
                try {
                    return marked.parse(text);
                } catch (e) {
                    console.error('Markdown解析失败:', e);
                    // 降级到简单的HTML转换
                    return this.simpleMarkdownToHtml(text);
                }
            } else {
                console.warn('marked库未加载，使用简单转换');
                return this.simpleMarkdownToHtml(text);
            }
        },

        // 简单的Markdown到HTML转换（降级方案）
        simpleMarkdownToHtml(text) {
            if (!text) return '';

            // 先将转义的换行符转换为真正的换行符
            let lines = text.replace(/\\n/g, '\n').split('\n');

            const result = [];

            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                const trimmedLine = line.trim();

                // 跳过空行
                if (!trimmedLine) {
                    continue;
                }

                // 处理标题
                if (trimmedLine.match(/^####\s/)) {
                    result.push('<h4>' + trimmedLine.substring(5).trim() + '</h4>');
                    continue;
                }
                if (trimmedLine.match(/^###\s/)) {
                    result.push('<h3>' + trimmedLine.substring(4).trim() + '</h3>');
                    continue;
                }
                if (trimmedLine.match(/^##\s/)) {
                    result.push('<h2>' + trimmedLine.substring(3).trim() + '</h2>');
                    continue;
                }
                if (trimmedLine.match(/^#\s/)) {
                    result.push('<h1>' + trimmedLine.substring(2).trim() + '</h1>');
                    continue;
                }

                // 处理列表项（- 或 数字.）
                const listMatch = trimmedLine.match(/^[-*]\s+(.*)/);
                const orderedMatch = trimmedLine.match(/^\d+\.\s+(.*)/);

                if (listMatch || orderedMatch) {
                    const content = (listMatch ? listMatch[1] : orderedMatch[1]).trim();

                    // 处理粗体
                    const processedContent = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

                    result.push('<ul><li>' + processedContent + '</li></ul>');
                    continue;
                }

                // 处理表格行
                if (trimmedLine.startsWith('|')) {
                    const cells = trimmedLine.split('|').filter(cell => cell.trim());
                    if (cells.length > 0) {
                        const cellHtml = cells.map(cell => '<td>' + cell.trim() + '</td>').join('');
                        result.push('<tr>' + cellHtml + '</tr>');
                    }
                    continue;
                }

                // 普通文本段落
                let paragraph = trimmedLine;
                paragraph = paragraph.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                paragraph = paragraph.replace(/\*(.*?)\*/g, '<em>$1</em>');
                paragraph = paragraph.replace(/`([^`]+)`/g, '<code>$1</code>');

                result.push('<p>' + paragraph + '</p>');
            }

            return result.join('\n');
        },

        // 切换合并内容的显示/隐藏
        toggleMergedView() {
            this.showMergedView = !this.showMergedView;
        },

        // 复制所有合并的分析内容
        copyMergedAnalysis() {
            const content = this.mergedAnalysisContent;
            if (!content || content.length === 0) {
                alert('暂无内容可复制');
                return;
            }

            // 添加元数据头部
            let contentToCopy = `================================================================================\n`;
            contentToCopy += `所有文档分析内容完整合并\n`;
            contentToCopy += `================================================================================\n`;
            contentToCopy += `生成时间：${new Date().toLocaleString('zh-CN')}\n`;
            contentToCopy += `文档总数：${this.adoptedCount} 个\n`;
            contentToCopy += `总字符数：${this.mergedAnalysisCharCount.toLocaleString()} 字\n`;
            contentToCopy += `================================================================================\n\n`;

            contentToCopy += content;

            // 复制到剪贴板
            navigator.clipboard.writeText(contentToCopy).then(() => {
                alert(`已复制所有文档的完整合并内容到剪贴板！\n\n包含 ${this.adoptedCount} 个文档，共 ${this.mergedAnalysisCharCount.toLocaleString()} 字。`);
            }).catch(err => {
                console.error('复制失败：', err);
                alert('复制失败，请手动选择内容复制。');
            });
        },
    }
};
