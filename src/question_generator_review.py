"""
等级评审题库生成器
生成医院等级评审标准相关题库（管理/院感/病案/护理/药事）
"""

import json
import random
from datetime import datetime
from typing import List
from models import Question, QuestionSet, QuestionType, Difficulty


# 等级评审条款
REVIEW_CLAUSES = [
    "《三级综合医院评审标准实施细则》第四章",
    "《三级综合医院评审标准实施细则》第六章",
    "《医院感染管理办法》第十一条",
    "《病历书写基本规范》第六条",
    "《医疗机构病历管理规定》第十五条",
    "《护理分级标准》第八条",
    "《处方管理办法》第三十二条",
    "《抗菌药物临床应用管理办法》第二十四条",
    "《医疗器械监督管理条例》第三十五条",
    "《医疗质量安全核心制度要点》第一条",
    "《医疗事故处理条例》第十七条",
    "《临床路径管理指导原则》第三章",
]

# 评审主题分类
REVIEW_CATEGORIES = [
    ("医院管理", [
        "医疗质量管理委员会", "科室质量自查", "危重病例讨论", "死亡病例讨论",
        "医疗纠纷处理", "医疗安全不良事件报告", "患者身份识别", "医疗知情同意",
    ]),
    ("院感控制", [
        "院感监测", "手卫生", "无菌操作", "消毒灭菌", "医疗废物管理",
        "职业防护", "多重耐药菌防控", "导管相关感染", "手术部位感染",
    ]),
    ("病案管理", [
        "病历书写规范", "病历归档时限", "病历复印", "病历借阅", "病历保存",
        "首页填写", "诊断编码", "手术操作编码", "病历质量控制",
    ]),
    ("护理管理", [
        "护理分级", "巡视制度", "用药安全", "输液安全", "跌倒防范",
        "压疮预防", "约束用具使用", "护理文书", "护患沟通",
    ]),
    ("药事管理", [
        "处方点评", "抗菌药物管理", "麻醉药品管理", "基本药物制度",
        "药品不良反应监测", "用药咨询", "药物治疗监测", "药品采购",
    ]),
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


def generate_review_questions() -> QuestionSet:
    """生成等级评审题库"""
    questions: List[Question] = []
    q_counter = 0

    # ===== 选择题 (约30道) =====

    # 医院管理类
    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《三级综合医院评审标准实施细则》第四章",
        "三级综合医院应当建立哪些质量管理委员会？",
        ["医疗质量管理委员会", "药事管理与药物治疗学委员会", "医院感染管理委员会", "以上全部"],
        "D", Difficulty.MEDIUM,
        "等级评审要求医院建立完善的质量管理组织体系，包括多个专业委员会。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《医疗质量安全核心制度要点》第一条",
        "首诊负责制度要求首次接诊医师对患者的哪些内容负责？",
        ["诊断", "治疗", "转诊", "以上全部"],
        "D", Difficulty.EASY,
        "首诊负责制要求首诊医师对患者的诊断、治疗及转诊负责到底。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《医疗事故处理条例》第十七条",
        "疑似输液、输血、注射、药物等引起不良后果的，医疗机构应当如何处理？",
        ["立即销毁", "实物封存并送检", "患者自行处理", "无需保留证据"],
        "B", Difficulty.MEDIUM,
        "疑似不良后果时应当封存实物，以备查明原因。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "医疗安全不良事件报告应当遵循什么原则？",
        ["及时上报", "逢疑必报", "非惩罚性", "以上全部"],
        "D", Difficulty.EASY,
        "不良事件报告应遵循及时、逢疑必报、非惩罚性原则。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《三级综合医院评审标准实施细则》第四章",
        "危重病例讨论应当由谁主持？",
        ["管床医师", "主治医师", "科主任或主任医师", "院长"],
        "C", Difficulty.MEDIUM,
        "危重病例讨论应由科主任或主任医师主持。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "死亡病例讨论应当在患者死亡后多长时间内完成？",
        ["24小时", "48小时", "72小时", "一周内"],
        "C", Difficulty.MEDIUM,
        "死亡病例讨论应在患者死亡后72小时内完成。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "以下哪项不属于医疗质量安全核心制度？",
        ["首诊负责制", "三级查房制", "公费医疗制度", "会诊制度"],
        "C", Difficulty.EASY,
        "公费医疗制度不是医疗质量安全核心制度。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《三级综合医院评审标准实施细则》第四章",
        "会诊制度要求疑难病例应在多少小时内完成会诊？",
        ["12小时", "24小时", "48小时", "72小时"],
        "C", Difficulty.MEDIUM,
        "疑难病例应在48小时内完成会诊。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "患者身份识别应当同时使用哪两种以上信息？",
        ["姓名", "床号", "身份证号", "姓名+出生年月日"],
        "D", Difficulty.EASY,
        "患者身份识别应使用至少两种信息，如姓名+出生年月日。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "知情同意书应由谁签署？",
        ["家属", "患者本人或授权人", "管床医师", "科室主任"],
        "B", Difficulty.EASY,
        "知情同意书应由患者本人或其授权人签署。"
    ))

    # 院感控制类
    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《医院感染管理办法》第十一条",
        "医疗机构应当建立医院感染管理委员会，至少每季度召开几次会议？",
        ["1次", "2次", "3次", "4次"],
        "A", Difficulty.MEDIUM,
        "医院感染管理委员会应至少每季度召开一次会议。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《医院感染管理办法》第十一条",
        "接触患者前、后洗手属于几类洗手指征？",
        ["一类", "二类", "三类", "四类"],
        "B", Difficulty.MEDIUM,
        "接触患者前后的洗手属于二类洗手指征。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "多重耐药菌感染患者应当采取什么隔离措施？",
        ["标准预防", "接触隔离", "空气隔离", "飞沫隔离"],
        "B", Difficulty.MEDIUM,
        "多重耐药菌主要通过接触传播，应采取接触隔离。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "医疗废物分为哪几类？",
        ["3类", "4类", "5类", "6类"],
        "C", Difficulty.MEDIUM,
        "医疗废物分为感染性、病理性、损伤性、药物性、化学性5类。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "无菌物品打开后未用完，剩余部分能否使用？",
        ["可以继续使用", "仅限于本次使用", "必须丢弃", "重新灭菌后可使用"],
        "B", Difficulty.EASY,
        "打开的无菌物品仅限本次使用，不得下次使用。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "手术部位感染监测属于哪种监测类型？",
        ["主动监测", "被动监测", "哨点监测", "重点监测"],
        "A", Difficulty.HARD,
        "手术部位感染属于院感主动监测内容。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《医疗器械监督管理条例》第三十五条",
        "一次性使用的医疗器械能否重复使用？",
        ["可以", "经灭菌后可使用", "禁止", "经批准后可以使用"],
        "C", Difficulty.EASY,
        "一次性使用医疗器械严禁重复使用。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "导管相关血流感染的定义中，导管留置时间要求是？",
        ["大于24小时", "大于48小时", "大于72小时", "大于96小时"],
        "B", Difficulty.HARD,
        "导管相关血流感染通常指导管留置超过48小时发生的感染。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "院感病例报告应在发现后多少小时内完成？",
        ["12小时", "24小时", "48小时", "72小时"],
        "C", Difficulty.MEDIUM,
        "院感病例应在发现后48小时内完成报告。"
    ))

    # 病案管理类
    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《病历书写基本规范》第六条",
        "病历书写应当使用什么颜色的墨水？",
        ["蓝色", "黑色", "蓝黑", "任何颜色"],
        "C", Difficulty.EASY,
        "病历书写应使用蓝黑墨水。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《医疗机构病历管理规定》第十五条",
        "病历保存期限不少于多少年？",
        ["15年", "20年", "30年", "永久保存"],
        "C", Difficulty.MEDIUM,
        "门急诊病历保存不少于15年，住院病历不少于30年。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "病历首页中主要诊断的选择原则是？",
        ["费用最高", "消耗医疗资源最多", "患者自选", "医师自定"],
        "B", Difficulty.HARD,
        "主要诊断应选择消耗医疗资源最多或影响患者住院时间最长的诊断。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "病历归档时限要求是？",
        ["3天内", "7天内", "14天内", "30天内"],
        "C", Difficulty.MEDIUM,
        "一般住院病历应在7天内归档，特殊情况下不超过14天。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《病历书写基本规范》第六条",
        "抢救记录补记时间要求是？",
        ["6小时内", "12小时内", "24小时内", "48小时内"],
        "A", Difficulty.MEDIUM,
        "抢救记录应在抢救结束后6小时内补记。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "病历复印时应审核申请人的哪些证件？",
        ["身份证", "授权委托书", "关系证明", "以上全部"],
        "D", Difficulty.MEDIUM,
        "病历复印需审核有效证件和授权委托书等。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "DRG/DIP付费中，主要诊断编码的准确性影响？",
        ["分组的准确性", "医保结算金额", "医疗质量评价", "以上全部"],
        "D", Difficulty.HARD,
        "主要诊断编码直接影响DRG/DIP分组和医保结算。"
    ))

    # 护理管理类
    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《护理分级标准》第八条",
        "护理分级分为哪几级？",
        ["二级", "三级", "四级", "五级"],
        "C", Difficulty.EASY,
        "护理分级分为特级、一级、二级、三级共四级。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "一级护理的巡视要求是？",
        ["每2小时一次", "每1小时一次", "每4小时一次", "每日2次"],
        "A", Difficulty.EASY,
        "一级护理要求每1-2小时巡视一次。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "跌倒风险评估应在患者入院后多少小时内完成？",
        ["4小时", "8小时", "12小时", "24小时"],
        "B", Difficulty.MEDIUM,
        "跌倒风险评估应在患者入院后8小时内完成。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "压疮风险评估量表Braden评分低于多少分需采取预防措施？",
        ["16分", "18分", "20分", "23分"],
        "B", Difficulty.HARD,
        "Braden评分≤18分时需采取压疮预防措施。"
    ))

    # 药事管理类
    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《处方管理办法》第三十二条",
        "处方点评的抽样比例是？",
        ["不少于1%", "不少于3%", "不少于5%", "不少于10%"],
        "A", Difficulty.MEDIUM,
        "处方点评抽样比例不少于1%。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", "《抗菌药物临床应用管理办法》第二十四条",
        "抗菌药物分为哪三级管理？",
        ["非限制使用、限制使用、特殊使用", "一线、二线、三线", "口服、注射、特殊", "初级、中级、高级"],
        "A", Difficulty.EASY,
        "抗菌药物分为非限制使用、限制使用、特殊使用三级。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "麻醉药品、第一类精神药品处方权限需要什么资质？",
        ["执业医师", "主治医师以上", "副主任医师以上", "经过培训的执业医师"],
        "D", Difficulty.MEDIUM,
        "麻醉药品处方需要经过培训的执业医师方可开具。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "基本药物占药品比例要求？",
        ["不低于30%", "不低于40%", "不低于50%", "不低于60%"],
        "C", Difficulty.MEDIUM,
        "基层医疗卫生机构基本药物比例不低于50%。"
    ))

    q_counter += 1
    questions.append(generate_choice_question(
        f"R001-{q_counter}", random.choice(REVIEW_CLAUSES),
        "药品不良反应报告时限是？",
        ["24小时", "48小时", "7天", "15天"],
        "B", Difficulty.MEDIUM,
        "新的或严重药品不良反应应在发现后48小时内报告。"
    ))

    # ===== 判断题 (约15道) =====

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", "《病历书写基本规范》第六条",
        "病历书写应当客观、真实、准确、及时、完整。",
        "正确", Difficulty.EASY,
        "客观、真实、准确、及时、完整是病历书写的基本要求。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "入院评估应在患者入院后4小时内完成。",
        "错误", Difficulty.MEDIUM,
        "入院评估应在患者入院后8小时内完成。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", "《医院感染管理办法》第十一条",
        "院感病例是指住院患者在住院期间获得的感染。",
        "正确", Difficulty.EASY,
        "院感病例指在住院期间获得的感染，包括出院后发病但与上次住院相关。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "手术器械应在使用后立即清洗消毒。",
        "正确", Difficulty.EASY,
        "手术器械使用后应立即清洗，防止有机物干涸增加清洗难度。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", "《护理分级标准》第八条",
        "特级护理适用于所有住院患者。",
        "错误", Difficulty.EASY,
        "特级护理适用于危重、大手术后、重症监护等患者。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "用药医嘱必须经药师审核后方可执行。",
        "错误", Difficulty.MEDIUM,
        "用药医嘱通常由护士执行，药师进行处方点评事后审核。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", "《抗菌药物临床应用管理办法》第二十四条",
        "特殊使用级抗菌药物可以在门诊使用。",
        "错误", Difficulty.EASY,
        "特殊使用级抗菌药物门诊禁止使用，仅限住院患者。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "死亡病例讨论记录应当纳入病历保存。",
        "正确", Difficulty.EASY,
        "死亡病例讨论记录是病历的重要组成部分，需要保存。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "患者自带药物可由护士直接给患者使用。",
        "错误", Difficulty.MEDIUM,
        "患者自带药物需经医师审核、药师确认后方可使用。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "医疗废物必须与生活垃圾分开收集。",
        "正确", Difficulty.EASY,
        "医疗废物必须与生活垃圾分开，分类收集。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", "《医疗机构病历管理规定》第十五条",
        "病历复印可以收取工本费。",
        "正确", Difficulty.EASY,
        "病历复印可收取工本费，具体标准按当地规定。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "会诊记录应当书写会诊意见和执行情况。",
        "正确", Difficulty.MEDIUM,
        "会诊记录应书写会诊医师的意见和科室执行情况。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "输血前交叉配血标本可以由卫生员送检。",
        "错误", Difficulty.MEDIUM,
        "输血标本应由医护人员送检，确保标本质量和患者安全。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", random.choice(REVIEW_CLAUSES),
        "护理记录可以由护工代写。",
        "错误", Difficulty.EASY,
        "护理记录必须由执业护士书写，护工无权书写。"
    ))

    q_counter += 1
    questions.append(generate_truefalse_question(
        f"R002-{q_counter}", "《处方管理办法》第三十二条",
        "处方点评是对不合理处方的分析和评价。",
        "正确", Difficulty.EASY,
        "处方点评是对处方质量和合理用药的分析评价。"
    ))

    # ===== 简答题 (约10道) =====

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", "《三级综合医院评审标准实施细则》第四章",
        "请简述医疗质量安全核心制度中三级查房制度的主要内容。",
        "详见评分标准",
        ["三级查房", "科主任/主任医师", "主治医师", "住院医师", "查房频率", "内容要求"],
        Difficulty.HARD,
        "参考答案：三级查房包括科主任或主任医师查房（每周至少1次）、主治医师查房（每日至少1次）、住院医师查房（每日至少2次）；内容包括查房记录、会诊意见、医嘱调整等。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", "《医院感染管理办法》第十一条",
        "请简述院感暴发报告流程和处置措施。",
        "详见评分标准",
        ["及时上报", "隔离患者", "流行病学调查", "采样检测", "终末消毒", "总结报告"],
        Difficulty.HARD,
        "参考答案：发现院感暴发应及时报告院感科，隔离相关患者，进行流行病学调查和采样检测，采取终末消毒措施，撰写总结报告。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", "《病历书写基本规范》第六条",
        "请简述病历书写规范中对知情同意书的基本要求。",
        "详见评分标准",
        ["书面告知", "患者签字", "代理人签字", "内容完整", "特殊情况", "替代方案"],
        Difficulty.MEDIUM,
        "参考答案：知情同意书应包含书面告知内容、患者或授权人签字、代理人关系说明、替代方案告知、拒绝治疗风险说明等。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", "《护理分级标准》第八条",
        "请简述护理分级中各级别的护理要求。",
        "详见评分标准",
        ["特级护理", "一级护理", "二级护理", "三级护理", "巡视时间", "护理内容"],
        Difficulty.MEDIUM,
        "参考答案：特级护理24小时监护；一级护理每1-2小时巡视；二级护理每3-4小时巡视；三级护理每日巡视1-2次；各级别护理内容和频次不同。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", "《抗菌药物临床应用管理办法》第二十四条",
        "请简述抗菌药物临床应用分级管理制度的主要内容。",
        "详见评分标准",
        ["非限制使用", "限制使用", "特殊使用", "处方权限", "会诊制度", "监测预警"],
        Difficulty.HARD,
        "参考答案：抗菌药物分为非限制使用、限制使用、特殊使用三级；不同级别对应不同处方权限；特殊使用需经会诊同意；建立监测预警机制。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", random.choice(REVIEW_CLAUSES),
        "请简述手术安全核查制度的主要内容。",
        "详见评分标准",
        ["三方核查", "麻醉前", "切开前", "离开手术室前", "安全核查表", "签字确认"],
        Difficulty.MEDIUM,
        "参考答案：手术安全核查由手术医师、麻醉医师、手术护士三方在麻醉前、切开前、离开手术室前三个时间点共同核查，内容包括患者身份、手术部位、手术方式等。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", random.choice(REVIEW_CLAUSES),
        "请简述医疗废物管理中分类收集的要求。",
        "详见评分标准",
        ["感染性废物", "病理性废物", "损伤性废物", "药物性废物", "化学性废物", "专用容器"],
        Difficulty.MEDIUM,
        "参考答案：医疗废物分为5类，需分类收集于专用容器和包装袋内，标识清晰，避免混放；损伤性废物需放入利器盒；交接登记完整。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", "《临床路径管理指导原则》第三章",
        "请简述临床路径管理的目的和实施步骤。",
        "详见评分标准",
        ["规范诊疗", "控制成本", "提高质量", "选择病种", "制定路径", "培训实施", "变异分析", "持续改进"],
        Difficulty.HARD,
        "参考答案：临床路径通过标准化诊疗流程规范医疗行为，控制医疗成本，提高医疗质量；步骤包括选择病种、制定路径、培训、实施、变异分析、持续改进。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", random.choice(REVIEW_CLAUSES),
        "请简述急诊绿色通道的开放范围和流程。",
        "详见评分标准",
        ["危重患者", "急性心肌梗死", "急性脑卒中", "急性创伤", "优先救治", "先救治后付费"],
        Difficulty.MEDIUM,
        "参考答案：绿色通道面向危重患者如急性心肌梗死、急性脑卒中、急性创伤等，开通后实行先救治后付费，优先检查、优先住院。"
    ))

    q_counter += 1
    questions.append(generate_essay_question(
        f"R003-{q_counter}", random.choice(REVIEW_CLAUSES),
        "请简述患者安全目标中身份识别与查对制度的基本要求。",
        "详见评分标准",
        ["两种方式识别", "反问式核对", "床号姓名", "出生日期", "住院号", "腕带识别"],
        Difficulty.MEDIUM,
        "参考答案：患者身份识别应使用两种以上方式（如姓名+出生日期），采用反问式核对（让患者自述姓名），危急情况下使用腕带识别。"
    ))

    # 创建题集
    question_set = QuestionSet(
        name="医院等级评审演练题库",
        description="模拟医院等级评审场景的演练题库，涵盖医院管理、院感控制、病案管理、护理管理、药事管理等",
        category="等级评审",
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
    qs = generate_review_questions()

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

    filepath = os.path.join(data_dir, "review_questions.json")
    save_question_set_to_file(qs, filepath)