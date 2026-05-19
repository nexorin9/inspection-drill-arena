import * as fs from 'fs';
import * as path from 'path';

export interface QuestionOption {
  text: string;
}

export interface Question {
  id: string;
  type: 'choice' | 'truefalse' | 'essay';
  difficulty: 'easy' | 'medium' | 'hard';
  clause: string;
  content: string;
  correct_answer: string;
  options?: string[];
  keywords?: string[];
  explanation?: string;
  score: number;
}

export interface QuestionSet {
  name: string;
  description: string;
  category: string;
  version: string;
  created_at: string;
  questions: Question[];
}

let questionsCache: Map<string, Question> = new Map();
let questionSetsCache: Map<string, QuestionSet> = new Map();

/**
 * Load question set from a JSON file
 */
export function loadQuestionSet(filePath: string): QuestionSet {
  const absolutePath = path.resolve(filePath);

  // Check cache first
  if (questionSetsCache.has(absolutePath)) {
    return questionSetsCache.get(absolutePath)!;
  }

  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Question file not found: ${absolutePath}`);
  }

  const content = fs.readFileSync(absolutePath, 'utf-8');
  const questionSet: QuestionSet = JSON.parse(content);

  // Build individual question cache
  for (const question of questionSet.questions) {
    questionsCache.set(question.id, question);
  }

  questionSetsCache.set(absolutePath, questionSet);
  return questionSet;
}

/**
 * Load questions from multiple JSON files
 */
export function loadQuestions(filePaths: string[]): Question[] {
  const allQuestions: Question[] = [];

  for (const filePath of filePaths) {
    const questionSet = loadQuestionSet(filePath);
    allQuestions.push(...questionSet.questions);
  }

  return allQuestions;
}

/**
 * Get a question by its ID
 */
export function getQuestionById(id: string): Question | undefined {
  return questionsCache.get(id);
}

/**
 * Get random questions from a question set
 */
export function getRandomQuestions(
  questionSetPath: string,
  count: number,
  difficulty?: 'easy' | 'medium' | 'hard'
): Question[] {
  const questionSet = loadQuestionSet(questionSetPath);
  let questions = questionSet.questions;

  // Filter by difficulty if specified
  if (difficulty) {
    questions = questions.filter(q => q.difficulty === difficulty);
  }

  // Shuffle and return requested count
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Get questions filtered by type
 */
export function getQuestionsByType(
  questionSetPath: string,
  type: 'choice' | 'truefalse' | 'essay'
): Question[] {
  const questionSet = loadQuestionSet(questionSetPath);
  return questionSet.questions.filter(q => q.type === type);
}

/**
 * Get question statistics for a question set
 */
export function getQuestionStats(questionSetPath: string): {
  total: number;
  byType: Record<string, number>;
  byDifficulty: Record<string, number>;
} {
  const questionSet = loadQuestionSet(questionSetPath);
  const questions = questionSet.questions;

  const byType: Record<string, number> = {};
  const byDifficulty: Record<string, number> = {};

  for (const q of questions) {
    byType[q.type] = (byType[q.type] || 0) + 1;
    byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] || 0) + 1;
  }

  return {
    total: questions.length,
    byType,
    byDifficulty,
  };
}

/**
 * Clear the cache (useful for reloading updated question files)
 */
export function clearCache(): void {
  questionsCache.clear();
  questionSetsCache.clear();
}

/**
 * Load a custom question set from a user-specified file path
 */
export function loadCustomQuestionSet(filePath: string): QuestionSet {
  const absolutePath = path.resolve(filePath);

  // Clear cache for this specific path to force reload
  if (questionSetsCache.has(absolutePath)) {
    questionSetsCache.delete(absolutePath);
  }

  return loadQuestionSet(absolutePath);
}

/**
 * List available question set files in the data directory
 */
export function listAvailableQuestionSets(dataDir: string = 'data'): string[] {
  const absoluteDir = path.resolve(dataDir);

  if (!fs.existsSync(absoluteDir)) {
    return [];
  }

  const files = fs.readdirSync(absoluteDir);
  return files
    .filter(f => f.endsWith('.json'))
    .map(f => path.join(absoluteDir, f));
}

/**
 * Validate if a question set file has valid structure
 */
export function validateQuestionSet(filePath: string): { valid: boolean; error?: string } {
  try {
    const questionSet = loadQuestionSet(filePath);

    if (!questionSet.name || !questionSet.questions || !Array.isArray(questionSet.questions)) {
      return { valid: false, error: 'Invalid question set structure: missing name or questions array' };
    }

    if (questionSet.questions.length === 0) {
      return { valid: false, error: 'Question set is empty' };
    }

    // Validate each question has required fields
    for (const q of questionSet.questions) {
      if (!q.id || !q.type || !q.content || !q.correct_answer) {
        return { valid: false, error: `Question ${q.id || 'unknown'} is missing required fields` };
      }
    }

    return { valid: true };
  } catch (error) {
    return { valid: false, error: `Failed to load: ${(error as Error).message}` };
  }
}

/**
 * Get all loaded question IDs
 */
export function getAllQuestionIds(): string[] {
  return Array.from(questionsCache.keys());
}