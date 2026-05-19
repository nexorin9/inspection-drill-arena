import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';

export interface Session {
  id?: number;
  username: string;
  dept: string;
  question_set: string;
  question_count: number;
  correct_count: number;
  total_score: number;
  max_score: number;
  percentage: number;
  duration_seconds: number;
  started_at: string;
  finished_at: string;
}

export interface Answer {
  id?: number;
  session_id: number;
  question_id: string;
  user_answer: string;
  is_correct: boolean;
  score: number;
  max_score: number;
  answered_at: string;
}

let db: Database.Database | null = null;

/**
 * Get the database file path
 */
function getDbPath(): string {
  const dataDir = path.resolve(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, 'drill_history.db');
}

/**
 * Initialize the database with required tables
 */
export function initDatabase(): Database.Database {
  if (db) return db;

  const dbPath = getDbPath();
  db = new Database(dbPath);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Create sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      dept TEXT NOT NULL,
      question_set TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      total_score REAL NOT NULL,
      max_score REAL NOT NULL,
      percentage INTEGER NOT NULL,
      duration_seconds INTEGER NOT NULL,
      started_at TEXT NOT NULL,
      finished_at TEXT NOT NULL
    )
  `);

  // Create answers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      question_id TEXT NOT NULL,
      user_answer TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      score REAL NOT NULL,
      max_score REAL NOT NULL,
      answered_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    )
  `);

  // Create indexes for faster queries
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_sessions_username ON sessions(username);
    CREATE INDEX IF NOT EXISTS idx_sessions_dept ON sessions(dept);
    CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions(started_at);
    CREATE INDEX IF NOT EXISTS idx_answers_session_id ON answers(session_id);
    CREATE INDEX IF NOT EXISTS idx_answers_question_id ON answers(question_id);
  `);

  return db;
}

/**
 * Get the database instance (initialize if needed)
 */
export function getDatabase(): Database.Database {
  if (!db) {
    return initDatabase();
  }
  return db;
}

/**
 * Close the database connection
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

/**
 * Save a practice session
 */
export function saveSession(session: Omit<Session, 'id'>): number {
  const database = getDatabase();

  const stmt = database.prepare(`
    INSERT INTO sessions (
      username, dept, question_set, question_count, correct_count,
      total_score, max_score, percentage, duration_seconds, started_at, finished_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    session.username,
    session.dept,
    session.question_set,
    session.question_count,
    session.correct_count,
    session.total_score,
    session.max_score,
    session.percentage,
    session.duration_seconds,
    session.started_at,
    session.finished_at
  );

  return result.lastInsertRowid as number;
}

/**
 * Save an individual answer
 */
