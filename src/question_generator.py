"""
飞检题库生成器
生成模拟医保飞行检查场景的题目
"""

import json
import random
from datetime import datetime
from typing import List, Dict, Any
from models import Question, QuestionSet, QuestionType, Difficulty


# 飞检场景主题词
INSPECTION_CLAUSES = [
    "《医疗保障基金使用监督管理条例》第十条",
    "《医疗保障基金使用监督管理条例》第十五条",
    "《医疗保障基金使用监督管理条例》第二十条",
    "《医疗保障基金使用监督管理条例》第二十五条",
    "《医疗机构医疗保障定点管理暂行办法》第四十二条",
    "《医疗机构医疗保障定点管理暂行办法》第四十五条",
    "医保飞行检查暂行办法第二章第六条",
    "医保飞行检查暂行办法第三章第十二条",
    "《基本医疗保险定点医疗机构服务协议》第七章",
    "国家医疗保障局关于加强医保监管通知",
    "《医疗机构病历管理规定》第三十七条",
    "《处方管理办法》第四十五条",
    "《医疗质量管理办法》第三十六条",
    "DRG/DIP付费经办规程第十五条",
    "《医疗保障基金智能监控规则》",
]

# 常见违规类型
VIOLATION_TYPES = [
    ("分解住院", "将一次住院拆分为多次结算，降低次均费用"),
    ("挂床住院", "患者未实际住院，但产生医保结算记录"),
    ("虚假住院", "捏造住院事实，套取医保基金"),
    ("过度检查", "开展与病情无关的检查项目"),
    ("过度治疗", "开具与诊疗无关的药品或治疗"),
    ("串换项目", "将自费项目串换成医保可报销项目"),
    ("伪造病历", "伪造诊疗记录、医嘱或计费清单"),
    ("分解收费", "将一个收费项目拆分为多个"),
    ("虚记费用", "未实施的检查或治疗计入门诊或住院"),
    ("冒名顶替", "使用他人医保卡就诊或结算"),
]

# 科室类型
DEPARTMENTS = [
    "内科", "外科", "骨科", "神经科", "心血管科",
    "肿瘤科", "妇产科", "儿科", "眼科", "口腔科",
    "耳鼻喉科", "皮肤科", "泌尿科", "肾内科", "消化内科",
]


def generate_choice_question(q_id: str, clause: str, content: str,
                              options: List[str], correct: str,
                              difficulty: Difficulty, explanation: str) -> Question:
    """生成选择题"""
    return Question(
        id=q_id,
        type=QuestionType.CHOICE,
        difficulty=difficulty,
        clause=clause,
        content=content,
        correct_answer=correct,
        options=options,
        keywords=[],
        explanation=explanation,
        score=10
    )


def generate_truefalse_question(q_id: str, clause: str, content: str,
                                 correct: str, difficulty: Difficulty,
                                 explanation: str) -> Question:
    """生成判断题"""
    return Question(
        id=q_id,
        type=QuestionType.TRUEFALSE,
        difficulty=difficulty,
        clause=clause,
        content=content,
        correct_answer=correct,
        options=None,
        keywords=[],
        explanation=explanation,
        score=5
    )


def generate_essay_question(q_id: str, clause: str, content: str,
                             correct: str, keywords: List[str],
                             difficulty: Difficulty, explanation: str) -> Question:
    """生成简答题"""
    return Question(
        id=q_id,
        type=QuestionType.ESSAY,
        difficulty=difficulty,
        clause=clause,
        content=content,
        correct_answer=correct,
        options=None,
        keywords=keywords,
        explanation=explanation,
        score=15
    )


