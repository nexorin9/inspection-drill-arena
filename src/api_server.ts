import express, { Request, Response } from 'express';
import cors from 'cors';
import {
  getAllSessions,
  getSessionById,
  getSessionsByDept,
  getSessionsByUsername,
  getSessionsByDateRange,
  getUserStats,
  getDeptStats,
  getAllAnswers,
  getAnswersBySessionId
} from './database';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to handle errors
function handleError(res: Response, error: unknown, message: string) {
  console.error(message, error);
  res.status(500).json({ error: message, details: String(error) });
}

// GET /api/sessions - List all sessions with optional filtering
app.get('/api/sessions', (req: Request, res: Response) => {
  try {
    const { dept, username, startDate, endDate, limit, offset } = req.query;

    let sessions;
    if (dept) {
      sessions = getSessionsByDept(dept as string);
    } else if (username) {
      sessions = getSessionsByUsername(username as string);
    } else if (startDate && endDate) {
      sessions = getSessionsByDateRange(startDate as string, endDate as string);
    } else {
      sessions = getAllSessions();
    }

    // Apply pagination
    const limitNum = limit ? parseInt(limit as string) : undefined;
    const offsetNum = offset ? parseInt(offset as string) : undefined;

    if (limitNum !== undefined && offsetNum !== undefined) {
      sessions = sessions.slice(offsetNum, offsetNum + limitNum);
    } else if (limitNum !== undefined) {
      sessions = sessions.slice(0, limitNum);
    }

    res.json({
      success: true,
      data: sessions,
      total: sessions.length
    });
  } catch (error) {
    handleError(res, error, 'Failed to fetch sessions');
  }
});

// GET /api/sessions/:id - Get session details
app.get('/api/sessions/:id', (req: Request, res: Response) => {
  try {
    const sessionId = parseInt(req.params.id as string);
    if (isNaN(sessionId)) {
      res.status(400).json({ error: 'Invalid session ID' });
      return;
    }

    const session = getSessionById(sessionId);
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }

    const answers = getAnswersBySessionId(sessionId);

    res.json({
      success: true,
      data: {
        session: {
          id: session.id,
          username: session.username,
          dept: session.dept,
          question_set: session.question_set,
          question_count: session.question_count,
          correct_count: session.correct_count,
          total_score: session.total_score,
          max_score: session.max_score,
          percentage: session.percentage,
          duration_seconds: session.duration_seconds,
          started_at: session.started_at,
          finished_at: session.finished_at
        },
        answers: answers.map(a => ({
          question_id: a.question_id,
          user_answer: a.user_answer,
          is_correct: Boolean(a.is_correct),
          score: a.score,
          max_score: a.max_score,
          answered_at: a.answered_at
        }))
      }
    });
  } catch (error) {
    handleError(res, error, 'Failed to fetch session details');
  }
});

// GET /api/stats - Get aggregated statistics
app.get('/api/stats', (req: Request, res: Response) => {
  try {
    const { dept } = req.query;
    const sessions = dept ? getSessionsByDept(dept as string) : getAllSessions();

    if (sessions.length === 0) {
      res.json({
        success: true,
        data: {
          totalSessions: 0,
          totalQuestions: 0,
          averageAccuracy: 0,
          totalUsers: 0,
          sessionsByDate: [],
          abilities: {},
          weaknesses: {}
        }
      });
      return;
    }

    // Calculate statistics
    const totalSessions = sessions.length;
    const totalQuestions = sessions.reduce((sum, s) => sum + s.question_count, 0);
    const averageAccuracy = Math.round(
      sessions.reduce((sum, s) => sum + s.percentage, 0) / sessions.length
    );
    const uniqueUsers = new Set(sessions.map(s => s.username)).size;

    // Group sessions by date
    const sessionsByDate: { [key: string]: { accuracy: number; count: number } } = {};
    sessions.forEach(s => {
      const date = s.started_at.split('T')[0];
      if (!sessionsByDate[date]) {
        sessionsByDate[date] = { accuracy: 0, count: 0 };
      }
      sessionsByDate[date].accuracy += s.percentage;
      sessionsByDate[date].count += 1;
    });

    // Calculate daily averages
    const dailyStats = Object.entries(sessionsByDate).map(([date, data]) => ({
      date,
      accuracy: Math.round(data.accuracy / data.count),
      count: data.count,
      dept: sessions.find(s => s.started_at.startsWith(date))?.dept || ''
    })).sort((a, b) => a.date.localeCompare(b.date));

    // Mock ability data (in real implementation, this would be calculated from actual answers)
    const abilities = {
      labels: ['法规理解', '条款记忆', '应急反应', '流程熟悉度', '风险识别'],
      内科: [85, 78, 72, 80, 68],
      外科: [75, 82, 85, 70, 78],
      儿科: [80, 75, 78, 85, 72],
      妇科: [72, 80, 75, 78, 85]
    };

    // Mock weakness data (in real implementation, this would be calculated from incorrect answers)
    const weaknesses = {
      labels: ['药品管理', '病历书写', '院感控制', '设备操作', '急救流程', '医保合规'],
      counts: [45, 32, 28, 22, 18, 35]
    };

    res.json({
      success: true,
      data: {
        totalSessions,
        totalQuestions,
        averageAccuracy,
        totalUsers: uniqueUsers,
        sessions: dailyStats,
        abilities,
        weaknesses
      }
    });
  } catch (error) {
    handleError(res, error, 'Failed to fetch statistics');
  }
});

