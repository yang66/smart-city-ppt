#!/usr/bin/env python3
"""
上下文管理器
功能：为不同Agent构建优化的上下文，避免Token超限
"""

import json
from typing import Dict, Any, Optional


class ContextManager:
    """上下文管理器 - 智能管理Agent之间的数据传递"""

    def __init__(self, max_context_length: int = 15000):
        """
        初始化上下文管理器

        Args:
            max_context_length: 最大上下文长度（字符数）
        """
        self.max_context_length = max_context_length

    def build_context_for_agent(self, agent_name: str, project_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        为特定Agent构建优化的上下文

        Args:
            agent_name: Agent名称
            project_data: 项目数据

        Returns:
            优化后的上下文字典
        """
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
            return self._build_requirement_analysis_context(essential_info, project_data)

        elif agent_name == 'solution_design':
            return self._build_solution_design_context(essential_info, project_data)

        elif agent_name == 'outline_generation':
            return self._build_outline_generation_context(essential_info, project_data)

        elif agent_name == 'detail_writing':
            return self._build_detail_writing_context(essential_info, project_data)

        elif agent_name == 'ppt_generation':
            return self._build_ppt_generation_context(essential_info, project_data)

        else:
            # 未知Agent，返回基础信息
            return essential_info

    def _build_requirement_analysis_context(self, essential_info: Dict, project_data: Dict) -> Dict:
        """
        构建需求分析Agent的上下文
        - 第一个Agent，接收完整的文档分析
        """
        context = essential_info.copy()

        # 添加文档分析内容（如果存在）
        merged_analysis = project_data.get('mergedAnalysisContent', '')
        if merged_analysis:
            # 如果超过最大长度，进行截断
            if len(merged_analysis) > self.max_context_length:
                context['document_analysis'] = merged_analysis[:self.max_context_length] + '\n\n...(内容过长，已截断)'
            else:
                context['document_analysis'] = merged_analysis

        return context

    def _build_solution_design_context(self, essential_info: Dict, project_data: Dict) -> Dict:
        """
        构建方案设计Agent的上下文
        - 只接收需求分析的关键结论，不是全文
        """
        context = essential_info.copy()

        # 提取需求分析的关键点（而不是全文）
        requirement_analysis = project_data.get('requirementAnalysis', '')
        if requirement_analysis:
            # 提取关键结论（限制在2000字符）
            key_points = self._extract_key_points(requirement_analysis, max_length=2000)
            context['requirement_summary'] = key_points
        else:
            # 如果没有需求分析结果，使用文档分析
            merged_analysis = project_data.get('mergedAnalysisContent', '')
            if merged_analysis:
                context['requirement_summary'] = self._extract_key_points(merged_analysis, max_length=2000)

        return context

    def _build_outline_generation_context(self, essential_info: Dict, project_data: Dict) -> Dict:
        """
        构建大纲生成Agent的上下文
        - 只接收方案设计的核心架构，不是全文
        """
        context = essential_info.copy()

        # 提取方案设计的核心架构
        solution_design = project_data.get('solutionDesign', '')
        if solution_design:
            # 提取架构摘要（限制在1500字符）
            architecture = self._extract_architecture(solution_design, max_length=1500)
            context['design_summary'] = architecture
        else:
            # 如果没有方案设计，使用需求分析摘要
            requirement_analysis = project_data.get('requirementAnalysis', '')
            if requirement_analysis:
                context['design_summary'] = self._extract_key_points(requirement_analysis, max_length=1500)

        return context

    def _build_detail_writing_context(self, essential_info: Dict, project_data: Dict) -> Dict:
        """
        构建细节撰写Agent的上下文
        - 接收方案设计和大纲的摘要
        """
        context = essential_info.copy()

        # 方案设计摘要（限制在1500字符）
        solution_design = project_data.get('solutionDesign', '')
        if solution_design:
            context['solution_summary'] = self._extract_architecture(solution_design, max_length=1500)

        # 大纲摘要（限制在2000字符）
        outline = project_data.get('outline', '')
        if outline:
            context['outline_summary'] = self._extract_key_points(outline, max_length=2000)

        return context

    def _build_ppt_generation_context(self, essential_info: Dict, project_data: Dict) -> Dict:
        """
        构建PPT生成Agent的上下文
        - 只接收最终方案的摘要
        """
        context = essential_info.copy()

        # 方案设计摘要（限制在2500字符）
        solution_design = project_data.get('solutionDesign', '')
        if solution_design:
            context['solution_summary'] = self._extract_key_points(solution_design, max_length=2500)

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


# 全局单例
context_manager = ContextManager()


if __name__ == '__main__':
    # 测试代码
    print("=== 上下文管理器测试 ===")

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

    # 测试不同Agent的上下文构建
    for agent in ['requirement_analysis', 'solution_design', 'outline_generation']:
        print(f"\n{agent} 上下文:")
        context = context_manager.build_context_for_agent(agent, test_project_data)
        for key, value in context.items():
            value_preview = (value[:50] + '...') if len(str(value)) > 50 else value
            print(f"  - {key}: {value_preview} (长度: {len(str(value))})")
