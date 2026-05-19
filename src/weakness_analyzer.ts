import {
  getMostMissedQuestions,
  getSessionsByUsername,
  getUserStats,
  getAnswersBySessionId,
} from './database';
import { loadQuestionSet, getQuestionById } from './question_loader';

/**
 * Analyze weak areas for a user based on their practice history
 */
export function analyzeWeakAreas(
  username: string,
  questionSetPath: string = 'data/flying_inspection_questions.json'
): {
  totalMissed: number;
  weakClauses: Array<{ clause: string; missCount: number; totalAttempts: number; missRate: number }>;
  weakTypes: Record<string, number>;
  weakDifficulties: Record<string, number>;
  recommendedClause: string | null;
} {
  // Get most missed questions
  const missedQuestions = getMostMissedQuestions(username, 20);

  // Load question set to get clause info
  let questionSet;
  try {
    questionSet = loadQuestionSet(questionSetPath);
  } catch {
    // Try alternative path
    try {
      questionSet = loadQuestionSet('data/review_questions.json');
    } catch {
      return {
        totalMissed: missedQuestions.length,
        weakClauses: [],
        weakTypes: {},
        weakDifficulties: {},
        recommendedClause: null,
      };
    }
  }

  // Build question ID to details map
  const questionMap = new Map(
    questionSet.questions.map((q) => [q.id, q])
  );

  // Analyze weak clauses
  const clauseStats: Map<string, { miss: number; total: number }> = new Map();

  for (const missed of missedQuestions) {
    const question = questionMap.get(missed.question_id);
    if (question) {
      const clause = question.clause;
      const existing = clauseStats.get(clause) || { miss: 0, total: 0 };
      existing.miss += missed.miss_count;
      // Estimate total attempts
      existing.total += missed.miss_count * 3; // rough estimate
      clauseStats.set(clause, existing);
    }
  }

  const weakClauses = Array.from(clauseStats.entries())
    .map(([clause, stats]) => ({
      clause,
      missCount: stats.miss,
      totalAttempts: stats.total,
      missRate: stats.total > 0 ? Math.round((stats.miss / stats.total) * 100) : 0,
    }))
    .sort((a, b) => b.missCount - a.missCount);

  // Analyze weak question types
  const weakTypes: Record<string, number> = {};
  for (const missed of missedQuestions) {
    const question = questionMap.get(missed.question_id);
    if (question) {
      weakTypes[question.type] = (weakTypes[question.type] || 0) + missed.miss_count;
    }
  }

  // Analyze weak difficulty levels
  const weakDifficulties: Record<string, number> = {};
  for (const missed of missedQuestions) {
    const question = questionMap.get(missed.question_id);
    if (question) {
      weakDifficulties[question.difficulty] = (weakDifficulties[question.difficulty] || 0) + missed.miss_count;
    }
  }

  // Get the clause with highest miss count
  const recommendedClause = weakClauses.length > 0 ? weakClauses[0].clause : null;

  return {
    totalMissed: missedQuestions.length,
    weakClauses,
    weakTypes,
    weakDifficulties,
    recommendedClause,
  };
}

/**
 * Recommend questions based on weak areas
 */