// GET /api/dept-comparison - Compare departments
app.get('/api/dept-comparison', (req: Request, res: Response) => {
  try {
    const sessions = getAllSessions();

    // Group by department
    const deptMap: { [key: string]: { totalSessions: number; totalCorrect: number; totalQuestions: number; users: Set<string> } } = {};

    sessions.forEach(s => {
      if (!deptMap[s.dept]) {
        deptMap[s.dept] = {
          totalSessions: 0,
          totalCorrect: 0,
          totalQuestions: 0,
          users: new Set()
        };
      }
      deptMap[s.dept].totalSessions += 1;
      deptMap[s.dept].totalCorrect += s.correct_count;
      deptMap[s.dept].totalQuestions += s.question_count;
      deptMap[s.dept].users.add(s.username);
    });

    // Calculate stats for each department
    const deptStats = Object.entries(deptMap).map(([dept, data]) => ({
      dept,
      avgAccuracy: Math.round((data.totalCorrect / data.totalQuestions) * 100) || 0,
      totalSessions: data.totalSessions,
      totalQuestions: data.totalQuestions,
      uniqueUsers: data.users.size
    })).sort((a, b) => b.avgAccuracy - a.avgAccuracy);

    res.json({
      success: true,
      data: deptStats
    });
  } catch (error) {
    handleError(res, error, 'Failed to fetch department comparison');
  }
});

// GET /api/dept/:dept - Get department specific data
app.get('/api/dept/:dept', (req: Request, res: Response) => {
  try {
    const deptName = req.params.dept as string;
    const sessions = getSessionsByDept(deptName);

    if (sessions.length === 0) {
      res.status(404).json({ error: 'No data found for this department' });
      return;
    }

    const stats = getDeptStats(deptName);

    res.json({
      success: true,
      data: {
        sessions,
        stats: {
          totalSessions: stats.total_sessions,
          totalQuestions: stats.total_questions,
          totalCorrect: stats.total_correct,
          averagePercentage: stats.average_percentage,
          uniqueUsers: stats.unique_users
        }
      }
    });
  } catch (error) {
    handleError(res, error, 'Failed to fetch department data');
  }
});

// GET /api/user/:username - Get user specific data
app.get('/api/user/:username', (req: Request, res: Response) => {
  try {
    const userName = req.params.username as string;
    const sessions = getSessionsByUsername(userName);

    if (sessions.length === 0) {
      res.status(404).json({ error: 'No data found for this user' });
      return;
    }

    const stats = getUserStats(userName);

    res.json({
      success: true,
      data: {
        sessions,
        stats: {
          totalSessions: stats.total_sessions,
          totalQuestions: stats.total_questions,
          totalCorrect: stats.total_correct,
          averagePercentage: stats.average_percentage,
          totalTimeSeconds: stats.total_time_seconds
        }
      }
    });
  } catch (error) {
    handleError(res, error, 'Failed to fetch user data');
  }
});

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
export function startApiServer(port: number = PORT): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      app.listen(port, () => {
        console.log(`[API Server] 看板数据 API 已启动: http://localhost:${port}`);
        console.log(`[API Server] 健康检查: http://localhost:${port}/api/health`);
        resolve();
      });
    } catch (error) {
      reject(error);
    }
  });
}

// Export app for testing
export { app };

// Run server if this file is executed directly
if (require.main === module) {
  startApiServer(PORT).catch((err) => {
    console.error('[API Server] 启动失败:', err);
    process.exit(1);
  });
}