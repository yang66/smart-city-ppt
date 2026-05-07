# 方案设计页面改进实施说明

## 实施日期
2026-01-27

## 实施目标
重新设计方案设计页面，在需求分析步骤点击"确认并继续"后，能够调用 AI 生成包含五层架构、万物互联引擎集成等核心内容的完整方案设计。

---

## 实施方案

采用**方案A：嵌入知识库到前端**，将参考文件内容直接嵌入前端 Web 应用。

---

## 实施内容

### 1. 新增文件

#### `D:\SmartCityProject\frontend\js\knowledge-base.js`

**功能**：前端知识库，提供万物互联引擎、场景类型、写作规范的完整描述

**内容结构**：
```javascript
window.KnowledgeBase = {
    // 万物互联引擎完整描述
    WanwulianEngine: {
        fullDescription: "...",
        components: {
            iotPlatform: "...",
            dataPlatform: "...",
            businessPlatform: "...",
            iocPlatform: "..."
        },
        techRecommendations: { ... }
    },

    // 8种场景类型定义
    ScenarioTypes: {
        "智慧城市一网统管": { scale, deviceCount, visualization, features, systems },
        "智慧园区": { ... },
        "商业综合体": { ... },
        "智慧后勤": { ... },
        "智慧物业": { ... },
        "智慧社区": { ... },
        "智慧农业": { ... },
        "智慧医疗": { ... }
    },

    // 写作规范
    WritingStandards: {
        sourceAnnotations: { ... },
        techClassification: { ... },
        coreTechIntegration: { ... },
        structureRequirements: { ... },
        languageStyles: { ... }
    },

    // 辅助方法
    getScenarioTypeInfo(scenarioType),
    getTechRecommendation(scenarioType),
    getLanguageStyle(scenarioType)
};
```

**数据来源**：
- `TestAgent/skills/smart-city-proposal-generator/references/wanwulian-engine.md`
- `TestAgent/skills/smart-city-proposal-generator/references/scenario-types.md`
- `TestAgent/skills/smart-city-proposal-generator/references/writing-standards.md`

---

### 2. 修改文件

#### `D:\SmartCityProject\frontend\index.html`

**修改位置**：第333行

**修改内容**：
```html
<script src="js/knowledge-base.js"></script>
<script src="js/app.js"></script>
```

**作用**：在 app.js 之前加载知识库

---

#### `D:\SmartCityProject\frontend\js\app.js`

**修改位置1**：`buildSolutionDesignPrompt` 方法（第1770-2255行）

**增强内容**：

1. **从知识库获取场景信息**：
```javascript
const scenarioInfo = window.KnowledgeBase.getScenarioTypeInfo(scenarioType);
const techRec = window.KnowledgeBase.getTechRecommendation(scenarioType);
const languageStyle = window.KnowledgeBase.getLanguageStyle(scenarioType);
const wanwulianEngine = window.KnowledgeBase.WanwulianEngine.fullDescription;
```

2. **注入到 Prompt 中**：
- 项目基本信息增加：场景规模、设备数量预估、推荐可视化
- 场景特征参考：典型特征、推荐系统、推荐技术栈、语言风格
- 五层架构每层都有详细的设计要求和示例
- 平台层注入万物互联引擎完整描述和四大组件详细说明
- 核心应用系统设计增加5个系统模板，每个系统包含：
  - 【系统概述】模板
  - 【核心功能】5个功能点模板
  - 【核心技术融合点】详细模板（集成位置、集成方式、核心价值）
  - 【技术选型】模板
  - 【信息来源】标注要求

3. **Prompt 输出示例**：
```
## 项目基本信息
项目名称：XX智慧园区
场景类型：智慧园区
场景规模：园区级
设备数量预估：1,000-5,000
推荐可视化：BIM L3
...

**场景特征参考**（来自知识库）：
- 典型特征：产业园区或办公园区管理、安防监控、能耗管理
- 推荐系统：智慧安防系统、智慧能耗系统、智慧停车系统、物业管理系统、企业服务平台
- 推荐技术栈：BIM L3 + IoT平台 + 移动APP
- 语言风格：专业，效益导向，关键词：效率、成本、管理

## 平台层（万物互联引擎）
【核心技术融合点】万物互联引擎整体架构

万物互联引擎是公司自主研发的智能物联网平台，旨在解决智慧城市和园区场景中的设备统一接入、数据融合和可视化决策问题。

四大核心组件：

1. IoT统一接入平台
   - 多协议支持：MQTT、CoAP、HTTP、TCP/UDP等
   - 兼容主流设备厂商：海康威视、大华、华为等
   - 全设备生命周期管理：注册、认证、监控、维护
   - 边缘计算能力：支持数据预处理和边缘推理

【核心技术融合点】IoT统一接入平台在本项目中的集成
- 集成位置：感知层设备的统一接入层
- 集成方式：设备侧SDK + 平台侧设备管理服务
- 核心价值：统一接入降低多厂商集成复杂度，设备管理效率提升50%，运维成本降低30%
...
```