export function recommendQuestions(
  username: string,
  count: number = 10,
  questionSetPath: string = 'data/flying_inspection_questions.json'
): Array<{
  question: {
    id: string;
    type: string;
    difficulty: string;
    clause: string;
    question: string;
    options?: string[];
    correctAnswer: string;
    keywords?: string[];
    relatedArticle: string;
  };
  reason: string;
}> {
  const weakness = analyzeWeakAreas(username, questionSetPath);

  if (weakness.totalMissed === 0) {
    return [];
  }

  // Load question set
  let questionSet;
  try {
    questionSet = loadQuestionSet(questionSetPath);
  } catch {
    try {
      questionSet = loadQuestionSet('data/review_questions.json');
    } catch {
      return [];
    }
  }

  // Filter questions based on weak areas
  const candidates = questionSet.questions.filter((q) => {
    // Prioritize questions from weak clauses
    if (weakness.recommendedClause && q.clause === weakness.recommendedClause) {
      return true;
    }
    // Also include questions from other weak clauses
    const isWeakClause = weakness.weakClauses.some((wc) => wc.clause === q.clause);
    if (isWeakClause) {
      return true;
    }
    // Include weak question types
    if (weakness.weakTypes[q.type]) {
      return true;
    }
    return false;
  });

  // Sort by priority: weak clause > weak type > difficulty
  const sorted = candidates.sort((a, b) => {
    // First prioritize by weak clause
    const aIsWeakClause = weakness.weakClauses.some((wc) => wc.clause === a.clause);
    const bIsWeakClause = weakness.weakClauses.some((wc) => wc.clause === b.clause);
    if (aIsWeakClause && !bIsWeakClause) return -1;
    if (!aIsWeakClause && bIsWeakClause) return 1;

    // Then by weak type
    const aWeakType = weakness.weakTypes[a.type] || 0;
    const bWeakType = weakness.weakTypes[b.type] || 0;
    if (aWeakType !== bWeakType) return bWeakType - aWeakType;

    // Then by difficulty (harder questions first if they're weak)
    const difficultyOrder = { hard: 3, medium: 2, easy: 1 };
    return (difficultyOrder[b.difficulty] || 0) - (difficultyOrder[a.difficulty] || 0);
  });

  // Take top N recommendations
  const recommendations = sorted.slice(0, count).map((q) => {
    let reason = '薄弱条款练习';
    if (weakness.recommendedClause === q.clause) {
      reason = `高频错项条款: ${q.clause}`;
    } else if (weakness.weakTypes[q.type]) {
      reason = `薄弱题型 (${q.type}) 强化`;
    }

    return {
      question: {
        id: q.id,
        type: q.type,
        difficulty: q.difficulty,
        clause: q.clause,
        question: q.content,  // Use 'question' for QuestionForDisplay compatibility
        options: q.options,
        correctAnswer: q.correct_answer,
        keywords: q.keywords,
        relatedArticle: q.clause,
      },
      reason,
    };
  });

  return recommendations;
}

/**
 * Print weakness analysis report
 */
export function printWeaknessReport(username: string, questionSetPath?: string): void {
  const weakness = analyzeWeakAreas(username, questionSetPath);

  console.log('\n========================================');
  console.log(`       弱项分析报告 - ${username}`);
  console.log('========================================');

  if (weakness.totalMissed === 0) {
    console.log('\n暂无错题记录，继续保持！');
    console.log('========================================\n');
    return;
  }

  console.log(`\n总错题数: ${weakness.totalMissed}`);

  if (weakness.weakClauses.length > 0) {
    console.log('\n--- 薄弱条款 (Top 5) ---');
    weakness.weakClauses.slice(0, 5).forEach((wc, i) => {
      console.log(`  ${i + 1}. [${wc.clause}] 错题率: ${wc.missRate}% (错${wc.missCount}次)`);
    });
  }

  if (Object.keys(weakness.weakTypes).length > 0) {
    console.log('\n--- 薄弱题型 ---');
    Object.entries(weakness.weakTypes).forEach(([type, count]) => {
      const typeNames: Record<string, string> = {
        choice: '选择题',
        truefalse: '判断题',
        essay: '简答题',
      };
      console.log(`  ${typeNames[type] || type}: 错 ${count} 次`);
    });
  }

  if (Object.keys(weakness.weakDifficulties).length > 0) {
    console.log('\n--- 薄弱难度 ---');
    Object.entries(weakness.weakDifficulties).forEach(([diff, count]) => {
      const diffNames: Record<string, string> = {
        easy: '简单',
        medium: '中等',
        hard: '困难',
      };
      console.log(`  ${diffNames[diff] || diff}: 错 ${count} 次`);
    });
  }

  console.log('\n========================================\n');
}

/**
 * Get practice recommendations summary
 */
export function getRecommendationSummary(username: string): string {
  const weakness = analyzeWeakAreas(username);

  if (weakness.totalMissed === 0) {
    return '暂无错题记录，保持良好状态！';
  }

  const parts: string[] = [];

  if (weakness.weakClauses.length > 0) {
    parts.push(`条款「${weakness.weakClauses[0].clause}」错题最多`);
  }

  const typeEntries = Object.entries(weakness.weakTypes);
  if (typeEntries.length > 0) {
    const worstType = typeEntries.sort((a, b) => b[1] - a[1])[0];
    const typeNames: Record<string, string> = {
      choice: '选择题',
      truefalse: '判断题',
      essay: '简答题',
    };
    parts.push(`建议加强 ${typeNames[worstType[0]] || worstType[0]} 练习`);
  }

  return parts.join('，') || '建议进行综合练习';
}