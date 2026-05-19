import chalk from 'chalk';
import { QuestionForDisplay } from './rich_output';

export interface DrillReport {
  sessionId: number;
  dept: string;
  userName: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  accuracy: number;
  averageTime: number;
  weakAreas: string[];
  score: number;
  maxScore: number;
}

export function generateReport(
  results: Array<{
    questionId: string;
    type: string;
    userAnswer: string;
    score: number;
    maxScore: number;
    timeSpent: number;
  }>,
  sessionId: number,
  dept: string,
  userName: string
): DrillReport {
  const totalQuestions = results.length;
  const correctCount = results.filter((r) => r.score === r.maxScore).length;
  const incorrectCount = totalQuestions - correctCount;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const totalTime = results.reduce((sum, r) => sum + r.timeSpent, 0);
  const averageTime = totalQuestions > 0 ? Math.round(totalTime / totalQuestions) : 0;
  const score = results.reduce((sum, r) => sum + r.score, 0);
  const maxScore = results.reduce((sum, r) => sum + r.maxScore, 0);

  // Identify weak areas (questions with low scores)
  const weakAreas: string[] = [];
  results.forEach((r, i) => {
    const percentage = (r.score / r.maxScore) * 100;
    if (percentage < 60) {
      weakAreas.push(`第${i + 1}题`);
    }
  });

  return {
    sessionId,
    dept,
    userName,
    totalQuestions,
    correctCount,
    incorrectCount,
    accuracy,
    averageTime,
    weakAreas,
    score,
    maxScore,
  };
}

export function printReport(report: DrillReport): void {
  console.log(chalk.bold.cyan('\n========================================'));
  console.log(chalk.bold.cyan('         练习报告'));
  console.log(chalk.bold.cyan('========================================'));

  console.log(chalk.white(`\n科室: ${report.dept}`));
  console.log(chalk.white(`练习者: ${report.userName}`));
  console.log(chalk.white(`练习时间: ${new Date().toLocaleString('zh-CN')}`));

  console.log(chalk.bold('\n--- 成绩统计 ---'));
  console.log(chalk.white(`题目总数: ${report.totalQuestions}`));
  console.log(chalk.green(`正确: ${report.correctCount}`));
  console.log(chalk.red(`错误: ${report.incorrectCount}`));
  console.log(chalk.bold(`正确率: ${report.accuracy}%`));

  console.log(chalk.bold('\n--- 时间统计 ---'));
  console.log(chalk.white(`总用时: ${report.averageTime * report.totalQuestions} 秒`));
  console.log(chalk.white(`平均每题: ${report.averageTime} 秒`));

  console.log(chalk.bold('\n--- 总得分 ---'));
  console.log(chalk.bold(`得分: ${report.score}/${report.maxScore}`));

  if (report.weakAreas.length > 0) {
    console.log(chalk.bold('\n--- 薄弱环节 ---'));
    report.weakAreas.forEach((area) => {
      console.log(chalk.yellow(`  ⚠ ${area}`));
    });
  }

  console.log(chalk.bold.cyan('\n========================================'));
  console.log(chalk.gray('报告已保存，可通过历史记录查看详情。\n'));
}

export function printDeptComparison(deptData: any[]): void {
  console.log(chalk.bold.cyan('\n========================================'));
  console.log(chalk.bold.cyan('         科室对比报告'));
  console.log(chalk.bold.cyan('========================================'));

  deptData.forEach((dept) => {
    console.log(chalk.white(`\n科室: ${dept.name}`));
    console.log(chalk.white(`  练习次数: ${dept.sessionCount}`));
    console.log(chalk.white(`  平均正确率: ${dept.avgAccuracy}%`));
    console.log(chalk.white(`  薄弱环节: ${dept.weakAreas.join(', ') || '无'}`));
  });
}

export function formatAccuracyColor(accuracy: number): string {
  if (accuracy >= 80) return chalk.green(`${accuracy}%`);
  if (accuracy >= 60) return chalk.yellow(`${accuracy}%`);
  return chalk.red(`${accuracy}%`);
}