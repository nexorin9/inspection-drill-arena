import inquirer from 'inquirer';
import { loadQuestionSet, getQuestionById, getRandomQuestions, loadCustomQuestionSet, listAvailableQuestionSets, validateQuestionSet } from './question_loader';
import { gradeChoice, gradeTrueFalse, gradeEssay } from './scorer';
import { initDatabase, saveSession, saveAnswer } from './database';
import { printQuestion, printOptions, printScore } from './rich_output';
import { generateReport, printReport } from './report';
import { queryByDept, queryByUser, queryByDateRange } from './history';
import { printWeaknessReport, recommendQuestions, getRecommendationSummary } from './weakness_analyzer';
import { exportSessionsToCsv, exportSessionToCsv } from './database';

// CLI argument parsing
interface CLIArgs {
  questionSet?: string;
  customPath?: string;
  skipInteractive?: boolean;
}

function parseCLIArgs(): CLIArgs {
  const args: CLIArgs = {};
  const argv = process.argv.slice(2);

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--question-set' || arg === '-q') {
      args.questionSet = argv[i + 1];
      i++;
    } else if (arg === '--custom-path' || arg === '-c') {
      args.customPath = argv[i + 1];
      i++;
    } else if (arg === '--skip' || arg === '-s') {
      args.skipInteractive = true;
    }
  }

  return args;
}

let currentSessionId: number | null = null;

export async function mainMenu(): Promise<string> {
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: '飞检应答演练场',
      choices: [
        { name: '开始练习', value: 'drill' },
        { name: '弱项推荐练习', value: 'recommend' },
        { name: '历史记录', value: 'history' },
        { name: '导出报告', value: 'export' },
        { name: '题库管理', value: 'manage' },
        { name: '退出', value: 'exit' }
      ]
    }
  ]);
  return action;
}

export async function selectQuestionSet(defaultSet?: string): Promise<{ questionSet: string; customPath?: string }> {
  // If a default is provided via CLI, use it directly
  if (defaultSet && ['flying_inspection', 'review', 'custom'].includes(defaultSet)) {
    if (defaultSet === 'custom') {
      // For custom, we need to know the path - ask interactively or use CLI-provided path
      const cliArgs = parseCLIArgs();
      if (cliArgs.customPath) {
        return { questionSet: 'custom', customPath: cliArgs.customPath };
      }
    }
    return { questionSet: defaultSet };
  }

  const { questionSet } = await inquirer.prompt([
    {
      type: 'list',
      name: 'questionSet',
      message: '选择题库',
      choices: [
        { name: '飞行检查题库', value: 'flying_inspection' },
        { name: '等级评审题库', value: 'review' },
        { name: '自定义题库', value: 'custom' }
      ]
    }
  ]);

  // If custom is selected, ask for the file path
  if (questionSet === 'custom') {
    const availableFiles = listAvailableQuestionSets();
    const choices = [
      { name: '输入自定义路径', value: 'input' },
      ...availableFiles.map(f => ({ name: f, value: f }))
    ];

    const { pathChoice } = await inquirer.prompt([
      {
        type: 'list',
        name: 'pathChoice',
        message: '选择或输入题库文件',
        choices
      }
    ]);

    if (pathChoice === 'input') {
      const { customPath } = await inquirer.prompt([
        {
          type: 'input',
          name: 'customPath',
          message: '请输入自定义题库文件路径:',
          validate: async (v) => {
            if (!v.trim()) return '请输入路径';
            const validation = validateQuestionSet(v);
            return validation.valid || validation.error;
          }
        }
      ]);
      return { questionSet: 'custom', customPath };
    }

    return { questionSet: 'custom', customPath: pathChoice };
  }

  return { questionSet };
}