**修改位置2**：`stage-solution-design` 组件 methods（第2702-2912行）

**新增方法**：

1. **parseArchitecture(content)** - 解析五层架构
```javascript
parseArchitecture(content) {
    // 从生成内容中提取五层架构
    // 返回：[{ name: '感知层', content: '...', collapsed: false }, ...]
}
```

2. **parseSystems(content)** - 解析核心应用系统
```javascript
parseSystems(content) {
    // 从生成内容中提取核心应用系统
    // 返回：[{ name: '智慧安防系统', content: '...', techFusion: '...', collapsed: false }, ...]
}
```

3. **parseTechSelection(content)** - 解析技术选型
```javascript
parseTechSelection(content) {
    // 区分【贴合场景需求】和【行业通用适配】
    // 返回：{ scenarioSpecific: [...], industryGeneric: [...] }
}
```

4. **validateSolution(content)** - 验证方案完整性
```javascript
validateSolution(content) {
    // 检查15项内容完整性
    // 返回：{ valid, checks, missing, score }
}
```

5. **getValidationColor(score)** - 获取验证状态颜色
```javascript
getValidationColor(score) {
    if (score >= 90) return 'green';
    if (score >= 70) return 'yellow';
    return 'red';
}
```

---

## 预期效果

### 用户使用流程

1. **需求分析完成** → 用户点击"确认并继续"
2. **进入方案设计页面** → 显示两份需求分析报告（可折叠参考）
3. **点击"开始设计"** → 系统使用增强后的Prompt调用AI生成方案
4. **生成完成** → 显示完整的方案设计文档
5. **预览/编辑** → 用户可以预览或编辑生成的内容
6. **验证完整性** → 系统自动验证方案完整性并给出评分
7. **确认并继续** → 进入下一步骤

### 生成内容质量

生成的方案设计必须包含：

✅ **五层架构**
- 感知层：设备类型、数量、部署策略
- 网络层：网络类型（5G/LoRa/NB-IoT等）、覆盖范围
- 平台层：万物互联引擎四大组件完整描述
- 应用层：3-5个核心应用系统
- 展示层：可视化类型（CIM/BIM/GIS/数据大屏）

✅ **万物互联引擎集成**
- IoT统一接入平台详细描述 + 【核心技术融合点】
- 数据中台详细描述 + 【核心技术融合点】
- 业务中台详细描述 + 【核心技术融合点】
- IOC可视化平台详细描述 + 【核心技术融合点】

✅ **场景适配**
- 根据场景类型推荐对应的应用系统
- 技术选型区分【贴合场景需求】和【行业通用适配】
- 考虑场景的规模、设备数量、可视化级别

✅ **信息来源标注**
- 【方案对策】用户提供的方案解决对策
- 【需求分析】来自需求分析结果
- 【资料专属】来自上传文档
- 【行业通用规范】行业标准做法

✅ **连贯性**
- 基于需求分析结果设计
- 解决需求分析中识别的痛点
- 核心系统对应需求分析中的核心需求

---

## 验证测试

### 测试步骤

1. **知识库加载测试**
```javascript
// 浏览器控制台
console.log(window.KnowledgeBase);
// 验证：WanwulianEngine、ScenarioTypes、WritingStandards 三个对象都存在
```

2. **场景类型测试**
- 测试8种场景类型
- 验证每种场景生成对应的应用系统
- 验证技术选型符合场景特征

3. **内容完整性测试**
```javascript
// 生成方案后在控制台
const validation = component.validateSolution(result);
console.log(validation);
// 验证：score >= 90, valid = true
```

4. **数据流转测试**
- 从需求分析 → 方案设计
- 验证需求分析结果正确传递
- 验证方案设计结果正确保存

### 验证清单

- [ ] 知识库文件正确加载
- [ ] 8种场景类型信息完整
- [ ] Prompt 包含万物互联引擎完整描述
- [ ] Prompt 包含场景特征参考
- [ ] 生成的方案包含五层架构
- [ ] 生成的方案包含万物互联引擎四大组件
- [ ] 每个应用系统有【核心技术融合点】
- [ ] 每个应用系统有信息来源标注
- [ ] 验证功能正常工作
- [ ] 编辑功能正常工作

---

## 后续优化方向

### P2 增强功能（可选）

1. **结构化内容展示**
   - 五层架构折叠面板展示
   - 核心应用系统卡片展示
   - 技术选型表格展示

2. **重新生成特定部分**
   - 单独重新生成某个应用系统
   - 单独重新生成某层架构

3. **导出功能增强**
   - 导出为 Word
   - 导出为 PDF
   - 导出为 Markdown 文件

4. **版本对比**
   - 支持方案设计版本对比
   - 支持方案设计历史记录

---

## 关键文件清单

### 新建文件
- `D:\SmartCityProject\frontend\js\knowledge-base.js` (约400行)

