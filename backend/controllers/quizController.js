import { query } from '../config/db.js';
import fs from 'fs';
import path from 'path';

const logFile = path.join(process.cwd(), 'submission-debug.log');
const log = (msg) => {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(logFile, `[${timestamp}] ${msg}\n`);
};

export const addQuizzes = async (req, res) => {
  const quizzes = req.body;

  if (!Array.isArray(quizzes) || quizzes.length === 0) {
    return res.status(400).json({ error: 'Expected an array of quizzes.' });
  }

  try {
    const insertedQuizzes = [];
    
    // We can insert them one by one or as a batch. 
    // Inserting them one by one is simpler and safer if some quizzes fail individual constraints.
    for (const quiz of quizzes) {
      const { topic_id, question, options, correct_answer, explanation, difficulty } = quiz;

      // Basic validation
      if (!topic_id || !question || !options || !correct_answer) {
         return res.status(400).json({ error: 'Missing required fields in one or more quizzes.' });
      }

      const result = await query(
        `INSERT INTO quizzes (topic_id, question, options, correct_answer, explanation, difficulty) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [topic_id, question, JSON.stringify(options), correct_answer, explanation, difficulty]
      );
      
      insertedQuizzes.push(result.rows[0]);
    }

    res.status(201).json({
      message: 'Quizzes added successfully',
      data: insertedQuizzes
    });

  } catch (error) {
    console.error('Error inserting quizzes:', error);
    
    // Check for unique constraint violation (topic_id, question)
    if (error.code === '23505') {
       return res.status(409).json({ error: 'Quiz question already exists for this topic.', detail: error.detail });
    }

    res.status(500).json({ error: 'Internal server error while inserting quizzes.' });
  }
};

export const getQuizzesByTopic = async (req, res) => {
  const { topicId } = req.params;
  const { difficulty } = req.query;

  console.log(`[QUIZ] Fetching quizzes for topicId: ${topicId}, difficulty: ${difficulty}`);

  if (!topicId) {
    return res.status(400).json({ error: 'Topic ID is required.' });
  }

  try {
    let result;
    if (difficulty && difficulty !== 'all') {
      result = await query(
        'SELECT * FROM quizzes WHERE topic_id = $1 AND difficulty = $2 ORDER BY created_at ASC',
        [topicId, difficulty.toLowerCase()]
      );
    } else {
      result = await query(
        'SELECT * FROM quizzes WHERE topic_id = $1 ORDER BY created_at ASC',
        [topicId]
      );
    }

    console.log(`[QUIZ] Found ${result.rows.length} quizzes`);

    res.status(200).json({
      message: 'Quizzes fetched successfully',
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ error: 'Internal server error while fetching quizzes.' });
  }
};

export const submitQuizResult = async (req, res) => {
  const { user_id, quiz_id, topic_id, selected_answer, time_taken } = req.body;
  log(`SUBMIT ATTEMPT: ${JSON.stringify(req.body)}`);

  if (!user_id || !quiz_id || !topic_id) {
    log('SUBMIT ERROR: Missing required fields');
    return res.status(400).json({ error: 'Missing required fields: user_id, quiz_id, and topic_id are required.' });
  }

  try {
    // Fetch the correct answer from the database
    const quizQuery = await query('SELECT correct_answer FROM quizzes WHERE id = $1', [quiz_id]);
    if (quizQuery.rows.length === 0) {
      log(`SUBMIT ERROR: Quiz not found (id: ${quiz_id})`);
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const { correct_answer } = quizQuery.rows[0];
    const is_correct = selected_answer === correct_answer;
    log(`SUBMIT CALC: is_correct=${is_correct} (selected: ${selected_answer}, correct: ${correct_answer})`);

    // Insert quiz result
    const result = await query(
      `INSERT INTO quiz_results (user_id, quiz_id, topic_id, selected_answer, is_correct, time_taken)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [user_id, quiz_id, topic_id, selected_answer, is_correct, time_taken]
    );
    log(`SUBMIT SUCCESS: Inserted record id ${result.rows[0].id}`);

    // Update performance metrics (UPSERT) - BACK TO CUMULATIVE for long-term tracking
    const statsResult = await query(
      `SELECT COUNT(*) as total, SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct
       FROM quiz_results WHERE user_id = $1 AND topic_id = $2`,
      [user_id, topic_id]
    );
    
    const { total, correct } = statsResult.rows[0];
    const accuracy = (correct / total) * 100;
    const mastery_score = Math.min(100, (total / 10) * accuracy); // Back to standard mastery formula
 
    await query(
      `INSERT INTO performance_metrics (user_id, topic_id, accuracy, mastery_score)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, topic_id)
       DO UPDATE SET accuracy = EXCLUDED.accuracy, mastery_score = EXCLUDED.mastery_score, updated_at = CURRENT_TIMESTAMP`,
      [user_id, topic_id, accuracy, mastery_score]
    );

    res.status(201).json({
      message: 'Quiz result submitted successfully',
      is_correct: is_correct,
      data: result.rows[0]
    });
  } catch (error) {
    log(`SUBMIT ERROR: ${error.message}\n${error.stack}`);
    console.error('Error submitting quiz result:', error);
    res.status(500).json({ error: 'Internal server error while submitting quiz result.' });
  }
};

export const getUserResults = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required.' });
  }

  try {
    const result = await query(
      `SELECT qr.*, t.name as topic_name 
       FROM quiz_results qr
       JOIN topics t ON qr.topic_id = t.id
       WHERE qr.user_id = $1 
       ORDER BY qr.attempted_at DESC`,
      [userId]
    );

    res.status(200).json({
      message: 'User results fetched successfully',
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching user results:', error);
    res.status(500).json({ error: 'Internal server error while fetching user results.' });
  }
};