def generate_flying_inspection_questions() -> QuestionSet:
    """生成飞检题库"""
    questions: List[Question] = []
    q_counter = 1

    # ===== 选择题 (约30道) =====
    # 基础规则类
    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "以下哪项属于医保飞行检查的重点检查内容？",
        ["定点医疗机构的住院人次变化", "医护人员的排班表", "医院的建筑面积", "患者家属的满意度"],
        "A", Difficulty.MEDIUM,
        "飞行检查重点关注基金使用的合规性，包括住院人次、费用结构等关键指标。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", "《医疗保障基金使用监督管理条例》第十条",
        "医保定点医疗机构应当建立哪些制度？",
        ["医疗质量管理制度", "财务会计制度", "医保基金使用内部管理制度", "以上全部"],
        "D", Difficulty.EASY,
        "条例要求定点医疗机构建立完善的内部管理制度，确保医保基金安全。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", "《医疗保障基金使用监督管理条例》第十五条",
        "定点医疗机构不得有的行为是？",
        ["合理检查和治疗", "分解住院、挂床住院", "建立病历档案", "公开医疗服务价格"],
        "B", Difficulty.EASY,
        "分解住院和挂床住院是常见的违规行为，条例明确禁止。"
    ))

    # 违规识别类
    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "在医保结算数据中，以下哪种情况最可能涉嫌挂床住院？",
        ["住院天数超过30天且每日费用相近", "住院期间进行了手术", "使用自费药品", "转院治疗后再次入院"],
        "A", Difficulty.MEDIUM,
        "挂床住院通常表现为患者未实际住院但产生结算记录，常见特征是住院天数长且费用平稳。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "串换诊疗项目是指哪种违规行为？",
        ["将自费项目替换为医保可报销项目", "将高价药品替换为低价药品", "更换主治医生", "更换病房类型"],
        "A", Difficulty.EASY,
        "串换项目是指定将不在医保报销范围内的项目替换为可报销项目。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", "DRG/DIP付费经办规程第十五条",
        "DRG付费中，医疗机构分解住院的标准是什么？",
        ["同一患者同一次入院后短期内再次入院", "患者要求转院", "术后并发症需要再次入院", "患者主动出院后重新入院"],
        "A", Difficulty.HARD,
        "DRG付费下，分解住院指同一患者短期内再次入院，通常是为了规避DRG支付上限。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "过度检查通常指以下哪种情况？",
        ["开展与患者病情无关的检查项目", "开展必要的实验室检查", "开展影像学检查确认诊断", "开展术前常规检查"],
        "A", Difficulty.EASY,
        "过度检查是指超出诊疗必需范围的检查行为。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", "《处方管理办法》第四十五条",
        "处方点评中发现的不合理处方应如何处理？",
        ["仅记录不处理", "督促整改并反馈", "直接处罚医生", "删除处方记录"],
        "B", Difficulty.MEDIUM,
        "处方点评是不合理用药的前置监控，发现问题应督促整改。"
    ))

    # 病历质控类
    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", "《医疗机构病历管理规定》第三十七条",
        "病历书写应当客观、真实、准确、及时、完整，以下哪项不符合要求？",
        ["由本人书写并签名", "使用行业通用术语", "伪造检查结果", "及时记录查房情况"],
        "C", Difficulty.EASY,
        "伪造病历记录违反病历书写基本要求，属于严重违规行为。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "以下哪项属于医疗质量管理的核心指标？",
        ["科室装修风格", "平均住院日", "医院绿化面积", "食堂饭菜种类"],
        "B", Difficulty.EASY,
        "平均住院日是衡量医疗服务效率和质量的重要指标。"
    ))

    # 医保结算类
    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "在DRG/DIP付费模式下，医疗机构为了控制成本可能采取以下哪种行为？",
        ["增加检查项目", "减少必要的服务", "优化诊疗流程", "增加床位"],
        "B", Difficulty.MEDIUM,
        "在DRG/DIP按病种付费模式下，医疗机构有动机减少服务以控制成本，需警惕服务不足。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医保智能监控系统发现异常结算数据后，通常会采取什么措施？",
        ["直接扣除医保基金", "推送至人工复核", "自动停止医保资格", "直接罚款"],
        "B", Difficulty.MEDIUM,
        "智能监控发现异常后，通常进入人工复核流程，不会直接处理。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "定点医疗机构申请医保定点应当具备的条件是？",
        ["只要有执业许可证", "需要达到一定服务规模和管理水平", "只要有计算机即可", "不需要任何条件"],
        "B", Difficulty.MEDIUM,
        "医保定点需要具备相应的管理能力和服务条件。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", "《医疗机构医疗保障定点管理暂行办法》第四十二条",
        "飞行检查中，发现定点医疗机构存在严重违规行为，医保部门可以采取的措施是？",
        ["警告", "暂停医保协议", "刑事拘留", "罚没全部资产"],
        "B", Difficulty.MEDIUM,
        "严重违规可暂停医保协议，涉嫌犯罪的移送司法机关。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "分解住院的认定标准通常是？",
        ["同一患者同一次入院后48小时内再次入院", "同一患者同一疾病30天内再次入院", "患者主动要求转院", "疾病复发再次入院"],
        "B", Difficulty.HARD,
        "分解住院一般指同一患者短期内因相同诊断再次入院，规避支付限制。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "以下哪种情况不属于违规收费？",
        ["自立项目收费", "重复收费", "按照政府定价收费", "超标准收费"],
        "C", Difficulty.EASY,
        "按照政府定价或规定的标准收费是合规的。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医疗保障行政部门在飞行检查时可以采取的措施是？",
        ["扣押财物", "冻结银行账户", "进入场所进行检查", "限制人身自由"],
        "C", Difficulty.MEDIUM,
        "飞行检查有权进入场所进行检查，但不能限制人身自由或扣押财物。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医务人员在执业活动中骗取医疗保障基金的，应承担的法律责任是？",
        ["only警告", "暂停执业资格", "行政处分或吊销执照", "无需承担责任"],
        "C", Difficulty.MEDIUM,
        "骗保行为可能面临行政处分，严重者吊销执业资格。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "患者使用他人医保卡就诊，医疗机构未尽核验义务，可能面临什么处罚？",
        ["无处罚", "罚款并暂停医保协议", "only整改", "仅通报批评"],
        "B", Difficulty.MEDIUM,
        "定点医疗机构有核验医保身份的义务，违规将受处罚。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医疗机构在迎接飞行检查时，以下哪种做法是正确的？",
        ["临时销毁敏感数据", "配合检查，如实提供资料", "拒绝提供部分资料", "拖延时间"],
        "B", Difficulty.EASY,
        "配合检查、如实提供资料是医疗机构法定义务。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "以下哪项不属于医保基金使用监督管理的范围？",
        ["医疗费用的结算", "药品采购价格", "医务人员的处方行为", "患者的生活习惯"],
        "D", Difficulty.EASY,
        "医保基金监督主要针对医疗服务和基金使用，不包括患者个人生活习惯。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医保药品目录中“甲类药品”和“乙类药品”的主要区别是？",
        ["价格高低不同", "报销比例不同", "生产厂家不同", "疗效不同"],
        "B", Difficulty.EASY,
        "甲类全额报销，乙类按比例报销，是主要区别。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "下列哪种行为属于欺诈骗保？",
        ["按时足额缴纳医保费", "使用他人医保卡结算", "在定点药店购药", "查询本人医保账户"],
        "B", Difficulty.EASY,
        "使用他人医保卡结算属于冒名就医，是骗保行为。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医疗机构发现医保违规问题主动报告并改正的，监管部门可以采取什么态度？",
        ["从重处罚", "不予处罚", "从轻或减轻处罚", "移交司法机关"],
        "C", Difficulty.MEDIUM,
        "主动报告并改正可以从轻或减轻处罚，这是宽严相济的体现。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医保信息系统发现某科室药品费用异常增高，可能存在的问题是？",
        ["患者数量增加", "过度用药或虚记费用", "季节性疾病流行", "新药投入使用"],
        "B", Difficulty.MEDIUM,
        "药品费用异常增高可能存在过度用药或虚记费用问题。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "以下哪项属于合理用药的原则？",
        ["贵药就是好药", "开具大处方", "安全、有效、经济地用药", "多开检查项目"],
        "C", Difficulty.EASY,
        "合理用药强调安全、有效、经济，避免过度用药。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医嘱开具与实际执行不一致时，应该？",
        ["以实际为准", "以医嘱为准", "修改医嘱使其与执行一致", "标注差异原因"],
        "D", Difficulty.MEDIUM,
        "医嘱与执行不一致时，应标注差异原因并及时更正。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"F001-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "临床路径管理的目的是？",
        ["提高医院收入", "规范诊疗行为、控制医疗成本", "减少医务人员工作量", "方便医保结算"],
        "B", Difficulty.MEDIUM,
        "临床路径通过标准化诊疗流程，规范行为并控制成本。"
    ))

    # ===== 判断题 (约15道) =====
    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", "《医疗保障基金使用监督管理条例》第二十条",
        "定点医疗机构可以留存患者医保卡进行结算。",
        "错误", Difficulty.EASY,
        "留存医保卡属于违规行为，医保卡应由患者本人保管和持卡就医。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "分解住院是指将一次住院拆分为多次结算以降低次均费用。",
        "正确", Difficulty.MEDIUM,
        "分解住院是常见的医保违规行为，通过拆解住院规避支付限制。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医疗机构可以对未住院的患者进行医保结算。",
        "错误", Difficulty.EASY,
        "未住院患者进行医保结算属于挂床住院，是严重违规行为。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医务人员在诊疗过程中应当遵守诊疗规范。",
        "正确", Difficulty.EASY,
        "遵守诊疗规范是医务人员的法定义务。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "在DRG付费模式下，医疗机构可以分解住院以获取更多医保基金。",
        "错误", Difficulty.HARD,
        "DRG付费下分解住院是违规行为，不仅不能多获基金，还会被处罚。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", "《处方管理办法》第四十五条",
        "处方点评是对不合理处方的监控和改进机制。",
        "正确", Difficulty.EASY,
        "处方点评是促进合理用药的重要手段。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "过度检查是指开展与患者病情无关的检查项目。",
        "正确", Difficulty.MEDIUM,
        "过度检查属于过度医疗，浪费医保基金。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "定点医疗机构应当建立医疗保障基金使用内部管理制度。",
        "正确", Difficulty.EASY,
        "建立内部管理制度是医保定点的基本要求。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "冒名顶替就医的，医保部门不予支付相关费用。",
        "正确", Difficulty.EASY,
        "冒名顶替就医属于骗保行为，医保不予支付。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "飞行检查中，被检查对象有权拒绝提供相关资料。",
        "错误", Difficulty.MEDIUM,
        "被检查对象应当配合检查，如实提供资料。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "串换诊疗项目是指将自费项目替换为医保可报销项目。",
        "正确", Difficulty.MEDIUM,
        "串换项目是常见的骗保手段之一。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医疗机构发现违规行为主动报告的，应当从轻或减轻处罚。",
        "正确", Difficulty.MEDIUM,
        "主动报告并改正违规行为是法定的从轻或减轻情节。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医疗保障行政部门有权查阅、复制被检查对象的有关资料。",
        "正确", Difficulty.EASY,
        "检查权包括查阅和复制资料的权力。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "虚记医疗费用是指未实施的检查或治疗计入患者费用。",
        "正确", Difficulty.MEDIUM,
        "虚记费用是骗取医保基金的常见手段。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"F002-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医保药品目录中，甲类药品可以全额报销。",
        "正确", Difficulty.EASY,
        "甲类药品全额报销，乙类按比例报销。"
    ))

    # ===== 简答题 (约10道) =====
    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", "《医疗保障基金使用监督管理条例》第十五条",
        "请简述定点医疗机构及其工作人员不得骗取医疗保障基金的主要行为。",
        "详见评分标准",
        ["分解住院", "挂床住院", "虚记费用", "串换项目", "伪造病历", "过度检查", "过度治疗", "冒名就医", "套现"],
        Difficulty.HARD,
        "参考答案要点：分解住院、挂床住院、虚记费用、串换项目、伪造病历、过度检查、过度治疗、冒名就医、套取现金等均为骗保行为。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", "医保飞行检查暂行办法第三章",
        "医保飞行检查的主要程序是什么？请简述检查前、检查中、检查后的主要环节。",
        "详见评分标准",
        ["制定方案", "下发通知", "组建队伍", "进驻检查", "形成报告", "处理整改"],
        Difficulty.HARD,
        "参考答案要点：检查前（制定方案、通知被检单位、组建检查组）、检查中（进驻、查阅资料、调查问询、固定证据）、检查后（形成报告、反馈意见、督促整改）"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "在日常医保管理中，如何识别分解住院的异常数据？",
        "详见评分标准",
        ["短期再入院", "相同诊断", "同一患者", "费用异常", "住院天数"],
        Difficulty.HARD,
        "参考答案要点：1.同一患者短期内再次入院且诊断相同；2.住院天数和费用呈现规律性；3.再入院前有出院记录；4.数据筛查可发现异常模式。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", "《医疗保障基金智能监控规则》",
        "医保智能监控系统通常包括哪些监控规则？请列举至少5种。",
        "详见评分标准",
        ["虚假住院", "分解住院", "过度检查", "过度用药", "串换项目", "虚记费用", "重复收费", "超标准收费"],
        Difficulty.MEDIUM,
        "参考答案要点：虚假住院监控、分解住院监控、过度检查监控、过度用药监控、串换项目监控、虚记费用监控、重复收费监控等。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医务人员在发现医保违规行为时应当如何应对？",
        "详见评分标准",
        ["拒绝", "报告", "整改", "内部管理", "培训"],
        Difficulty.MEDIUM,
        "参考答案要点：拒绝执行违规诊疗、向上级或医保部门报告、督促科室整改、参与内部培训提升合规意识。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "简述病历书写规范对医保基金使用的重要性。",
        "详见评分标准",
        ["真实", "准确", "可追溯", "依据", "监管"],
        Difficulty.MEDIUM,
        "参考答案要点：病历是医保结算的依据，真实准确的病历保障基金合理使用；虚假病历会导致基金流失；可追溯性便于后续核查。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "医疗机构如何建立健全医保基金使用内部控制制度？",
        "详见评分标准",
        ["组织架构", "制度流程", "培训教育", "监督考核", "信息系统"],
        Difficulty.HARD,
        "参考答案要点：1.建立医保管理组织架构；2.完善制度流程；3.加强培训教育；4.强化监督考核；5.运用信息系统监控。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "简述DRG/DIP付费模式下医疗机构可能面临的风险及防控措施。",
        "详见评分标准",
        ["服务不足", "分解住院", "高套编码", "成本控制", "质量管理"],
        Difficulty.HARD,
        "参考答案要点：风险包括服务不足、分解住院、高套编码等；防控措施包括加强质控、完善考核、强化培训等。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", "《医疗机构病历管理规定》",
        "病历中哪些信息是医保结算和飞行检查的重点关注内容？",
        "详见评分标准",
        ["诊断", "手术", "检查项目", "药品", "计费", "时间"],
        Difficulty.MEDIUM,
        "参考答案要点：诊断信息、手术操作、检查项目、药品使用、计费明细、时间节点等。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"F003-{q_counter}", random.choice(INSPECTION_CLAUSES),
        "请简述医保部门对违规定点医疗机构的处理方式。",
        "详见评分标准",
        ["约谈", "限期整改", "追回基金", "罚款", "暂停协议", "解除协议", "移送公安"],
        Difficulty.MEDIUM,
        "参考答案要点：约谈主要负责人、要求限期整改、追回违规基金、处以罚款、暂停医保协议、解除定点协议、移送司法机关等。"
    ))

    # 创建题集
    question_set = QuestionSet(
        name="医保飞行检查演练题库",
        description="模拟医保飞行检查场景的演练题库，包含选择题、判断题、简答题，涵盖违规识别、合规管理、DRG/DIP付费等内容",
        category="飞检演练",
        questions=questions,
        version="1.0.0",
        created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    )

    return question_set


def save_question_set_to_file(qs: QuestionSet, filepath: str) -> None:
    """保存题集到文件"""
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(qs.to_dict(), f, ensure_ascii=False, indent=2)
    print(f"题库已保存到: {filepath}")
    print(f"共生成 {len(qs.questions)} 道题目")


if __name__ == "__main__":
    # 生成题库
    qs = generate_flying_inspection_questions()

    # 统计各类型题目数量
    type_counts = {}
    for q in qs.questions:
        type_counts[q.type.value] = type_counts.get(q.type.value, 0) + 1

    print("\n题目统计:")
    for qtype, count in type_counts.items():
        print(f"  {qtype}: {count}道")

    # 统计各难度题目数量
    diff_counts = {}
    for q in qs.questions:
        diff_counts[q.difficulty.value] = diff_counts.get(q.difficulty.value, 0) + 1

    print("\n难度统计:")
    for diff, count in diff_counts.items():
        print(f"  {diff}: {count}道")

    # 保存到文件
    import os
    data_dir = os.path.join(os.path.dirname(__file__), "..", "data")
    os.makedirs(data_dir, exist_ok=True)

    filepath = os.path.join(data_dir, "flying_inspection_questions.json")
    save_question_set_to_file(qs, filepath)