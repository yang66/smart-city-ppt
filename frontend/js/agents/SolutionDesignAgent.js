// ==================== 方案设计Agent ====================
// 负责5层架构设计和应用系统方案

/**
 * 方案设计Agent
 * 功能：生成5层架构设计、应用系统和技术建议
 */
class SolutionDesignAgent extends BaseAgent {
    constructor() {
        super('方案设计Agent', '生成5层架构设计和应用系统方案');
        console.log('✅ [SolutionDesignAgent] v2.0 已加载 - 修复了验证逻辑');
    }

    /**
     * 获取输入要求
     */
    getInputRequirements() {
        console.log('🔍 [SolutionDesignAgent] getInputRequirements 调用 - v2.0');
        console.log('  - requiredFields:', ['projectData']);
        console.log('  - optionalFields:', ['requirementAnalysis', 'projectUnderstandingReports']);
        return {
            requiredFields: ['projectData'],  // 只要求projectData，requirementAnalysis会在execute中从projectData提取
            optionalFields: ['requirementAnalysis', 'projectUnderstandingReports']
        };
    }

    /**
     * 执行方案设计
     */
    async execute(inputData, context = {}) {
        console.log('🔍 [SolutionDesignAgent] execute 被调用');
        console.log('  - inputData keys:', Object.keys(inputData));
        console.log('  - inputData.projectData存在:', !!inputData.projectData);
        console.log('  - inputData.requirementAnalysis存在:', !!inputData.requirementAnalysis);

        const { projectData, _logger } = inputData;
        const { progressCallback, rootInstance } = context;

        // 兼容两种数据格式：
        // 1. requirementAnalysis在顶层：{ requirementAnalysis: '...', projectData: {...} }
        // 2. requirementAnalysis在projectData内：{ projectData: { requirementAnalysis: '...', ... } }
        let requirementAnalysis = inputData.requirementAnalysis;
        if (!requirementAnalysis && projectData?.requirementAnalysis) {
            requirementAnalysis = projectData.requirementAnalysis;
        }

        // 如果还是没有，尝试使用mergedAnalysisContent
        if (!requirementAnalysis && projectData?.mergedAnalysisContent) {
            requirementAnalysis = projectData.mergedAnalysisContent;
        }

        console.log('  - 解构后 projectData:', !!projectData);
        console.log('  - 最终使用的 requirementAnalysis:', !!requirementAnalysis);

        this.log('info', '开始生成方案设计');

        // 记录数据流：接收需求分析结果
        if (_logger) {
            _logger.logDataFlow(
                '需求分析Agent',
                '方案设计Agent',
                'requirementAnalysis',
                { length: requirementAnalysis?.length || 0 }
            );
        }

        if (progressCallback) {
            progressCallback({
                step: 'designing',
                progress: 50,
                message: '设计5层架构',
                detail: '基于需求分析生成架构设计...'
            });
        }

        const prompt = this.buildDesignPrompt(requirementAnalysis, projectData);

        if (!rootInstance) {
            throw new Error('缺少rootInstance上下文，无法调用AI');
        }

        // 记录API调用前
        if (_logger) {
            _logger.logAPICall(
                '方案设计Agent',
                'AI模型调用',
                { promptLength: prompt.length },
                null
            );
        }

        const result = await rootInstance.callAI(prompt);

        // 记录API调用后
        if (_logger) {
            _logger.logAPICall(
                '方案设计Agent',
                'AI模型响应',
                null,
                { resultLength: result.length }
            );
        }

        if (progressCallback) {
            progressCallback({
                step: 'completed',
                progress: 100,
                message: '方案设计完成',
                detail: '5层架构设计已生成'
            });
        }

        // 记录数据流：输出方案设计
        if (_logger) {
            _logger.logDataFlow(
                '方案设计Agent',
                '系统',
                'solutionDesign',
                { length: result.length }
            );
        }

        this.log('success', '方案设计完成');

        return {
            solutionDesign: result,
            architecture: this.extractArchitecture(result)
        };
    }

