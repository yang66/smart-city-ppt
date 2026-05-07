/**
 * Knowledge Base for Smart City Solution Design
 * Contains core technology descriptions, scenario types, and writing standards
 */

window.KnowledgeBase = {
    WanwulianEngine: {
        fullDescription: `万物互联引擎是公司自主研发的智能物联网平台，旨在解决智慧城市和园区场景中的设备统一接入、数据融合和可视化决策问题。

四大核心组件：

1. IoT统一接入平台
   - 多协议支持：MQTT、CoAP、HTTP、TCP/UDP等
   - 兼容主流设备厂商：海康威视、大华、华为等
   - 全设备生命周期管理：注册、认证、监控、维护
   - 边缘计算能力：支持数据预处理和边缘推理

   价值主张：
   - 统一设备管理降低运维成本30%+
   - 快速集成新设备和协议
   - 厂商无关架构避免厂商锁定

2. 数据中台
   - 数据汇聚：实时采集设备数据和业务数据
   - 数据治理：数据清洗、标准化、质量监控
   - 数据分析：实时分析、离线分析、AI分析
   - 数据服务：API接口、数据订阅、数据可视化

   价值主张：
   - 打破系统间数据孤岛
   - 实时数据支撑决策
   - 为AI应用提供高质量数据基础

3. 业务中台
   - 统一流程引擎：可视化流程编排、规则引擎
   - 统一服务编排：微服务架构、服务治理
   - 统一业务规则：规则配置、动态调整

   价值主张：
   - 快速定制业务流程
   - 可复用的服务组件
   - 灵活适应业务变化

4. IOC可视化平台
   - BIM/CIM三维模型：建筑/城市三维可视化
   - 实时数据展示：设备状态、业务数据、告警信息
   - 智能决策支持：数据分析、预测预警、辅助决策
   - 多端展示：大屏、PC、移动端

   价值主张：
   - 直观可视化运行态势
   - 数据驱动决策支持
   - 场景适配可视化（城市用CIM L4，园区用BIM L3等）

核心优势：
1. 统一设备管理：通过集中管理降低运维成本30%+
2. 实时数据汇聚：支持实时决策的数据融合
3. 三维可视化：用BIM/CIM直观展示运行状态
4. 模块化架构：灵活按需扩展`,

        components: {
            iotPlatform: `IoT统一接入平台：支持MQTT、CoAP、HTTP等多协议接入，兼容海康威视、大华、华为等主流厂商设备，实现设备全生命周期管理和边缘计算能力。统一设备管理降低运维成本30%+，快速集成新设备和协议，厂商无关架构避免厂商锁定。`,

            dataPlatform: `数据中台：实现设备数据和业务数据的实时汇聚、清洗、标准化，提供高质量数据服务，支撑智能分析和决策支持。打破系统间数据孤岛，实时数据支撑决策，为AI应用提供高质量数据基础。`,

            businessPlatform: `业务中台：提供统一流程引擎和服务编排能力，支持业务流程的灵活配置和快速调整。快速定制业务流程，可复用的服务组件，灵活适应业务变化。`,

            iocPlatform: `IOC可视化平台：通过BIM/CIM三维模型直观展示系统运行态势，支持大屏、PC、移动端多端展示。直观可视化运行态势，数据驱动决策支持，场景适配可视化（城市用CIM L4，园区用BIM L3等）。`
        },

        techRecommendations: {
            "智慧城市一网统管": "CIM L4 + 大数据平台 + AI分析",
            "智慧园区": "BIM L3 + IoT平台 + 移动APP",
            "商业综合体": "BIM L3 + 客流热力 + 数据分析",
            "智慧后勤": "数据大屏 + 业务流程引擎",
            "智慧物业": "轻量BIM + 移动APP + 报修服务",
            "智慧社区": "轻量BIM L2 + 便民服务终端",
            "智慧农业": "GIS + LoRa/NB-IoT + 视频监控",
            "智慧医疗": "BIM + 病房视图 + 5G/Wi-Fi 6 + 医疗专网"
        }
    },

    ScenarioTypes: {
        "智慧城市一网统管": {
            scale: "城市级治理",
            deviceCount: "100,000+",
            visualization: "CIM L4",
            keywords: ["城市治理", "一网统管", "应急指挥", "跨部门协同", "CIM", "IOC"],
            features: [
                "城市级数据融合",
                "多部门协同",
                "应急指挥中心",
                "城市运行中心",
                "综合城市管理驾驶舱"
            ],
            systems: ["城市运行管理中心", "应急指挥系统", "城市大数据平台", "智慧交通系统", "智慧安防系统"]
        },

        "智慧园区": {
            scale: "园区级",
            deviceCount: "1,000-5,000",
            visualization: "BIM L3",
            keywords: ["园区", "产业园", "办公园区", "BIM", "安防", "能耗"],
            features: [
                "产业园区或办公园区管理",
                "安防监控",
                "能耗管理",
                "停车管理",
                "物业管理",
                "企业服务"
            ],
            systems: ["智慧安防系统", "智慧能耗系统", "智慧停车系统", "物业管理系统", "企业服务平台"]
        },

        "商业综合体": {
            scale: "商业综合体级",
            deviceCount: "3,000-8,000",
            visualization: "BIM L3 + 客流热力",
            keywords: ["商业综合体", "购物中心", "商场", "商户", "客流", "停车", "营销"],
            features: [
                "购物中心或商业综合体",
                "客流分析",
                "商户管理",
                "营销分析",
                "停车优化",
                "多租户零售管理"
            ],
            systems: ["客流分析系统", "商户管理系统", "智慧停车系统", "营销分析平台", "会员管理系统"]
        },

        "智慧后勤": {
            scale: "机构级",
            deviceCount: "500-2,000",
            visualization: "数据大屏",
            keywords: ["后勤", "医院后勤", "学校后勤", "监管", "资产管理", "采购", "餐饮", "车辆"],
            features: [
                "资产管理和监控",
                "采购监管",
                "餐饮管理",
                "车辆管理",
                "人员监管",
                "流程标准化"
            ],
            systems: ["资产管理系统", "采购监管系统", "餐饮管理系统", "车辆管理系统", "人员监管系统"]
        },

        "智慧物业": {
            scale: "物业/社区级",
            deviceCount: "500-3,000",
            visualization: "轻量BIM + APP",
            keywords: ["物业", "小区", "写字楼", "报修", "投诉", "停车管理", "物业费", "业主"],
            features: [
                "物业管理",
                "租户/业主服务APP",
                "报修处理",
                "投诉管理",
                "停车费管理",
                "物业费收缴"
            ],
            systems: ["物业管理系统", "报修服务系统", "投诉处理系统", "停车管理系统", "缴费管理系统"]
        },

        "智慧社区": {
            scale: "社区级",
            deviceCount: "100-2,000",
            visualization: "轻量BIM L2",
            keywords: ["社区", "居委会", "便民服务", "养老", "托幼", "垃圾分类"],
            features: [
                "社区安防",
                "居民便民服务",
                "养老服务",
                "托幼服务",
                "垃圾管理",
                "社区治理"
            ],
            systems: ["社区安防系统", "便民服务平台", "养老服务平台", "垃圾分类系统", "社区治理系统"]
        },

        "智慧农业": {
            scale: "农场级",
            deviceCount: "1,000-10,000",
            visualization: "GIS + 视频监控",
            keywords: ["农业", "农场", "种植", "养殖", "灌溉", "施肥", "溯源", "农机", "LoRa", "NB-IoT"],
            features: [
                "农业物联网监控",
                "智能灌溉",
                "智能施肥",
                "产品溯源",
                "农业电商",
                "农机管理",
                "低功耗广域网（LoRa/NB-IoT）"
            ],
            systems: ["农业物联网监控系统", "智能灌溉系统", "智能施肥系统", "溯源管理系统", "农机管理系统"],
            special: "设备分布式部署（非集中）"
        },

        "智慧医疗": {
            scale: "医院级",
            deviceCount: "5,000-20,000",
            visualization: "BIM + 病房视图",
            keywords: ["医院", "医疗", "门诊", "病房", "护理", "挂号", "诊疗", "医生", "护士", "医疗专网"],
            features: [
                "智慧门诊",
                "智慧病房管理",
                "护理管理",
                "医院运营管理",
                "医疗设备集成",
                "5G/Wi-Fi 6/医疗专网"
            ],
            systems: ["智慧门诊系统", "智慧病房系统", "护理管理系统", "医院运营管理平台", "医疗设备集成平台"]
        }
    },

    WritingStandards: {
        sourceAnnotations: {
            userSpecific: {
                tag: "【手工输入/资料专属】",
                description: "用于用户手工输入、提供的文档（PDF/Excel/CAD）、解决方案、录音等",
                rule: "段落级标注：根据客户提供的XX文档【手工输入/资料专属】，本项目..."
            },
            industryStandard: {
                tag: "【行业通用规范】",
                description: "用于行业标准实践、通用技术栈、法规要求、典型实施方式",
                rule: "要点级标注：告警响应时间从5分钟缩短至30秒【行业通用规范】"
            },
            demandAnalysis: {
                tag: "【需求分析】",
                description: "用于来自需求分析结果的内容"
            },
            solutionStrategy: {
                tag: "【方案对策】",
                description: "用于用户提供的方案解决对策"
            }
        },

        techClassification: {
            scenarioSpecific: "【贴合场景需求】",
            industryGeneric: "【行业通用适配】"
        },

        coreTechIntegration: {
            tag: "【核心技术融合点】",
            format: `【核心技术融合点】万物互联引擎-XX组件

在XX系统中，通过XX组件实现XX功能。
- 集成位置：XX系统的XX层
- 集成方式：XX API/数据管道/事件总线
- 核心价值：XX（效率提升/成本降低/体验改善的具体数据）`
        },

        structureRequirements: {
            mainPoint: "观点前置：章节开头先陈述主要观点",
            arguments: "3-5个主要论点（最多6个），每个≤50字",
            supportingPoints: "每个主要论点1-3个支撑点，每个≤30字",
            contentTypes: ["解决思路", "实现效果", "功能特性", "技术逻辑", "解决的痛点"]
        },

        languageStyles: {
            government: {
                style: "专业、正式、权威",
                tone: "客观、数据驱动",
                vocabulary: ["治理", "协同", "统筹", "提升", "优化"]
            },
            publicService: {
                style: "通俗、亲民",
                tone: "服务导向、以人为本",
                vocabulary: ["便民", "服务", "改善", "提升", "便捷"]
            },
            business: {
                style: "专业、注重效率",
                tone: "效益导向、ROI意识",
                vocabulary: ["效率", "成本", "收益", "优化", "管理"]
            }
        }
    },

    // Helper method to get scenario type info
    getScenarioTypeInfo: function(scenarioType) {
        return this.ScenarioTypes[scenarioType] || this.ScenarioTypes["智慧园区"]; // Default to 智慧园区
    },

    // Helper method to get tech recommendation
    getTechRecommendation: function(scenarioType) {
        return this.WanwulianEngine.techRecommendations[scenarioType] || "BIM L3 + IoT平台 + 移动APP";
    },

    // Helper method to get language style
    getLanguageStyle: function(scenarioType) {
        if (scenarioType === "智慧城市一网统管") {
            return this.WritingStandards.languageStyles.government;
        } else if (["智慧社区", "智慧农业"].includes(scenarioType)) {
            return this.WritingStandards.languageStyles.publicService;
        } else {
            return this.WritingStandards.languageStyles.business;
        }
    }
};

console.log('Knowledge Base loaded successfully');
