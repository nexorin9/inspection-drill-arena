import { Question } from './question_loader';

export interface GradingResult {
  score: number;
  maxScore: number;
  percentage: number;
  isCorrect: boolean;
  feedback: string;
  keywordsMatched?: string[];
  similarityScore?: number;
}

/**
 * Grade a choice question
 */
export function gradeChoice(
  question: Question,
  userAnswer: string
): GradingResult {
  const correctAnswer = question.correct_answer.toUpperCase().trim();
  const userAnswerNormalized = userAnswer.toUpperCase().trim();
  const isCorrect = correctAnswer === userAnswerNormalized;

  return {
    score: isCorrect ? question.score : 0,
    maxScore: question.score,
    percentage: isCorrect ? 100 : 0,
    isCorrect,
    feedback: isCorrect
      ? '回答正确'
      : `回答错误。正确答案是：${question.correct_answer}`,
  };
}

/**
 * Grade a true/false question
 */
export function gradeTrueFalse(
  question: Question,
  userAnswer: string
): GradingResult {
  const normalizedUser = userAnswer.toUpperCase().trim();
  const normalizedCorrect = question.correct_answer.toUpperCase().trim();

  // Accept various forms: true/false, 正确/错误, T/F, 1/0, YES/NO
  const normalizeAnswer = (ans: string): boolean | null => {
    if (['TRUE', 'T', 'YES', '1', '正确', '对'].includes(ans)) return true;
    if (['FALSE', 'F', 'NO', '0', '错误', '错'].includes(ans)) return false;
    return null;
  };

  const userBool = normalizeAnswer(normalizedUser);
  const correctBool = normalizeAnswer(normalizedCorrect);

  if (userBool === null || correctBool === null) {
    return {
      score: 0,
      maxScore: question.score,
      percentage: 0,
      isCorrect: false,
      feedback: '答案格式无法识别',
    };
  }

  const isCorrect = userBool === correctBool;
  return {
    score: isCorrect ? question.score : 0,
    maxScore: question.score,
    percentage: isCorrect ? 100 : 0,
    isCorrect,
    feedback: isCorrect
      ? '回答正确'
      : `回答错误。正确答案是：${question.correct_answer}`,
  };
}

/**
 * Grade an essay question using keyword matching
 */
export function gradeEssay(
  question: Question,
  userAnswer: string
): GradingResult {
  if (!question.keywords || question.keywords.length === 0) {
    // Fallback: check if answer is not empty
    const isValid = userAnswer.trim().length > 0;
    return {
      score: isValid ? Math.round(question.score * 0.5) : 0,
      maxScore: question.score,
      percentage: isValid ? 50 : 0,
      isCorrect: isValid,
      feedback: isValid ? '作答有效，但未设置评分关键词' : '未作答',
    };
  }

  const userAnswerLower = userAnswer.toLowerCase();
  const keywordsLower = question.keywords.map(k => k.toLowerCase());

  let matchedCount = 0;
  const matchedKeywords: string[] = [];

  for (const keyword of keywordsLower) {
    if (userAnswerLower.includes(keyword)) {
      matchedCount++;
      matchedKeywords.push(keyword);
    }
  }

  const matchRatio = matchedCount / keywordsLower.length;
  const percentage = Math.round(matchRatio * 100);
  const score = Math.round(question.score * matchRatio);
  const isCorrect = matchRatio >= 0.6; // 60% threshold for correct

  let feedback = matchedCount > 0
    ? `匹配到 ${matchedCount}/${keywordsLower.length} 个关键词：${matchedKeywords.join(', ')}`
    : '未匹配到任何关键词';

  if (matchRatio >= 0.8) {
    feedback = `优秀！${feedback}。得分：${score}/${question.score}`;
  } else if (matchRatio >= 0.6) {
    feedback = `良好。${feedback}。得分：${score}/${question.score}`;
  } else if (matchRatio >= 0.3) {
    feedback = `一般。${feedback}。得分：${score}/${question.score}`;
  } else {
    feedback = `不足。${feedback}。得分：${score}/${question.score}`;
  }

  return {
    score,
    maxScore: question.score,
    percentage,
    isCorrect,
    feedback,
    keywordsMatched: matchedKeywords,
  };
}