export async function startDrill(questionSetOverride?: string, customPathOverride?: string): Promise<void> {
  // Use CLI args if available
  const cliArgs = parseCLIArgs();
  const questionSetToUse = questionSetOverride || cliArgs.questionSet;
  const customPathToUse = customPathOverride || cliArgs.customPath;

  const { questionSet, customPath } = await selectQuestionSet(questionSetToUse);
  const effectiveCustomPath = customPathToUse || customPath;

  // Determine file path based on selection
  let filePath: string;
  if (questionSet === 'flying_inspection') {
    filePath = 'data/flying_inspection_questions.json';
  } else if (questionSet === 'review') {
    filePath = 'data/review_questions.json';
  } else {
    filePath = effectiveCustomPath || 'data/custom_questions.json';
  }

  // Load questions from question set file
  let questionSetData;
  try {
    if (questionSet === 'custom' && effectiveCustomPath) {
      questionSetData = loadCustomQuestionSet(effectiveCustomPath);
      console.log(`已加载自定义题库: ${effectiveCustomPath}`);
    } else {
      questionSetData = loadQuestionSet(filePath);
    }
  } catch (error) {
    console.log(`题库文件不存在或无法加载: ${filePath}`);
    console.log('请检查文件路径是否正确，或先运行 Python 生成题库。');
    return;
  }

  const questions = questionSetData.questions;
  if (questions.length === 0) {
    console.log('题库为空，请先生成题库。');
    return;
  }

  const { count } = await inquirer.prompt([
    {
      type: 'number',
      name: 'count',
      message: '选择题目数量',
      default: 10,
      min: 1,
      max: Math.min(50, questions.length)
    }
  ]);

  // Shuffle and select random questions
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  const selectedQuestions = shuffled.slice(0, count);

  // Initialize database
  initDatabase();

  // Get user info
  const { dept, userName } = await inquirer.prompt([
    {
      type: 'input',
      name: 'dept',
      message: '科室名称:',
      validate: (v) => v.trim().length > 0 || '请输入科室名称'
    },
    {
      type: 'input',
      name: 'userName',
      message: '练习者姓名:',
      validate: (v) => v.trim().length > 0 || '请输入姓名'
    }
  ]);

  console.log(`\n开始练习：共 ${count} 题，请准备。\n`);

  const results: Array<{
    questionId: string;
    type: string;
    userAnswer: string;
    score: number;
    maxScore: number;
    timeSpent: number;
  }> = [];

  const startTime = Date.now();

  for (let i = 0; i < selectedQuestions.length; i++) {
    const q = selectedQuestions[i];
    printQuestion(i + 1, {
      id: q.id,
      type: q.type,
      difficulty: q.difficulty,
      question: q.content,
      options: q.options,
      correctAnswer: q.correct_answer,
      keywords: q.keywords,
      relatedArticle: q.clause
    });

    if (q.type === 'choice') {
      printOptions(q.options || []);
    } else if (q.type === 'truefalse') {
      printOptions(['正确', '错误']);
    }

    const qStartTime = Date.now();

    const { answer } = await inquirer.prompt([
      {
        type: 'input',
        name: 'answer',
        message: '请输入答案:',
      }
    ]);

    const timeSpent = Math.round((Date.now() - qStartTime) / 1000);

    let result;
    if (q.type === 'choice') {
      result = gradeChoice(q, answer);
    } else if (q.type === 'truefalse') {
      result = gradeTrueFalse(q, answer);
    } else {
      result = gradeEssay(q, answer);
    }

    results.push({
      questionId: q.id,
      type: q.type,
      userAnswer: answer,
      score: result.score,
      maxScore: result.maxScore,
      timeSpent
    });

    printScore(result, {
      id: q.id,
      type: q.type,
      difficulty: q.difficulty,
      question: q.content,
      options: q.options,
      correctAnswer: q.correct_answer,
      keywords: q.keywords,
      relatedArticle: q.clause
    });
    console.log('');
  }

  // Calculate session stats
  const totalTime = Math.round((Date.now() - startTime) / 1000);
  const correctCount = results.filter((r) => r.score === r.maxScore).length;
  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const maxTotalScore = results.reduce((sum, r) => sum + r.maxScore, 0);
  const percentage = maxTotalScore > 0 ? Math.round((totalScore / maxTotalScore) * 100) : 0;

  // Save session to database
  const now = new Date().toISOString();
  const sessionId = saveSession({
    username: userName,
    dept,
    question_set: questionSet,
    question_count: count,
    correct_count: correctCount,
    total_score: totalScore,
    max_score: maxTotalScore,
    percentage,
    duration_seconds: totalTime,
    started_at: now,
    finished_at: now
  });

  // Save individual answers
  for (const r of results) {
    saveAnswer({
      session_id: sessionId,
      question_id: r.questionId,
      user_answer: r.userAnswer,
      is_correct: r.score === r.maxScore,
      score: r.score,
      max_score: r.maxScore,
      answered_at: now
    });
  }

  // Generate and print report
  const report = generateReport(results, sessionId, dept, userName);
  printReport(report);
}

