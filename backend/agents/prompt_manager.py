"""
提示词管理器 - 实现三层架构的Prompt加载和组装

三层架构：
1. 全局核心规则（系统提示词）- 所有Agent共享
2. Agent专属规则（Agent专属提示词）- 每个Agent独有
3. 动态上下文（项目数据、文档分析等）- 运行时注入
"""

import os
from pathlib import Path


class PromptManager:
    """提示词管理器"""

    def __init__(self, backend_dir: str = None):
        """
        初始化提示词管理器

        Args:
            backend_dir: 后端目录路径，默认为当前文件所在目录的上级目录
        """
        if backend_dir is None:
            # 默认：backend/agents/ -> backend/
            backend_dir = Path(__file__).parent.parent

        self.backend_dir = Path(backend_dir)
        self.prompts_dir = self.backend_dir / "prompts"

        # 确保prompts目录存在
        if not self.prompts_dir.exists():
            raise FileNotFoundError(f"提示词目录不存在: {self.prompts_dir}")

        # 缓存已加载的提示词
        self._cache = {}

    def load_global_rules(self, compact: bool = False) -> str:
        """
        加载全局核心规则（系统提示词）

        Args:
            compact: 是否使用精简版（用于token受限的模型）

        Returns:
            str: 全局核心规则的文本内容
        """
        cache_key = f"global_rules_{'compact' if compact else 'full'}"

        if cache_key in self._cache:
            return self._cache[cache_key]

        # 根据compact参数选择不同的文件
        if compact:
            global_prompt_path = self.prompts_dir / "global_system_prompt_compact.md"
        else:
            global_prompt_path = self.prompts_dir / "global_system_prompt.md"

        if not global_prompt_path.exists():
            raise FileNotFoundError(f"全局核心规则文件不存在: {global_prompt_path}")

        with open(global_prompt_path, 'r', encoding='utf-8') as f:
            content = f.read()

        self._cache[cache_key] = content
        return content

    def load_agent_rules(self, agent_name: str) -> str:
        """
        加载Agent专属规则

        Args:
            agent_name: Agent名称，如 "requirement_analysis"

        Returns:
            str: Agent专属规则的文本内容
        """
        cache_key = f"agent_{agent_name}"

        if cache_key in self._cache:
            return self._cache[cache_key]

        # 构建文件路径
        agent_prompt_path = self.prompts_dir / f"agent_{agent_name}.md"

        if not agent_prompt_path.exists():
            raise FileNotFoundError(f"Agent专属规则文件不存在: {agent_prompt_path}")

        with open(agent_prompt_path, 'r', encoding='utf-8') as f:
            content = f.read()

        self._cache[cache_key] = content
        return content

    def build_full_prompt(
        self,
        agent_name: str,
        context_data: dict = None,
        include_global_rules: bool = True,
        compact: bool = False
    ) -> str:
        """
        构建完整的Prompt（三层架构组装）

        Args:
            agent_name: Agent名称
            context_data: 上下文数据（项目数据、文档分析等）
            include_global_rules: 是否包含全局核心规则（默认True）
            compact: 是否使用精简版（用于token受限的模型）

        Returns:
            str: 完整的Prompt文本
        """
        parts = []

        # 使用更自然的Prompt结构，避免技术术语
        parts.append("你是一个专业的智慧城市项目方案设计顾问。\n")

        # 第一层：全局核心规则（用自然语言描述）
        if include_global_rules:
            global_rules = self.load_global_rules(compact=compact)
            parts.append(f"## 核心工作原则\n\n{global_rules}\n\n")

        # 第二层：Agent专属规则
        agent_rules = self.load_agent_rules(agent_name)
        # 提取Agent的中文名称
        agent_names = {
            "requirement_analysis": "需求分析",
            "data_collection": "资料收集",
            "outline_generation": "大纲生成",
            "detail_writing": "细节撰写",
            "solution_design": "方案设计",
            "ppt_generation": "PPT生成"
        }
        agent_cn_name = agent_names.get(agent_name, agent_name)
        parts.append(f"## 当前任务：{agent_cn_name}\n\n{agent_rules}\n\n")

        # 第三层：动态上下文
        if context_data:
            context = self._build_context(context_data)
            parts.append(f"## 项目信息\n\n{context}\n\n")

        # 添加明确的任务指令
        parts.append("## 请根据以上信息，完成你的任务。\n\n")

        # 组装完整Prompt
        full_prompt = "".join(parts)

        return full_prompt

    def _build_context(self, context_data: dict) -> str:
        """
        构建上下文信息

        Args:
            context_data: 上下文数据字典

        Returns:
            str: 格式化的上下文文本
        """
        lines = []

        # 项目基本信息
        if "project_name" in context_data:
            lines.append("## 项目基本信息\n")
            lines.append(f"- 项目名称: {context_data.get('project_name', '未命名项目')}")
            lines.append(f"- 场景类型: {context_data.get('scenario_type', '未知')}")

            if "budget" in context_data:
                lines.append(f"- 预算范围: {context_data['budget']}")
            if "location" in context_data:
                lines.append(f"- 地理位置: {context_data['location']}")
            if "timeline" in context_data:
                lines.append(f"- 项目周期: {context_data['timeline']}")
            if "stakeholders" in context_data:
                lines.append(f"- 核心干系人: {context_data['stakeholders']}")

            lines.append("")

        # 方案解决对策
        if "solution_strategy" in context_data and context_data["solution_strategy"]:
            lines.append("## 用户方案解决对策\n")
            lines.append(f"```\n{context_data['solution_strategy']}\n```\n")
            lines.append("**重要提示**：以上为用户提供的方案解决对策，是后续方案设计的核心参考依据！\n")

        # 文档分析结果
        if "merged_analysis_content" in context_data and context_data["merged_analysis_content"]:
            lines.append("## 文档分析结果\n")
            lines.append(context_data["merged_analysis_content"])
            lines.append("")

        elif "file_analyses" in context_data and context_data["file_analyses"]:
            lines.append("## 上传文档分析\n")
            for i, file_analysis in enumerate(context_data["file_analyses"], 1):
                lines.append(f"\n### 文档 {i}: {file_analysis.get('name', '未知')}\n")
                if file_analysis.get("analysis"):
                    lines.append(f"{file_analysis['analysis']}\n")

        # 网络搜索结果
        if "web_search_results" in context_data and context_data["web_search_results"]:
            lines.append("## 网络搜索结果\n")
            lines.append(context_data["web_search_results"])
            lines.append("")

        return "\n".join(lines)

    def clear_cache(self):
        """清除缓存"""
        self._cache.clear()

    def get_prompt_info(self, agent_name: str) -> dict:
        """
        获取Prompt信息（用于调试）

        Args:
            agent_name: Agent名称

        Returns:
            dict: 包含Prompt路径、大小等信息
        """
        global_path = self.prompts_dir / "global_system_prompt.md"
        agent_path = self.prompts_dir / f"agent_{agent_name}.md"

        info = {
            "prompts_dir": str(self.prompts_dir),
            "global_rules": {
                "path": str(global_path),
                "exists": global_path.exists(),
                "size_kb": global_path.stat().st_size / 1024 if global_path.exists() else 0
            },
            "agent_rules": {
                "path": str(agent_path),
                "exists": agent_path.exists(),
                "size_kb": agent_path.stat().st_size / 1024 if agent_path.exists() else 0
            }
        }

        return info


# 单例模式
_instance = None


def get_prompt_manager(backend_dir: str = None) -> PromptManager:
    """
    获取提示词管理器单例

    Args:
        backend_dir: 后端目录路径

    Returns:
        PromptManager: 提示词管理器实例
    """
    global _instance

    if _instance is None:
        _instance = PromptManager(backend_dir)

    return _instance
