import {
  getSessionsByUsername,
  getSessionsByDept,
  getSessionsByDateRange,
  getSessionById,
  getAnswersBySessionId,
  getUserStats,
  getDeptStats,
  exportSessionToCsv,
} from './database';

/**
 * Query practice history by department name
 */
export function queryByDept(deptName: string): Array<{
  date: string;
  userName: string;
  accuracy: number;
  questionCount: number;
}> {
  const sessions = getSessionsByDept(deptName);
  return sessions.map((s) => ({
    date: s.started_at,
    userName: s.username,
    accuracy: s.percentage,
    questionCount: s.question_count,
  }));
}

/**
 * Query practice history by username
 */
export function queryByUser(userName: string): Array<{
  date: string;
  dept: string;
  accuracy: number;
  questionCount: number;
}> {
  const sessions = getSessionsByUsername(userName);
  return sessions.map((s) => ({
    date: s.started_at,
    dept: s.dept,
    accuracy: s.percentage,
    questionCount: s.question_count,
  }));
}

/**
 * Query practice history by date range
 */
export function queryByDateRange(
  startDate: string,
  endDate: string
): Array<{
  date: string;
  userName: string;
  dept: string;
  accuracy: number;
  questionCount: number;
}> {
  const sessions = getSessionsByDateRange(startDate, endDate);
  return sessions.map((s) => ({
    date: s.started_at,
    userName: s.username,
    dept: s.dept,
    accuracy: s.percentage,
    questionCount: s.question_count,
  }));
}

/**
 * Get detailed session information
 */
export function getSessionDetail(
  sessionId: number
): {
  session: {
    id: number;
    username: string;
    dept: string;
    questionSet: string;
    startedAt: string;
    finishedAt: string;
    correctCount: number;
    totalScore: number;
    maxScore: number;
    percentage: number;
  };
  answers: Array<{
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
    score: number;
    maxScore: number;
    answeredAt: string;
  }>;
} | null {
  const session = getSessionById(sessionId);
  if (!session) return null;

  const answers = getAnswersBySessionId(sessionId);

  return {
    session: {
      id: session.id!,
      username: session.username,
      dept: session.dept,
      questionSet: session.question_set,
      startedAt: session.started_at,
      finishedAt: session.finished_at,
      correctCount: session.correct_count,
      totalScore: session.total_score,
      maxScore: session.max_score,
      percentage: session.percentage,
    },
    answers: answers.map((a) => ({
      questionId: a.question_id,
      userAnswer: a.user_answer,
      isCorrect: Boolean(a.is_correct),
      score: a.score,
      maxScore: a.max_score,
      answeredAt: a.answered_at,
    })),
  };
}

/**
 * Print session detail to console
 */
export function printSessionDetail(detail: ReturnType<typeof getSessionDetail>): void {
  if (!detail) {
    console.log('未找到该练习记录。');
    return;
  }

  const { session, answers } = detail;

  console.log('\n========================================');
  console.log('         练习详情');
  console.log('========================================');
  console.log(`\n科室: ${session.dept}`);
  console.log(`练习者: ${session.username}`);
  console.log(`开始时间: ${session.startedAt}`);
  console.log(`结束时间: ${session.finishedAt}`);
  console.log(`正确率: ${session.percentage}%`);
  console.log(`得分: ${session.totalScore}/${session.maxScore}`);

  console.log('\n--- 答题详情 ---');
  answers.forEach((a, i) => {
    const status = a.isCorrect ? '✓' : '✗';
    console.log(
      `  ${i + 1}. [${status}] ${a.questionId} - 得分: ${a.score}/${a.maxScore}`
    );
    console.log(`     你的答案: ${a.userAnswer}`);
  });

  console.log('\n========================================\n');
}

/**
 * Get user statistics
 */
export function getUserStatistics(userName: string): {
  totalSessions: number;
  totalQuestions: number;
  totalCorrect: number;
  averagePercentage: number;
  totalTimeSeconds: number;
} {
  const stats = getUserStats(userName);
  return {
    totalSessions: stats.total_sessions,
    totalQuestions: stats.total_questions,
    totalCorrect: stats.total_correct,
    averagePercentage: stats.average_percentage,
    totalTimeSeconds: stats.total_time_seconds,
  };
}

/**
 * Get department statistics
 */
export function getDepartmentStatistics(deptName: string): {
  totalSessions: number;
  totalQuestions: number;
  totalCorrect: number;
  averagePercentage: number;
  uniqueUsers: number;
} {
  const stats = getDeptStats(deptName);
  return {
    totalSessions: stats.total_sessions,
    totalQuestions: stats.total_questions,
    totalCorrect: stats.total_correct,
    averagePercentage: stats.average_percentage,
    uniqueUsers: stats.unique_users,
  };
}

/**
 * Export session to CSV file
 */
export function exportSession(sessionId: number, filePath?: string): string {
  return exportSessionToCsv(sessionId, filePath);
}