export async function recommendDrill(): Promise<void> {
  // Get username for analysis
  const { userName } = await inquirer.prompt([
    {
      type: 'input',
      name: 'userName',
      message: '练习者姓名:',
      validate: (v) => v.trim().length > 0 || '请输入姓名'
    }
  ]);

  // Get weakness analysis
  printWeaknessReport(userName);

  // Ask if user wants to practice recommended questions
  const { wantPractice } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'wantPractice',
      message: '是否开始针对弱项的推荐练习?',
      default: true
    }
  ]);

  if (!wantPractice) {
    return;
  }

  // Get recommended questions
  const recommendations = recommendQuestions(userName, 10);
  if (recommendations.length === 0) {
    console.log('\n暂无推荐题目（可能没有足够的练习历史）。');
    console.log('请先进行一些练习后再来。\n');
    return;
  }

  console.log(`\n已为您准备 ${recommendations.length} 道推荐练习题，请准备。\n`);

  initDatabase();

  // Get dept info
  const { dept } = await inquirer.prompt([
    {
      type: 'input',
      name: 'dept',
      message: '科室名称:',
      validate: (v) => v.trim().length > 0 || '请输入科室名称'
    }
  ]);

  const results: Array<{
    questionId: string;
    type: string;
    userAnswer: string;
    score: number;
    maxScore: number;
    timeSpent: number;
  }> = [];

  const startTime = Date.now();

  for (let i = 0; i < recommendations.length; i++) {
    const rec = recommendations[i];
    const q = rec.question;

    printQuestion(i + 1, q);

    if (q.type === 'choice' && q.options) {
      printOptions(q.options);
    } else if (q.type === 'truefalse') {
      printOptions(['正确', '错误']);
    }

    const qStartTime = Date.now();

    const { answer } = await inquirer.prompt([
      {
        type: 'input',
        name: 'answer',
        message: '请输入答案:',
      }
    ]);

    const timeSpent = Math.round((Date.now() - qStartTime) / 1000);

    let result;
    if (q.type === 'choice') {
      result = gradeChoice({ ...q, options: q.options } as any, answer);
    } else if (q.type === 'truefalse') {
      result = gradeTrueFalse({ ...q } as any, answer);
    } else {
      result = gradeEssay({ ...q } as any, answer);
    }

    results.push({
      questionId: q.id,
      type: q.type,
      userAnswer: answer,
      score: result.score,
      maxScore: result.maxScore,
      timeSpent
    });

    printScore(result, q);
    console.log(`  [推荐原因: ${rec.reason}]`);
    console.log('');
  }

  // Calculate session stats
  const totalTime = Math.round((Date.now() - startTime) / 1000);
  const correctCount = results.filter((r) => r.score === r.maxScore).length;
  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const maxTotalScore = results.reduce((sum, r) => sum + r.maxScore, 0);
  const percentage = maxTotalScore > 0 ? Math.round((totalScore / maxTotalScore) * 100) : 0;

  // Save session to database
  const now = new Date().toISOString();
  const sessionId = saveSession({
    username: userName,
    dept,
    question_set: 'recommend',
    question_count: recommendations.length,
    correct_count: correctCount,
    total_score: totalScore,
    max_score: maxTotalScore,
    percentage,
    duration_seconds: totalTime,
    started_at: now,
    finished_at: now
  });

  // Save individual answers
  for (const r of results) {
    saveAnswer({
      session_id: sessionId,
      question_id: r.questionId,
      user_answer: r.userAnswer,
      is_correct: r.score === r.maxScore,
      score: r.score,
      max_score: r.maxScore,
      answered_at: now
    });
  }

  // Generate and print report
  const report = generateReport(results, sessionId, dept, userName);
  printReport(report);
}

