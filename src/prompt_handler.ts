import inquirer from 'inquirer';

/**
 * 超时配置接口
 */
export interface TimeoutConfig {
  enabled: boolean;
  seconds: number;
}

/**
 * 问题结果接口
 */
export interface QuestionResult {
  answer: string;
  timedOut: boolean;
  timeSpent: number;
}

/**
 * 题目类型
 */
export type QuestionType = 'choice' | 'truefalse' | 'essay';

/**
 * 交互式提问函数（带超时控制）
 * @param questionText 题目文本
 * @param type 题目类型
 * @param options 选择题选项（仅 choice 类型需要）
 * @param timeoutConfig 超时配置
 * @returns 用户作答结果
 */
export async function askQuestion(
  questionText: string,
  type: QuestionType,
  options: string[] = [],
  timeoutConfig: TimeoutConfig = { enabled: false, seconds: 30 }
): Promise<QuestionResult> {
  const startTime = Date.now();

  if (type === 'choice' && options.length > 0) {
    // 选择题使用 rawlist 类型
    const { selected } = await inquirer.prompt([
      {
        type: 'rawlist',
        name: 'selected',
        message: questionText,
        choices: options
      }
    ]);
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    return {
      answer: selected,
      timedOut: false,
      timeSpent
    };
  } else if (type === 'truefalse') {
    // 判断题使用 rawlist 类型
    const { selected } = await inquirer.prompt([
      {
        type: 'rawlist',
        name: 'selected',
        message: questionText,
        choices: ['正确', '错误']
      }
    ]);
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    return {
      answer: selected,
      timedOut: false,
      timeSpent
    };
  } else {
    // 简答题使用 input 类型
    const { answer } = await inquirer.prompt([
      {
        type: 'input',
        name: 'answer',
        message: questionText,
        validate: (input: string) => {
          if (timeoutConfig.enabled && input.trim().length === 0) {
            return '作答不能为空';
          }
          return true;
        }
      }
    ]);
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    return {
      answer,
      timedOut: false,
      timeSpent
    };
  }
}

/**
 * 带超时的提问（使用 Promise.race 实现超时控制）
 * 注意：此为简化实现，实际超时需要借助外部计时器
 * @param questionText 题目文本
 * @param type 题目类型
 * @param options 选择题选项
 * @param timeoutSeconds 超时秒数
 * @returns 用户作答结果或超时标记
 */
export async function askQuestionWithTimeout(
  questionText: string,
  type: QuestionType,
  options: string[] = [],
  timeoutSeconds: number = 30
): Promise<QuestionResult> {
  const timeoutPromise = new Promise<QuestionResult>((resolve) => {
    setTimeout(() => {
      resolve({
        answer: '',
        timedOut: true,
        timeSpent: timeoutSeconds
      });
    }, timeoutSeconds * 1000);
  });

  const normalPromise = askQuestion(questionText, type, options, {
    enabled: true,
    seconds: timeoutSeconds
  });

  return Promise.race([normalPromise, timeoutPromise]);
}

/**
 * 处理超时情况的函数
 * @param result 问题结果
 * @param onTimeout 超时时执行的回调
 * @returns 处理后的作答结果
 */
export function handleTimeout(
  result: QuestionResult,
  onTimeout?: () => void
): QuestionResult {
  if (result.timedOut) {
    if (onTimeout) {
      onTimeout();
    }
    console.log('\n⚠️ 作答超时，系统已记录超时标记。');
  }
  return result;
}

/**
 * 计算超时扣分
 * @param baseScore 基础分
 * @param timeSpent 实际用时（秒）
 * @param maxTime 最大允许时间（秒）
 * @param timeoutPenaltyRatio 超时扣分比例（默认 20%）
 * @returns 扣分后的分数
 */
export function calculateTimeoutPenalty(
  baseScore: number,
  timeSpent: number,
  maxTime: number,
  timeoutPenaltyRatio: number = 0.2
): number {
  if (timeSpent <= maxTime) {
    return baseScore;
  }

  const overtime = timeSpent - maxTime;
  // 每超时 10 秒扣除额外 10% 的分数
  const extraPenalty = Math.floor(overtime / 10) * 0.1;
  const totalPenalty = Math.min(timeoutPenaltyRatio + extraPenalty, 0.5); // 最多扣 50%

  return Math.round(baseScore * (1 - totalPenalty));
}

/**
 * 格式化时间为 mm:ss 格式
 * @param seconds 秒数
 * @returns 格式化字符串
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}