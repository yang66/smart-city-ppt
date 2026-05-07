#!/usr/bin/env python3
"""
上下文管理器
功能：为不同Agent构建优化的上下文，根据模型能力动态适配
"""

import json
import os
import sys
from typing import Dict, Any, Optional


class ContextManager:
    """上下文管理器 - 智能管理Agent之间的数据传递，支持动态适配模型能力"""

    # 不同模型的上下文窗口配置（单位：字符数）
    # 注意：这是保守估计，1 token ≈ 2-3 个中文字符
    MODEL_CONTEXT_CONFIG = {
        # GLM 系列（智谱AI）
        'glm-4.7': {'max_tokens': 200000, 'max_output': 128000, 'context_chars': 500000},
        'glm-4-flash': {'max_tokens': 128000, 'max_output': 128000, 'context_chars': 300000},
        'glm-4-plus': {'max_tokens': 128000, 'max_output': 128000, 'context_chars': 300000},
        'glm-4': {'max_tokens': 128000, 'max_output': 128000, 'context_chars': 300000},
        'glm-3-turbo': {'max_tokens': 128000, 'max_output': 128000, 'context_chars': 300000},

        # Claude 系列（Anthropic）
        'claude-3-5-sonnet-20241022': {'max_tokens': 200000, 'max_output': 8192, 'context_chars': 400000},
        'claude-3-5-sonnet-20250514': {'max_tokens': 200000, 'max_output': 8192, 'context_chars': 400000},
        'claude-3-opus-20240229': {'max_tokens': 200000, 'max_output': 4096, 'context_chars': 400000},
        'claude-3-haiku-20240307': {'max_tokens': 200000, 'max_output': 4096, 'context_chars': 400000},

        # GPT 系列（OpenAI）
        'gpt-4o': {'max_tokens': 128000, 'max_output': 16384, 'context_chars': 300000},
        'gpt-4o-mini': {'max_tokens': 128000, 'max_output': 16384, 'context_chars': 300000},
        'gpt-4-turbo': {'max_tokens': 128000, 'max_output': 4096, 'context_chars': 300000},
        'gpt-3.5-turbo': {'max_tokens': 16385, 'max_output': 4096, 'context_chars': 40000},

        # DeepSeek 系列
        'deepseek-chat': {'max_tokens': 128000, 'max_output': 8192, 'context_chars': 300000},
        'deepseek-coder': {'max_tokens': 128000, 'max_output': 8192, 'context_chars': 300000},
    }

    # 默认配置（用于未知模型）
    DEFAULT_CONFIG = {'max_tokens': 32000, 'max_output': 4096, 'context_chars': 80000}

    def __init__(self, model_name: Optional[str] = None, custom_limits: Optional[Dict[str, int]] = None):
        """
        初始化上下文管理器

        Args:
            model_name: 模型名称，用于自动适配上下文限制
            custom_limits: 自定义限制，会覆盖模型默认配置
                格式: {'requirement_analysis': 50000, 'solution_design': 30000, ...}
        """
        self.model_name = model_name or os.getenv('AI_MODEL', 'glm-4-flash')
        self.model_config = self._get_model_config(self.model_name)
        self.custom_limits = custom_limits or {}

        # 打印模型配置信息（输出到stderr，避免污染JSON）
        print(f"[上下文管理器] 模型配置:", file=sys.stderr)
        print(f"  - 模型: {self.model_name}", file=sys.stderr)
        print(f"  - 上下文窗口: {self.model_config['max_tokens']:,} tokens", file=sys.stderr)
        print(f"  - 最大输出: {self.model_config['max_output']:,} tokens", file=sys.stderr)
        print(f"  - 建议字符限制: {self.model_config['context_chars']:,} 字符", file=sys.stderr)

    def _get_model_config(self, model_name: str) -> Dict[str, int]:
        """获取指定模型的配置"""
        # 尝试精确匹配
        if model_name in self.MODEL_CONTEXT_CONFIG:
            return self.MODEL_CONTEXT_CONFIG[model_name]

        # 尝试前缀匹配（例如 glm-4.7-xxx 匹配 glm-4.7）
        for known_model, config in self.MODEL_CONTEXT_CONFIG.items():
            if model_name.startswith(known_model):
                return config

        # 使用默认配置
        print(f"[上下文管理器] 警告: 未知模型 {model_name}，使用默认配置", file=sys.stderr)
        return self.DEFAULT_CONFIG.copy()

    def get_agent_limit(self, agent_name: str) -> int:
        """
        获取特定Agent的上下文长度限制

        根据模型能力动态计算限制，同时保留分级摘要的思路

        Args:
            agent_name: Agent名称

        Returns:
            字符数限制
        """
        # 如果有自定义限制，优先使用
        if agent_name in self.custom_limits:
            return self.custom_limits[agent_name]

        # 基础字符限制（基于模型能力）
        base_limit = self.model_config['context_chars']

        # 根据Agent类型分配不同的上下文配额
        # 采用渐进式分配：越靠后的Agent需要的历史信息越少
        agent_ratios = {
            'requirement_analysis': 1.0,      # 100% - 第一个Agent，需要全部文档
            'solution_design': 0.6,           # 60%  - 只需要需求摘要
            'outline_generation': 0.4,        # 40%  - 只需要方案架构
            'detail_writing': 0.5,            # 50%  - 需要方案+大纲
            'ppt_generation': 0.4,            # 40%  - 只需要最终方案
        }

        ratio = agent_ratios.get(agent_name, 0.5)
        limit = int(base_limit * ratio)

        # 确保至少有10000字符
        return max(limit, 10000)

    def build_context_for_agent(self, agent_name: str, project_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        为特定Agent构建优化的上下文

        Args:
            agent_name: Agent名称
            project_data: 项目数据

        Returns:
            优化后的上下文字典
        """
        # 获取该Agent的上下文限制
        agent_limit = self.get_agent_limit(agent_name)
        print(f"  - Agent: {agent_name}, 上下文限制: {agent_limit:,} 字符", file=sys.stderr)

        # 基础信息（所有Agent都需要）
        essential_info = {
            'project_name': project_data.get('name', ''),
            'scenario_type': project_data.get('scenarioType', ''),
            'budget': project_data.get('budget', ''),
            'timeline': project_data.get('timeline', ''),
            'stakeholders': project_data.get('stakeholders', ''),
            'solution_strategy': project_data.get('solutionStrategy', '')
        }

        # 根据Agent类型添加特定的上下文
        if agent_name == 'requirement_analysis':
            return self._build_requirement_analysis_context(essential_info, project_data, agent_limit)

        elif agent_name == 'solution_design':
            return self._build_solution_design_context(essential_info, project_data, agent_limit)

        elif agent_name == 'outline_generation':
            return self._build_outline_generation_context(essential_info, project_data, agent_limit)

        elif agent_name == 'detail_writing':
            return self._build_detail_writing_context(essential_info, project_data, agent_limit)

        elif agent_name == 'ppt_generation':
            return self._build_ppt_generation_context(essential_info, project_data, agent_limit)

        else:
            # 未知Agent，返回基础信息
            return essential_info

    def _build_requirement_analysis_context(self, essential_info: Dict, project_data: Dict, max_length: int) -> Dict:
        """
        构建需求分析Agent的上下文
        - 第一个Agent，接收完整的文档分析
        """
        context = essential_info.copy()

        # 添加文档分析内容（如果存在）
        merged_analysis = project_data.get('mergedAnalysisContent', '')
        if merged_analysis:
            # 根据模型能力决定是否截断
            if len(merged_analysis) > max_length:
                print(f"    [警告] 文档分析内容 ({len(merged_analysis):,} 字符) 超过限制，截断到 {max_length:,} 字符", file=sys.stderr)
                context['document_analysis'] = merged_analysis[:max_length] + '\n\n...(内容过长，已截断)'
            else:
                print(f"    [OK] 文档分析内容完整保留 ({len(merged_analysis):,} 字符)", file=sys.stderr)
                context['document_analysis'] = merged_analysis

        return context

    def _build_solution_design_context(self, essential_info: Dict, project_data: Dict, max_length: int) -> Dict:
        """
        构建方案设计Agent的上下文
        - 接收需求分析的完整内容（不是摘要），让模型自己理解
        """
        context = essential_info.copy()

        # 尽量保留需求分析的完整内容
        requirement_analysis = project_data.get('requirementAnalysis', '')
        if requirement_analysis:
            if len(requirement_analysis) > max_length:
                print(f"    [警告] 需求分析 ({len(requirement_analysis):,} 字符) 超过限制，截断到 {max_length:,} 字符", file=sys.stderr)
                context['requirement_summary'] = requirement_analysis[:max_length] + '\n\n...(内容过长，已截断)'
            else:
                print(f"    [OK] 需求分析完整保留 ({len(requirement_analysis):,} 字符)", file=sys.stderr)
                context['requirement_summary'] = requirement_analysis
        else:
            # 如果没有需求分析结果，使用文档分析
            merged_analysis = project_data.get('mergedAnalysisContent', '')
            if merged_analysis:
                if len(merged_analysis) > max_length:
                    context['requirement_summary'] = merged_analysis[:max_length] + '\n\n...(内容过长，已截断)'
                else:
                    context['requirement_summary'] = merged_analysis

        return context

    def _build_outline_generation_context(self, essential_info: Dict, project_data: Dict, max_length: int) -> Dict:
        """
        构建大纲生成Agent的上下文
        - 接收方案设计的完整内容（不是摘要）
        """
        context = essential_info.copy()

        # 尽量保留方案设计的完整内容
        solution_design = project_data.get('solutionDesign', '')
        if solution_design:
            if len(solution_design) > max_length:
                print(f"    [警告] 方案设计 ({len(solution_design):,} 字符) 超过限制，截断到 {max_length:,} 字符", file=sys.stderr)
                context['design_summary'] = solution_design[:max_length] + '\n\n...(内容过长，已截断)'
            else:
                print(f"    [OK] 方案设计完整保留 ({len(solution_design):,} 字符)", file=sys.stderr)
                context['design_summary'] = solution_design
        else:
            # 如果没有方案设计，使用需求分析
            requirement_analysis = project_data.get('requirementAnalysis', '')
            if requirement_analysis:
                if len(requirement_analysis) > max_length:
                    context['design_summary'] = requirement_analysis[:max_length] + '\n\n...(内容过长，已截断)'
                else:
                    context['design_summary'] = requirement_analysis

        return context

    def _build_detail_writing_context(self, essential_info: Dict, project_data: Dict, max_length: int) -> Dict:
        """
        构建细节撰写Agent的上下文
        - 接收方案设计和大纲的完整内容
        """
        context = essential_info.copy()

        # 分配上下文：方案设计占70%，大纲占30%
        solution_limit = int(max_length * 0.7)
        outline_limit = int(max_length * 0.3)

        # 方案设计
        solution_design = project_data.get('solutionDesign', '')
        if solution_design:
            if len(solution_design) > solution_limit:
                print(f"    [警告] 方案设计截断: {len(solution_design):,} → {solution_limit:,} 字符", file=sys.stderr)
                context['solution_summary'] = solution_design[:solution_limit] + '\n\n...(内容过长，已截断)'
            else:
                print(f"    [OK] 方案设计完整保留 ({len(solution_design):,} 字符)", file=sys.stderr)
                context['solution_summary'] = solution_design

        # 大纲
        outline = project_data.get('outline', '')
        if outline:
            if len(outline) > outline_limit:
                print(f"    [警告] 大纲截断: {len(outline):,} → {outline_limit:,} 字符", file=sys.stderr)
                context['outline_summary'] = outline[:outline_limit] + '\n\n...(内容过长，已截断)'
            else:
                print(f"    [OK] 大纲完整保留 ({len(outline):,} 字符)", file=sys.stderr)
                context['outline_summary'] = outline

        return context

    def _build_ppt_generation_context(self, essential_info: Dict, project_data: Dict, max_length: int) -> Dict:
        """
        构建PPT生成Agent的上下文
        - 接收方案设计的完整内容（不是摘要）
        """
        context = essential_info.copy()

        # 尽量保留方案设计的完整内容
        solution_design = project_data.get('solutionDesign', '')
        if solution_design:
            if len(solution_design) > max_length:
                print(f"    [警告] 方案设计 ({len(solution_design):,} 字符) 超过限制，截断到 {max_length:,} 字符", file=sys.stderr)
                context['solution_summary'] = solution_design[:max_length] + '\n\n...(内容过长，已截断)'
            else:
                print(f"    [OK] 方案设计完整保留 ({len(solution_design):,} 字符)", file=sys.stderr)
                context['solution_summary'] = solution_design

        return context

    def _extract_key_points(self, text: str, max_length: int = 2000) -> str:
        """
        提取长文本的关键点

        Args:
            text: 原始文本
            max_length: 最大长度

        Returns:
            提取后的文本
        """
        if not text:
            return ''

        # 如果文本本身就很短，直接返回
        if len(text) <= max_length:
            return text

        # 简单的截断策略（可以后续优化为智能摘要）
        # 优先保留前面的内容，因为通常关键信息在前面
        return text[:max_length] + '\n\n...(内容过长，已截断)'

    def _extract_architecture(self, text: str, max_length: int = 1500) -> str:
        """
        提取方案设计的架构部分

        Args:
            text: 方案设计文本
            max_length: 最大长度

        Returns:
            架构摘要
        """
        if not text:
            return ''

        # 尝试提取架构相关的内容
        architecture_keywords = ['架构', '技术选型', '系统设计', '技术架构', '系统架构']

        # 按段落分割
        paragraphs = text.split('\n\n')
        relevant_paragraphs = []

        for para in paragraphs:
            # 检查是否包含架构关键词
            if any(keyword in para for keyword in architecture_keywords):
                relevant_paragraphs.append(para)

        # 如果找到了相关段落
        if relevant_paragraphs:
            result = '\n\n'.join(relevant_paragraphs)
            if len(result) > max_length:
                result = result[:max_length] + '\n\n...(内容过长，已截断)'
            return result

        # 如果没有找到，返回前面的内容
        return self._extract_key_points(text, max_length)

    def estimate_tokens(self, text: str) -> int:
        """
        估算文本的Token数量

        Args:
            text: 文本内容

        Returns:
            估算的Token数量（粗略估计：中文字符*2 + 英文字符*1）
        """
        if not text:
            return 0

        # 粗略估算
        chinese_chars = sum(1 for c in text if '\u4e00' <= c <= '\u9fff')
        other_chars = len(text) - chinese_chars

        # 中文字符约占2个token，其他字符约占1个token
        return chinese_chars * 2 + other_chars


# 创建全局上下文管理器实例（从环境变量获取模型配置）
def get_context_manager(model_name: str = None) -> ContextManager:
    """
    获取上下文管理器实例

    Args:
        model_name: 模型名称，如果不提供则从环境变量读取

    Returns:
        ContextManager实例
    """
    if model_name is None:
        model_name = os.getenv('AI_MODEL', 'glm-4-flash')
    return ContextManager(model_name=model_name)


# 向后兼容：保留默认实例（会从环境变量读取模型配置）
context_manager = get_context_manager()


if __name__ == '__main__':
    # 测试代码
    print("=== 上下文管理器测试 ===\n")

    # 模拟项目数据
    test_project_data = {
        'name': '测试项目',
        'scenarioType': '智慧园区',
        'budget': '100-300万',
        'timeline': '2026年6月',
        'mergedAnalysisContent': '这是一段很长的文档分析内容...' * 1000,
        'requirementAnalysis': '需求分析结果...' * 500,
        'solutionDesign': '方案设计内容...' * 500
    }

    # 测试不同模型的上下文限制
    test_models = ['glm-4.7', 'glm-4-flash', 'gpt-4o', 'claude-3-5-sonnet-20250514']

    for model in test_models:
        print(f"\n{'='*60}")
        print(f"测试模型: {model}")
        print(f"{'='*60}")

        manager = ContextManager(model_name=model)

        # 测试不同Agent的上下文构建
        for agent in ['requirement_analysis', 'solution_design', 'outline_generation']:
            context = manager.build_context_for_agent(agent, test_project_data)
            print(f"\n  {agent}:")
            for key, value in context.items():
                if isinstance(value, str) and len(value) > 50:
                    print(f"    - {key}: {len(value):,} 字符")
                else:
                    print(f"    - {key}: {value}")