### 修改文件
- `D:\SmartCityProject\frontend\index.html` (添加1行)
- `D:\SmartCityProject\frontend\js\app.js` (增强 buildSolutionDesignPrompt 方法约500行，新增5个解析方法约200行)

### 参考文件
- `TestAgent/skills/smart-city-proposal-generator/references/wanwulian-engine.md`
- `TestAgent/skills/smart-city-proposal-generator/references/scenario-types.md`
- `TestAgent/skills/smart-city-proposal-generator/references/writing-standards.md`

---

## 技术要点

### 1. 知识库设计
- 使用全局变量 `window.KnowledgeBase` 存储
- 提供辅助方法便于访问
- 数据结构化，便于扩展

### 2. Prompt 增强
- 动态注入场景特征
- 注入完整技术描述
- 提供详细模板和示例

### 3. 内容解析
- 使用正则表达式提取结构化内容
- 支持多种格式变体
- 容错处理

### 4. 验证机制
- 15项检查点
- 评分系统（0-100分）
- 缺失项提示

---

## 问题排查

### 知识库未加载
**现象**：控制台报错 `Cannot read property 'getScenarioTypeInfo' of undefined`
**解决**：检查 index.html 中 script 标签顺序，knowledge-base.js 必须在 app.js 之前

### 生成内容不完整
**现象**：验证评分 < 90
**解决**：
1. 检查 Prompt 是否正确注入知识库内容
2. 检查 AI 模型是否支持长 Prompt
3. 调整 Prompt 模板，强调必须包含的内容

### 解析失败
**现象**：parseArchitecture 或 parseSystems 返回空数组
**解决**：
1. 检查生成内容的格式是否符合预期
2. 调整正则表达式匹配模式
3. 添加更多格式变体支持

---

## 版本信息

- **实施版本**：v1.0
- **实施日期**：2026-01-27
- **实施人员**：Claude Code
- **测试状态**：待测试

---

## 附录：示例输出

### 生成的方案设计示例

```markdown
# 方案设计

## 总体架构设计

### 五层架构

#### 1. 感知层

**设计原则**：根据需求分析中的业务范围和数据采集需求设计

【核心设备类型】
- 视频监控摄像头：200台，部署在园区出入口、主干道、重点区域
- 温湿度传感器：50个，部署在机房、仓库等重要场所
- 智能电表：100块，覆盖所有配电箱

【数据采集点布局策略】
- 关键区域布点策略：重点区域100%覆盖
- 传感器部署密度：每50平方米一个传感器
- 数据采集频率设置：实时采集（每分钟）

【设备接入方式】
- 接入协议：MQTT/CoAP/HTTP
- 接入网关配置：边缘网关10台
- 边缘节点部署：每栋楼部署1个边缘节点

【信息来源】【行业通用规范/资料专属】

#### 2. 网络层
#### 3. 平台层（万物互联引擎）
#### 4. 应用层
#### 5. 展示层

## 核心应用系统设计

### 系统一：智慧安防系统

【系统概述】
本系统旨在解决需求分析中识别的"安防监控分散、告警响应慢"痛点，
通过AI视频分析和智能告警联动，实现园区安全态势全面感知和智能预警。
基于万物互联引擎构建，整合200路视频流和100个报警设备，提供7×24小时安全监控。

【核心功能】
1. **视频监控智能化**：接入200路高清摄像头，实现AI识别（人脸、车辆、行为异常），告警准确率达95%【贴合场景需求】
2. **门禁管理统一化**：统一接入10个门禁点，支持人脸、二维码、IC卡多种通行方式【资料专属】
3. **告警联动自动化**：告警事件触发自动应急预案，联动门禁、广播、监控，响应时间从5分钟缩短至30秒【行业通用规范】
4. **安防态势可视化**：在IOC大屏实时展示安防状态，支持热力图分析【核心技术融合点】
5. **历史数据回溯**：支持30天视频存储和快速检索，定位效率提升80%【行业通用规范】

【核心技术融合点】万物互联引擎-IoT统一接入平台
- 集成位置：安防系统的设备接入层
- 集成方式：通过MQTT协议接入摄像头、门禁、报警器
- 核心价值：
  - 设备统一管理，运维成本降低30%
  - 实时监控，告警响应速度提升50%

【信息来源】【贴合场景需求/资料专属/行业通用规范】

### 系统二：智慧能耗系统
### 系统三：智慧停车系统
...

## 技术选型建议

### 核心技术栈

1. **万物互联引擎（BIM L3 + IoT平台 + 移动APP）**【贴合场景需求】
   - 推荐理由：公司核心技术产品，深度适配智慧园区场景需求
   - 适用场景：园区级的设备统一接入、数据融合分析、业务流程编排

2. **大数据与AI分析**【行业通用适配】
   - 推荐理由：提供智能分析和预测能力
   - 适用场景：数据分析、智能预警、预测性维护
...
```

---

**文档结束**
