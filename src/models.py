"""
飞检题库数据模型
定义题目、题集等核心数据结构
"""

from dataclasses import dataclass, field
from typing import List, Optional, Dict, Any
from enum import Enum
import json


class QuestionType(Enum):
    """题型枚举"""
    CHOICE = "choice"           # 选择题
    TRUEFALSE = "truefalse"    # 判断题
    ESSAY = "essay"            # 简答题


class Difficulty(Enum):
    """难度枚举"""
    EASY = "easy"              # 简单
    MEDIUM = "medium"          # 中等
    HARD = "hard"              # 困难


@dataclass
class Question:
    """题目数据类"""
    id: str                           # 题目唯一标识
    type: QuestionType                # 题型
    difficulty: Difficulty            # 难度
    clause: str                       # 关联条款（如"医保飞行检查办法第五章第十二条"）
    content: str                      # 题干
    correct_answer: str               # 正确答案
    options: Optional[List[str]] = None  # 选项（选择题用）
    keywords: List[str] = field(default_factory=list)  # 评分关键词（简答题用）
    explanation: Optional[str] = None  # 解析说明
    score: int = 10                   # 分值

    def to_dict(self) -> Dict[str, Any]:
        """转换为字典"""
        return {
            "id": self.id,
            "type": self.type.value,
            "difficulty": self.difficulty.value,
            "clause": self.clause,
            "content": self.content,
            "correct_answer": self.correct_answer,
            "options": self.options,
            "keywords": self.keywords,
            "explanation": self.explanation,
            "score": self.score
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Question":
        """从字典创建"""
        return cls(
            id=data["id"],
            type=QuestionType(data["type"]),
            difficulty=Difficulty(data["difficulty"]),
            clause=data["clause"],
            content=data["content"],
            correct_answer=data["correct_answer"],
            options=data.get("options"),
            keywords=data.get("keywords", []),
            explanation=data.get("explanation"),
            score=data.get("score", 10)
        )


@dataclass
class QuestionSet:
    """题集数据类"""
    name: str                         # 题集名称
    description: str                  # 题集描述
    category: str                     # 分类（飞检/等级评审/自定义等）
    questions: List[Question] = field(default_factory=list)  # 题目列表
    version: str = "1.0"               # 版本
    created_at: str = ""               # 创建时间

    def to_dict(self) -> Dict[str, Any]:
        """转换为字典"""
        return {
            "name": self.name,
            "description": self.description,
            "category": self.category,
            "version": self.version,
            "created_at": self.created_at,
            "questions": [q.to_dict() for q in self.questions]
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "QuestionSet":
        """从字典创建"""
        return cls(
            name=data["name"],
            description=data["description"],
            category=data["category"],
            version=data.get("version", "1.0"),
            created_at=data.get("created_at", ""),
            questions=[Question.from_dict(q) for q in data.get("questions", [])]
        )

    def get_question_by_id(self, qid: str) -> Optional[Question]:
        """根据ID查找题目"""
        for q in self.questions:
            if q.id == qid:
                return q
        return None

    def get_random_questions(self, count: int = 10, difficulty: Optional[Difficulty] = None) -> List[Question]:
        """随机获取题目"""
        import random
        filtered = self.questions
        if difficulty:
            filtered = [q for q in filtered if q.difficulty == difficulty]
        return random.sample(filtered, min(count, len(filtered)))

    def filter_by_difficulty(self, difficulty: Difficulty) -> List[Question]:
        """按难度筛选题目"""
        return [q for q in self.questions if q.difficulty == difficulty]


# JSON Schema 定义（用于验证题库导入）
QUESTION_SET_SCHEMA = {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "required": ["name", "description", "category", "questions"],
    "properties": {
        "name": {"type": "string"},
        "description": {"type": "string"},
        "category": {"type": "string"},
        "version": {"type": "string"},
        "created_at": {"type": "string"},
        "questions": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["id", "type", "difficulty", "clause", "content", "correct_answer"],
                "properties": {
                    "id": {"type": "string"},
                    "type": {"enum": ["choice", "truefalse", "essay"]},
                    "difficulty": {"enum": ["easy", "medium", "hard"]},
                    "clause": {"type": "string"},
                    "content": {"type": "string"},
                    "options": {"type": "array", "items": {"type": "string"}},
                    "correct_answer": {"type": "string"},
                    "keywords": {"type": "array", "items": {"type": "string"}},
                    "explanation": {"type": "string"},
                    "score": {"type": "integer", "minimum": 1}
                }
            }
        }
    }
}


def validate_question_set(data: Dict[str, Any]) -> tuple[bool, List[str]]:
    """
    验证题集数据是否合法
    返回: (是否合法, 错误信息列表)
    """
    errors = []

    # 检查必填字段
    required_fields = ["name", "description", "category", "questions"]
    for field in required_fields:
        if field not in data:
            errors.append(f"缺少必填字段: {field}")

    # 检查 questions 数组
    if "questions" in data:
        if not isinstance(data["questions"], list):
            errors.append("questions 必须是数组")
        else:
            for i, q in enumerate(data["questions"]):
                q_errors = validate_question(q, i)
                errors.extend(q_errors)

    return len(errors) == 0, errors


def validate_question(q: Dict[str, Any], index: int) -> List[str]:
    """验证单个题目"""
    errors = []
    prefix = f"题目[{index}]"

    required = ["id", "type", "difficulty", "clause", "content", "correct_answer"]
    for field in required:
        if field not in q:
            errors.append(f"{prefix} 缺少字段: {field}")

    if "type" in q and q["type"] not in ["choice", "truefalse", "essay"]:
        errors.append(f"{prefix} type 无效: {q['type']}")

    if "difficulty" in q and q["difficulty"] not in ["easy", "medium", "hard"]:
        errors.append(f"{prefix} difficulty 无效: {q['difficulty']}")

    if "type" in q and q["type"] == "choice":
        if "options" not in q or not isinstance(q.get("options"), list) or len(q.get("options", [])) < 2:
            errors.append(f"{prefix} 选择题必须至少有2个选项")

    return errors


def save_question_set(qs: QuestionSet, filepath: str) -> None:
    """保存题集到JSON文件"""
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(qs.to_dict(), f, ensure_ascii=False, indent=2)


def load_question_set(filepath: str) -> QuestionSet:
    """从JSON文件加载题集"""
    with open(filepath, "r", encoding="utf-8") as f:
        data = json.load(f)
    return QuestionSet.from_dict(data)