export async function showHistory(): Promise<void> {
  const { queryType } = await inquirer.prompt([
    {
      type: 'list',
      name: 'queryType',
      message: '查询方式',
      choices: [
        { name: '按科室查询', value: 'dept' },
        { name: '按人员查询', value: 'user' },
        { name: '按日期范围查询', value: 'date' },
        { name: '返回主菜单', value: 'back' }
      ]
    }
  ]);

  if (queryType === 'back') return;

  switch (queryType) {
    case 'dept': {
      const { deptName } = await inquirer.prompt([
        { type: 'input', name: 'deptName', message: '科室名称:' }
      ]);
      const records = queryByDept(deptName);
      if (records.length === 0) {
        console.log('\n没有找到该科室的练习记录。');
      } else {
        console.log(`\n科室 ${deptName} 的练习记录:`);
        records.forEach((r) => {
          console.log(`  ${r.date} - ${r.userName} - 正确率: ${r.accuracy}%`);
        });
      }
      break;
    }
    case 'user': {
      const { userName } = await inquirer.prompt([
        { type: 'input', name: 'userName', message: '练习者姓名:' }
      ]);
      const records = queryByUser(userName);
      if (records.length === 0) {
        console.log('\n没有找到该练习者的记录。');
      } else {
        console.log(`\n练习者 ${userName} 的练习记录:`);
        records.forEach((r) => {
          console.log(`  ${r.date} - ${r.dept} - 正确率: ${r.accuracy}%`);
        });
      }
      break;
    }
    case 'date': {
      const { startDate, endDate } = await inquirer.prompt([
        { type: 'input', name: 'startDate', message: '开始日期 (YYYY-MM-DD):' },
        { type: 'input', name: 'endDate', message: '结束日期 (YYYY-MM-DD):' }
      ]);
      const records = queryByDateRange(startDate, endDate);
      if (records.length === 0) {
        console.log('\n没有找到该日期范围内的记录。');
      } else {
        console.log(`\n${startDate} 至 ${endDate} 的练习记录:`);
        records.forEach((r) => {
          console.log(`  ${r.date} - ${r.dept} - ${r.userName} - 正确率: ${r.accuracy}%`);
        });
      }
      break;
    }
  }
}

export async function exportData(): Promise<void> {
  const { exportType } = await inquirer.prompt([
    {
      type: 'list',
      name: 'exportType',
      message: '导出类型',
      choices: [
        { name: '导出所有练习记录 (CSV)', value: 'all' },
        { name: '导出科室报告 (CSV)', value: 'dept' },
        { name: '导出个人报告 (CSV)', value: 'personal' },
        { name: '返回主菜单', value: 'back' }
      ]
    }
  ]);

  if (exportType === 'back') return;

  try {
    if (exportType === 'all') {
      const filePath = exportSessionsToCsv();
      console.log(`已导出所有练习记录: ${filePath}`);
    } else if (exportType === 'dept') {
      const { deptName } = await inquirer.prompt([
        { type: 'input', name: 'deptName', message: '请输入科室名称:' }
      ]);
      const { exportDeptCsv } = require('./database');
      const filePath = exportDeptCsv(deptName);
      console.log(`已导出科室报告: ${filePath}`);
    } else if (exportType === 'personal') {
      const { userName } = await inquirer.prompt([
        { type: 'input', name: 'userName', message: '请输入练习者姓名:' }
      ]);
      const { getSessionsByUsername, exportSessionToCsv } = require('./database');
      const sessions = getSessionsByUsername(userName);
      if (sessions.length === 0) {
        console.log('未找到该练习者的记录。');
      } else {
        // Export the most recent session
        const filePath = exportSessionToCsv(sessions[0].id!);
        console.log(`已导出个人报告: ${filePath}`);
      }
    }
  } catch (error) {
    console.error('导出失败:', error);
  }
}