export function saveAnswer(answer: Omit<Answer, 'id'>): number {
  const database = getDatabase();

  const stmt = database.prepare(`
    INSERT INTO answers (
      session_id, question_id, user_answer, is_correct, score, max_score, answered_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    answer.session_id,
    answer.question_id,
    answer.user_answer,
    answer.is_correct ? 1 : 0,
    answer.score,
    answer.max_score,
    answer.answered_at
  );

  return result.lastInsertRowid as number;
}

/**
 * Save multiple answers in a batch
 */
export function saveAnswersBatch(answers: Omit<Answer, 'id'>[]): void {
  const database = getDatabase();

  const stmt = database.prepare(`
    INSERT INTO answers (
      session_id, question_id, user_answer, is_correct, score, max_score, answered_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = database.transaction((items: Omit<Answer, 'id'>[]) => {
    for (const answer of items) {
      stmt.run(
        answer.session_id,
        answer.question_id,
        answer.user_answer,
        answer.is_correct ? 1 : 0,
        answer.score,
        answer.max_score,
        answer.answered_at
      );
    }
  });

  insertMany(answers);
}

/**
 * Get session by ID
 */
export function getSessionById(sessionId: number): Session | undefined {
  const database = getDatabase();

  const stmt = database.prepare('SELECT * FROM sessions WHERE id = ?');
  const row = stmt.get(sessionId) as Session | undefined;

  return row;
}

/**
 * Get all sessions for a user
 */
export function getSessionsByUsername(username: string): Session[] {
  const database = getDatabase();

  const stmt = database.prepare('SELECT * FROM sessions WHERE username = ? ORDER BY started_at DESC');
  return stmt.all(username) as Session[];
}

/**
 * Get sessions by department
 */
export function getSessionsByDept(dept: string): Session[] {
  const database = getDatabase();

  const stmt = database.prepare('SELECT * FROM sessions WHERE dept = ? ORDER BY started_at DESC');
  return stmt.all(dept) as Session[];
}

/**
 * Get sessions by date range
 */
export function getSessionsByDateRange(startDate: string, endDate: string): Session[] {
  const database = getDatabase();

  const stmt = database.prepare('SELECT * FROM sessions WHERE started_at >= ? AND started_at <= ? ORDER BY started_at DESC');
  return stmt.all(startDate, endDate) as Session[];
}

/**
 * Get answers for a session
 */
export function getAnswersBySessionId(sessionId: number): Answer[] {
  const database = getDatabase();

  const stmt = database.prepare('SELECT * FROM answers WHERE session_id = ? ORDER BY id');
  return stmt.all(sessionId) as Answer[];
}

/**
 * Get all sessions (no filter)
 */
export function getAllSessions(): Session[] {
  const database = getDatabase();
  const stmt = database.prepare('SELECT * FROM sessions ORDER BY started_at DESC');
  return stmt.all() as Session[];
}

/**
 * Get all answers (no filter)
 */
export function getAllAnswers(): Answer[] {
  const database = getDatabase();
  const stmt = database.prepare('SELECT * FROM answers ORDER BY id');
  return stmt.all() as Answer[];
}

/**
 * Get statistics for a user
 */
export function getUserStats(username: string): {
  total_sessions: number;
  total_questions: number;
  total_correct: number;
  average_percentage: number;
  total_time_seconds: number;
} {
  const database = getDatabase();

  const stmt = database.prepare(`
    SELECT
      COUNT(*) as total_sessions,
      SUM(question_count) as total_questions,
      SUM(correct_count) as total_correct,
      AVG(percentage) as average_percentage,
      SUM(duration_seconds) as total_time_seconds
    FROM sessions
    WHERE username = ?
  `);

  const result = stmt.get(username) as {
    total_sessions: number;
    total_questions: number;
    total_correct: number;
    average_percentage: number;
    total_time_seconds: number;
  };

  return {
    total_sessions: result.total_sessions || 0,
    total_questions: result.total_questions || 0,
    total_correct: result.total_correct || 0,
    average_percentage: Math.round(result.average_percentage || 0),
    total_time_seconds: result.total_time_seconds || 0,
  };
}

/**
 * Get department statistics
 */
export function getDeptStats(dept: string): {
  total_sessions: number;
  total_questions: number;
  total_correct: number;
  average_percentage: number;
  unique_users: number;
} {
  const database = getDatabase();

  const stmt = database.prepare(`
    SELECT
      COUNT(*) as total_sessions,
      SUM(question_count) as total_questions,
      SUM(correct_count) as total_correct,
      AVG(percentage) as average_percentage,
      COUNT(DISTINCT username) as unique_users
    FROM sessions
    WHERE dept = ?
  `);

  const result = stmt.get(dept) as {
    total_sessions: number;
    total_questions: number;
    total_correct: number;
    average_percentage: number;
    unique_users: number;
  };

  return {
    total_sessions: result.total_sessions || 0,
    total_questions: result.total_questions || 0,
    total_correct: result.total_correct || 0,
    average_percentage: Math.round(result.average_percentage || 0),
    unique_users: result.unique_users || 0,
  };
}

/**
 * Get most missed questions for a user
 */
export function getMostMissedQuestions(username: string, limit: number = 10): { question_id: string; miss_count: number }[] {
  const database = getDatabase();

  const stmt = database.prepare(`
    SELECT question_id, COUNT(*) as miss_count
    FROM answers a
    JOIN sessions s ON a.session_id = s.id
    WHERE s.username = ? AND a.is_correct = 0
    GROUP BY a.question_id
    ORDER BY miss_count DESC
    LIMIT ?
  `);

  return stmt.all(username, limit) as { question_id: string; miss_count: number }[];
}

/**
 * Export all sessions to CSV string
 */
export function exportSessionsToCsv(): string {
  const database = getDatabase();

  const stmt = database.prepare('SELECT * FROM sessions ORDER BY started_at DESC');
  const sessions = stmt.all() as Session[];

  const headers = [
    'ID', '用户名', '科室', '题库', '题目数', '正确数',
    '得分', '满分', '正确率%', '耗时(秒)', '开始时间', '结束时间'
  ];

  const rows = sessions.map(s => [
    s.id,
    s.username,
    s.dept,
    s.question_set,
    s.question_count,
    s.correct_count,
    s.total_score,
    s.max_score,
    s.percentage,
    s.duration_seconds,
    s.started_at,
    s.finished_at
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  return csvContent;
}

/**
 * Export sessions to CSV file
 */
export function exportToCsv(filePath?: string): string {
  const csvContent = exportSessionsToCsv();

  const outputPath = filePath || path.join(__dirname, '../data/sessions_export.csv');
  const absolutePath = path.resolve(outputPath);

  fs.writeFileSync(absolutePath, '\ufeff' + csvContent, 'utf-8');

  return absolutePath;
}

/**
 * Export single session detail to CSV
 */
export function exportSessionToCsv(sessionId: number, filePath?: string): string {
  const database = getDatabase();

  const session = getSessionById(sessionId);
  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }

  const answers = getAnswersBySessionId(sessionId);

  const headers = ['题目ID', '用户答案', '是否正确', '得分', '满分', '答题时间'];

  const rows = answers.map(a => [
    a.question_id,
    `"${a.user_answer.replace(/"/g, '""')}"`,
    a.is_correct ? '正确' : '错误',
    a.score,
    a.max_score,
    a.answered_at
  ]);

  const csvContent = [
    `Session: ${session.username} - ${session.dept} - ${session.started_at}`,
    `正确率: ${session.percentage}% - 得分: ${session.total_score}/${session.max_score}`,
    '',
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const outputPath = filePath || path.join(__dirname, `../data/session_${sessionId}_export.csv`);
  const absolutePath = path.resolve(outputPath);

  fs.writeFileSync(absolutePath, '\ufeff' + csvContent, 'utf-8');

  return absolutePath;
}

/**
 * Export department comparison data to CSV
 */
export function exportDeptCsv(deptName: string, filePath?: string): string {
  const database = getDatabase();

  const sessions = getSessionsByDept(deptName);
  if (sessions.length === 0) {
    throw new Error(`No data found for department: ${deptName}`);
  }

  const stats = getDeptStats(deptName);

  const headers = ['科室', '总练习次数', '总题目数', '总正确数', '平均正确率', '参与人数'];

  const rows = [
    [
      deptName,
      stats.total_sessions,
      stats.total_questions,
      stats.total_correct,
      stats.average_percentage,
      stats.unique_users
    ]
  ];

  const csvContent = [
    `科室对比报告 - ${deptName} - ${new Date().toLocaleString('zh-CN')}`,
    `总练习次数: ${stats.total_sessions} | 总题目数: ${stats.total_questions} | 平均正确率: ${stats.average_percentage}%`,
    '',
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const outputPath = filePath || path.join(__dirname, `../data/dept_${deptName}_export.csv`);
  const absolutePath = path.resolve(outputPath);

  fs.writeFileSync(absolutePath, '\ufeff' + csvContent, 'utf-8');

  return absolutePath;
}

/**
 * Delete all data (for admin/reset)
 */
export function clearAllData(): void {
  const database = getDatabase();
  database.exec('DELETE FROM answers');
  database.exec('DELETE FROM sessions');
}

/**
 * Delete sessions by department
 */
export function clearDeptData(dept: string): void {
  const database = getDatabase();

  // Get session IDs for this department
  const sessionIds = database.prepare('SELECT id FROM sessions WHERE dept = ?').all(dept) as { id: number }[];

  if (sessionIds.length > 0) {
    const deleteAnswers = database.prepare('DELETE FROM answers WHERE session_id = ?');
    const deleteSessions = database.prepare('DELETE FROM sessions WHERE dept = ?');

    const transaction = database.transaction(() => {
      for (const { id } of sessionIds) {
        deleteAnswers.run(id);
      }
      deleteSessions.run(dept);
    });

    transaction();
  }
}

/**
 * Reset the database (drop and recreate tables)
 */
export function resetDatabase(): void {
  const database = getDatabase();

  database.exec('DROP TABLE IF EXISTS answers');
  database.exec('DROP TABLE IF EXISTS sessions');

  initDatabase();
}