    /**
     * 构建设计提示词
     */
    buildDesignPrompt(requirementAnalysis, projectData) {
        // 如果没有需求分析结果，使用默认描述
        const analysisContent = requirementAnalysis || '暂无详细需求分析结果，基于项目基本信息进行方案设计';

        return `作为智慧城市解决方案架构师，请基于以下信息设计完整的技术方案：

## 一、项目基本信息
- **项目名称**：${projectData.name || '智慧城市项目'}
- **场景类型**：${projectData.scenarioType || '智慧城市综合应用'}
- **预算范围**：${projectData.budget || '待定'}
- **项目周期**：${projectData.timeline || '待定'}

## 二、需求分析基础
${analysisContent}

## 三、方案设计要求

请按照以下结构输出完整的智慧城市技术方案（使用Markdown格式）：

=== 一、总体架构设计 ===

### 1.1 5层架构设计
请详细设计以下5层架构，每层需包含：
- **层次定位与职责**
- **核心组件清单**
- **技术实现方案**
- **数据流向说明**

#### 第1层：感知层（设备接入层）
- 传感器设备类型与选型
- 数据采集方案
- 边缘计算节点部署

#### 第2层：网络层（传输通信层）
- 网络拓扑结构
- 通信协议选择（5G/LoRa/NB-IoT等）
- 网络安全保障

#### 第3层：数据层（数据中台层）
- 数据存储架构
- 数据治理体系
- 数据标准规范
- 数据质量管理

#### 第4层：平台层（业务支撑层）
- 万物互联引擎设计
- 业务中台架构
- 能力开放平台
- API网关设计

#### 第5层：应用层（业务应用层）
- 核心应用系统清单
- 用户界面设计
- 移动端应用

=== 二、万物互联引擎设计 ===

### 2.1 IoT平台架构
- 设备管理能力（注册、认证、监控）
- 数据采集与处理
- 规则引擎设计
- 设备数字孪生

### 2.2 边缘计算
- 边缘节点部署方案
- 边缘-云端协同
- 本地数据处理能力

=== 三、数据中台设计 ===

### 3.1 数据治理体系
- 数据标准规范
- 元数据管理
- 数据质量管理
- 数据生命周期管理

### 3.2 数据服务能力
- 数据API服务
- 数据共享交换
- 数据可视化
- 数据分析能力

=== 四、核心应用系统设计 ===

基于【${projectData.scenarioType || '智慧城市'}】场景，设计以下应用系统：

### 4.1 应用系统清单
列出5-8个核心应用系统，每个系统包含：
- 系统名称
- 核心功能模块（3-5个）
- 技术实现方案
- 与其他系统的交互关系

### 4.2 典型业务流程
选择1-2个典型业务场景，详细描述：
- 业务流程图
- 涉及的系统与组件
- 数据流向

=== 五、技术选型建议 ===

### 5.1 技术架构选型
- **后端技术栈**：推荐技术栈及理由
- **前端技术栈**：Web/移动端技术选型
- **数据库选型**：关系型/时序型/图数据库等
- **中间件选型**：消息队列、缓存、搜索引擎等

### 5.2 部署架构
- 云平台选型（公有云/私有云/混合云）
- 容器化方案（Docker/K8s）
- 高可用设计
- 灾备方案

### 5.3 安全体系
- 网络安全
- 数据安全
- 应用安全
- 身份认证与授权

=== 六、非功能性需求 ===

### 6.1 性能指标
- 并发用户数
- 响应时间要求
- 数据处理能力

### 6.2 可扩展性
- 横向扩展能力
- 模块化设计

### 6.3 可运维性
- 监控体系
- 告警机制
- 日志管理

---

**输出要求**：
1. 使用标准的Markdown格式
2. 每个章节内容详实，具备可落地性
3. 使用表格对比技术选型
4. 添加架构图说明（文字描述）
5. 确保方案的完整性和专业性`;
    }

    /**
     * 提取架构信息
     */
    extractArchitecture(solutionDesign) {
        return {
            layers: ['感知层', '网络层', '数据层', '平台层', '应用层'],
            iotPlatform: '物联网平台',
            dataPlatform: '数据中台',
            applications: []
        };
    }
}

// 导出Agent类（浏览器和Node.js环境）
if (typeof window !== 'undefined') {
    window.SolutionDesignAgent = SolutionDesignAgent;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SolutionDesignAgent;
}