export async function manageQuestionSets(): Promise<void> {
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: '题库管理',
      choices: [
        { name: '查看题库列表', value: 'list' },
        { name: '切换默认题库', value: 'switch' },
        { name: '验证题库文件', value: 'validate' },
        { name: '返回主菜单', value: 'back' }
      ]
    }
  ]);

  if (action === 'back') return;

  if (action === 'list') {
    const availableFiles = listAvailableQuestionSets();
    console.log('\n可用题库:');
    console.log('  1. flying_inspection - 飞行检查题库 (data/flying_inspection_questions.json)');
    console.log('  2. review - 等级评审题库 (data/review_questions.json)');
    console.log('  3. custom - 自定义题库 (需指定路径)');
    if (availableFiles.length > 0) {
      console.log('\n在 data/ 目录下发现的题库文件:');
      availableFiles.forEach((f, i) => {
        console.log(`  ${i + 4}. ${f}`);
      });
    }
    console.log('\n使用 --question-set 参数可在命令行指定题库:');
    console.log('  drill --question-set flying_inspection');
    console.log('  drill --question-set review');
    console.log('  drill --question-set custom --custom-path <文件路径>');
  } else if (action === 'switch') {
    const { newDefault } = await inquirer.prompt([
      {
        type: 'list',
        name: 'newDefault',
        message: '选择默认题库',
        choices: [
          { name: '飞行检查题库', value: 'flying_inspection' },
          { name: '等级评审题库', value: 'review' }
        ]
      }
    ]);
    console.log(`\n已将默认题库切换为: ${newDefault}`);
    console.log('下次练习时将自动使用该题库，或使用 --question-set 参数覆盖。');
  } else if (action === 'validate') {
    const { fileToValidate } = await inquirer.prompt([
      {
        type: 'input',
        name: 'fileToValidate',
        message: '请输入要验证的题库文件路径:',
        default: 'data/flying_inspection_questions.json'
      }
    ]);
    const result = validateQuestionSet(fileToValidate);
    if (result.valid) {
      console.log(`\n✓ 题库文件有效: ${fileToValidate}`);
    } else {
      console.log(`\n✗ 题库文件无效: ${result.error}`);
    }
  }
}

export async function runCLI(): Promise<void> {
  console.log('========================================');
  console.log('       飞检应答演练场 v1.0');
  console.log('========================================\n');

  // Check for CLI arguments to run in non-interactive mode
  const cliArgs = parseCLIArgs();

  if (cliArgs.questionSet) {
    // Non-interactive mode: run drill directly with specified question set
    console.log(`命令行模式: 使用题库 ${cliArgs.questionSet}`);
    if (cliArgs.customPath) {
      console.log(`自定义路径: ${cliArgs.customPath}`);
    }
    await startDrill(cliArgs.questionSet, cliArgs.customPath);
    return;
  }

  // Interactive menu mode
  while (true) {
    const action = await mainMenu();

    switch (action) {
      case 'drill':
        await startDrill();
        break;
      case 'recommend':
        await recommendDrill();
        break;
      case 'history':
        await showHistory();
        break;
      case 'export':
        await exportData();
        break;
      case 'manage':
        await manageQuestionSets();
        break;
      case 'exit':
        console.log('感谢使用，再见！');
        process.exit(0);
    }
  }
}

// Main entry point
if (require.main === module) {
  runCLI().catch((err) => {
    console.error('CLI 运行错误:', err);
    process.exit(1);
  });
}