/**
 * Calculate similarity score between two strings (simple Jaccard similarity)
 */
function calculateSimilarity(text1: string, text2: string): number {
  const tokens1 = new Set(text1.toLowerCase().split(/\s+/));
  const tokens2 = new Set(text2.toLowerCase().split(/\s+/));

  const intersection = new Set([...tokens1].filter(x => tokens2.has(x)));
  const union = new Set([...tokens1, ...tokens2]);

  return union.size > 0 ? intersection.size / union.size : 0;
}

/**
 * Grade essay with similarity scoring (alternative method)
 */
export function gradeEssayWithSimilarity(
  question: Question,
  userAnswer: string,
  referenceAnswer?: string
): GradingResult {
  const reference = referenceAnswer || question.correct_answer;
  const similarity = calculateSimilarity(userAnswer, reference);
  const percentage = Math.round(similarity * 100);
  const score = Math.round(question.score * similarity);
  const isCorrect = similarity >= 0.6;

  return {
    score,
    maxScore: question.score,
    percentage,
    isCorrect,
    feedback: `语义相似度：${percentage}%`,
    similarityScore: similarity,
  };
}

/**
 * Mock LLM scoring interface
 */
export interface LLMMockResponse {
  score: number;
  comment: string;
  improvement: string[];
}

/**
 * Mock LLM grading for essay questions
 */
export async function gradeWithLLMMock(
  question: Question,
  userAnswer: string
): Promise<LLMMockResponse> {
  // Simulate async LLM call
  await new Promise(resolve => setTimeout(resolve, 100));

  // First do keyword grading
  const keywordResult = gradeEssay(question, userAnswer);

  // Generate mock LLM comment based on the grading result
  const comment = generateMockComment(question, userAnswer, keywordResult);

  return {
    score: keywordResult.score,
    comment,
    improvement: keywordResult.keywordsMatched || [],
  };
}

/**
 * Generate mock LLM comment
 */
function generateMockComment(
  question: Question,
  userAnswer: string,
  result: GradingResult
): string {
  const { percentage, keywordsMatched } = result;

  if (percentage >= 80) {
    return '回答质量高，要点覆盖全面，语言表达清晰。建议继续保持规范的作答习惯。';
  } else if (percentage >= 60) {
    return '回答基本完整，但部分要点有待加强。建议参考标准答案补充相关内容。';
  } else if (percentage >= 30) {
    return '回答存在明显遗漏，关键要点未充分展开。建议根据标准答案梳理答题思路。';
  } else {
    if (userAnswer.trim().length === 0) {
      return '未作回答，请认真学习相关条款内容后重新练习。';
    }
    return '回答偏离主题，要点缺失严重。建议重新学习飞检相关条款和标准应答要点。';
  }
}

/**
 * Main grading function - routes to appropriate grading method based on question type
 */
export function gradeQuestion(
  question: Question,
  userAnswer: string
): GradingResult {
  switch (question.type) {
    case 'choice':
      return gradeChoice(question, userAnswer);
    case 'truefalse':
      return gradeTrueFalse(question, userAnswer);
    case 'essay':
      return gradeEssay(question, userAnswer);
    default:
      return {
        score: 0,
        maxScore: question.score,
        percentage: 0,
        isCorrect: false,
        feedback: `未知题型：${question.type}`,
      };
  }
}

/**
 * Grade multiple questions and return summary
 */
export function gradeQuestions(
  questions: Question[],
  answers: string[]
): {
  results: GradingResult[];
  totalScore: number;
  maxTotalScore: number;
  overallPercentage: number;
  correctCount: number;
} {
  const results = questions.map((q, i) => gradeQuestion(q, answers[i] || ''));

  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const maxTotalScore = results.reduce((sum, r) => sum + r.maxScore, 0);
  const correctCount = results.filter(r => r.isCorrect).length;

  return {
    results,
    totalScore,
    maxTotalScore,
    overallPercentage: maxTotalScore > 0 ? Math.round((totalScore / maxTotalScore) * 100) : 0,
    correctCount,
  };
}