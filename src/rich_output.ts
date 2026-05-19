import chalk from 'chalk';

/**
 * Question display interface
 */
export interface QuestionForDisplay {
  id: string;
  type: string;
  difficulty?: string;
  question: string;
  options?: string[];
  correctAnswer?: string | string[];
  keywords?: string[];
  relatedArticle?: string;
}

/**
 * Print question with highlight
 */
export function printQuestion(index: number, q: QuestionForDisplay): void {
  console.log('');
  const difficultyTag = q.difficulty ? `[${q.difficulty}]` : '';
  console.log(chalk.bold(`【第 ${index} 题】${difficultyTag}`));
  console.log(chalk.cyan(q.question));
}

/**
 * Print options with colors
 */
export function printOptions(options: string[]): void {
  if (!options || options.length === 0) return;

  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  options.forEach((opt, i) => {
    const label = letters[i] || String(i + 1);
    console.log(chalk.yellow(`  ${label}. ${opt}`));
  });
}

/**
 * Print score result with visual feedback
 */
export function printScore(
  result: { score: number; maxScore: number; comment?: string },
  q: QuestionForDisplay
): void {
  const percentage = Math.round((result.score / result.maxScore) * 100);

  if (percentage >= 80) {
    console.log(chalk.green(`\n✓ 得分: ${result.score}/${result.maxScore} (${percentage}%)`));
  } else if (percentage >= 60) {
    console.log(chalk.yellow(`\n⚠ 得分: ${result.score}/${result.maxScore} (${percentage}%)`));
  } else {
    console.log(chalk.red(`\n✗ 得分: ${result.score}/${result.maxScore} (${percentage}%)`));
  }

  if (result.comment) {
    console.log(chalk.gray(`  评语: ${result.comment}`));
  }

  // Show correct answer for non-essay questions
  if (q.type !== 'essay' && q.correctAnswer) {
    const answer = Array.isArray(q.correctAnswer) ? q.correctAnswer.join(', ') : q.correctAnswer;
    console.log(chalk.gray(`  标准答案: ${answer}`));
  }

  // Show keywords for essay questions
  if (q.type === 'essay' && q.keywords && q.keywords.length > 0) {
    console.log(chalk.gray(`  参考关键词: ${q.keywords.join(', ')}`));
  }
}

/**
 * Print header with chalk styling
 */
export function printHeader(title: string): void {
  console.log(chalk.cyan.bold('========================================'));
  console.log(chalk.cyan.bold(`  ${title}`));
  console.log(chalk.cyan.bold('========================================'));
}

/**
 * Print sub-header
 */
export function printSubHeader(title: string): void {
  console.log(chalk.bold(`\n--- ${title} ---\n`));
}

/**
 * Print success message
 */
export function printSuccess(message: string): void {
  console.log(chalk.green(`✓ ${message}`));
}

/**
 * Print error message
 */
export function printError(message: string): void {
  console.log(chalk.red(`✗ ${message}`));
}

/**
 * Print warning message
 */
export function printWarning(message: string): void {
  console.log(chalk.yellow(`⚠ ${message}`));
}

/**
 * Print info message
 */
export function printInfo(message: string): void {
  console.log(chalk.blue(`ℹ ${message}`));
}

/**
 * Print progress bar
 */
export function printProgressBar(current: number, total: number, width: number = 30): void {
  const percentage = Math.round((current / total) * 100);
  const filled = Math.round((current / total) * width);
  const empty = width - filled;
  const bar = '█'.repeat(filled) + '░'.repeat(empty);
  console.log(chalk.cyan(`[${bar}]`) + ` ${percentage}% (${current}/${total})`);
}

/**
 * Print table with borders (ASCII art style)
 */
export function printTable(headers: string[], rows: string[][]): void {
  const colWidths = headers.map((h, i) => {
    const maxRowWidth = rows.reduce((max, row) => Math.max(max, (row[i] || '').length), 0);
    return Math.max(h.length, maxRowWidth) + 2;
  });

  // Print header
  const headerLine = headers.map((h, i) => h.padEnd(colWidths[i])).join('│');
  console.log(chalk.bold(`┌${colWidths.map(w => '─'.repeat(w)).join('┬')}┐`));
  console.log(chalk.bold(`│${headerLine}│`));
  console.log(chalk.bold(`├${colWidths.map(w => '─'.repeat(w)).join('┬')}┤`));

  // Print rows
  for (const row of rows) {
    const rowLine = row.map((cell, i) => cell.padEnd(colWidths[i])).join('│');
    console.log(`│${rowLine}│`);
  }
  console.log(chalk.bold(`└${colWidths.map(w => '─'.repeat(w)).join('┴')}┘`));
}

/**
 * Print section divider
 */
export function printDivider(): void {
  console.log(chalk.gray('────────────────────────────────────────'));
}

/**
 * Print highlighted text with custom color
 */
export function printHighlighted(text: string, color: 'green' | 'yellow' | 'red' | 'cyan' | 'magenta'): void {
  const colorFn = chalk[color];
  console.log(colorFn(text));
}

/**
 * Print a boxed message
 */
export function printBoxed(message: string, boxColor: 'green' | 'yellow' | 'red' | 'cyan' = 'cyan'): void {
  const lines = message.split('\n');
  const maxLen = Math.max(...lines.map(l => l.length));
  const border = '─'.repeat(maxLen + 2);

  console.log(chalk[boxColor].bold(`┌${border}┐`));
  for (const line of lines) {
    console.log(chalk[boxColor].bold(`│ ${line.padEnd(maxLen)} │`));
  }
  console.log(chalk[boxColor].bold(`└${border}┘`));
}