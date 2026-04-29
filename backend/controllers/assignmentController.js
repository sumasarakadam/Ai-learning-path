 import { query } from '../config/db.js';

export const startAssignment = async (req, res) => {
  const { domainId, userId: bodyUserId } = req.body;
  const userId = bodyUserId || req.user?.id || 1; 

  if (!domainId) {
    return res.status(400).json({ error: 'Domain ID is required.' });
  }

  try {
    // 1. Fetch balanced questions (5 Easy, 7 Medium, 8 Hard) with Rotation Logic
    const fetchQuestions = async (difficulty, limit, topicId) => {
      let queryStr, params;
      
      // Subquery to get IDs of quizzes the user has already answered
      const exclusionSubquery = `SELECT quiz_id FROM quiz_results WHERE user_id = $1`;

      if (topicId) {
        // Try to get UNSEEN questions for this specific topic first
        queryStr = `SELECT q.id, q.question, q.options, q.correct_answer, q.explanation, q.difficulty, q.code
                    FROM quizzes q
                    JOIN topics t ON q.topic_id = t.id
                    WHERE t.domain_id = $2 AND q.difficulty = $3 AND t.id = $4
                    AND q.id NOT IN (${exclusionSubquery})
                    ORDER BY RANDOM()
                    LIMIT $5`;
        params = [userId, domainId, difficulty, topicId, limit];
      } else {
        // Try to get UNSEEN questions for the domain
        queryStr = `SELECT q.id, q.question, q.options, q.correct_answer, q.explanation, q.difficulty, q.code
                    FROM quizzes q
                    JOIN topics t ON q.topic_id = t.id
                    WHERE t.domain_id = $2 AND q.difficulty = $3
                    AND q.id NOT IN (${exclusionSubquery})
                    ORDER BY RANDOM()
                    LIMIT $4`;
        params = [userId, domainId, difficulty, limit];
      }

      let result = await query(queryStr, params);
      
      // Fallback 1: If we don't have enough UNSEEN questions, pick the least recently seen (rotation)
      if (result.rows.length < limit) {
        const remaining = limit - result.rows.length;
        const seenQuery = `
          SELECT q.id, q.question, q.options, q.correct_answer, q.explanation, q.difficulty, q.code
          FROM quizzes q
          JOIN topics t ON q.topic_id = t.id
          LEFT JOIN (
            SELECT quiz_id, MAX(attempted_at) as last_seen 
            FROM quiz_results 
            WHERE user_id = $1 
            GROUP BY quiz_id
          ) qr ON q.id = qr.quiz_id
          WHERE t.domain_id = $2 AND q.difficulty = $3
          ${topicId ? 'AND t.id = $4' : ''}
          AND q.id NOT IN (${result.rows.map(r => r.id).length > 0 ? result.rows.map(r => r.id).join(',') : '0'})
          ORDER BY qr.last_seen ASC NULLS FIRST, RANDOM()
          LIMIT $${topicId ? '5' : '4'}`;
        
        const fallbackParams = topicId ? [userId, domainId, difficulty, topicId, remaining] : [userId, domainId, difficulty, remaining];
        const fallbackResult = await query(seenQuery, fallbackParams);
        result.rows = [...result.rows, ...fallbackResult.rows];
      }

      return result.rows;
    };

    const easyQuestions = await fetchQuestions('easy', 5, req.body.topicId);
    const mediumQuestions = await fetchQuestions('medium', 7, req.body.topicId);
    const hardQuestions = await fetchQuestions('hard', 8, req.body.topicId);

    const allQuestions = [...easyQuestions, ...mediumQuestions, ...hardQuestions];

    if (allQuestions.length === 0) {
      return res.status(404).json({ error: 'No questions found for this domain.' });
    }

    // 2. Create assignment session
    const assignmentResult = await query(
      `INSERT INTO interviews (user_id, domain_id, max_score)
       VALUES ($1, $2, $3) RETURNING id`,
      [userId, domainId, allQuestions.length]
    );
    const assignmentId = assignmentResult.rows[0].id;

    // 3. Store questions in assignment_questions (Note: table names kept for now to avoid DB migration)
    for (let i = 0; i < allQuestions.length; i++) {
      await query(
        `INSERT INTO interview_questions (interview_id, quiz_id, order_index)
         VALUES ($1, $2, $3)`,
        [assignmentId, allQuestions[i].id, i]
      );
    }

    console.log(`[ASSIGNMENT] Sending ${allQuestions.length} questions. Example code present: ${!!allQuestions[0].code}`);
    res.status(201).json({
      message: 'Assignment started successfully',
      assignmentId,
      questions: allQuestions
    });

  } catch (error) {
    console.error('Error starting assignment:', error);
    res.status(500).json({ error: 'Internal server error while starting assignment.' });
  }
};
export const submitAssignment = async (req, res) => {
  const { assignmentId, userId: bodyUserId, answers } = req.body;
  const userId = bodyUserId || req.user?.id || 1;

      if (!assignmentId || !answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Assignment ID and answers are required.' });
  }

  try {
    let totalScore = 0;
    const results = [];
    const weakTopics = new Set();
    const weakDifficulties = new Set();

    for (const ans of answers) {
      const { questionId, answer } = ans;

      // Fetch the correct answer and topic info
      const quizResult = await query(
        `SELECT q.correct_answer, q.difficulty, q.topic_id, t.name as topic_name
         FROM quizzes q
         JOIN topics t ON q.topic_id = t.id
         WHERE q.id = $1`,
        [questionId]
      );

      if (quizResult.rows.length === 0) continue;

      const quizData = quizResult.rows[0];
      const isCorrect = quizData.correct_answer === answer;
      const topicId = quizResult.rows[0].topic_id;

      if (isCorrect) {
        totalScore++;
      } else {
        weakTopics.add(quizData.topic_name);
        weakDifficulties.add(quizData.difficulty);
      }

      // 1. Update assignment_questions
      await query(
        `UPDATE interview_questions 
         SET user_answer = $1, is_correct = $2 
         WHERE interview_id = $3 AND quiz_id = $4`,
        [answer, isCorrect, assignmentId, questionId]
      );

      // 2. Record in quiz_results for dashboard aggregation
      await query(
        `INSERT INTO quiz_results (user_id, quiz_id, topic_id, selected_answer, is_correct, time_taken)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [userId, questionId, topicId, answer, isCorrect, 60] // default 60s per assignment question
      );

      // 3. Update performance_metrics (UPSERT)
      const statsResult = await query(
        `SELECT COUNT(*) as total, SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct
         FROM quiz_results WHERE user_id = $1 AND topic_id = $2`,
        [userId, topicId]
      );
      
      const { total, correct } = statsResult.rows[0];
      const accuracy = (correct / total) * 100;
      const mastery_score = Math.min(100, (total / 10) * accuracy);

      await query(
        `INSERT INTO performance_metrics (user_id, topic_id, accuracy, mastery_score)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, topic_id)
         DO UPDATE SET accuracy = EXCLUDED.accuracy, mastery_score = EXCLUDED.mastery_score, updated_at = CURRENT_TIMESTAMP`,
        [userId, topicId, accuracy, mastery_score]
      );

      results.push({
        questionId,
        isCorrect,
        topic: quizData.topic_name,
        difficulty: quizData.difficulty
      });
    }

    const assignmentInfo = await query('SELECT max_score FROM interviews WHERE id = $1', [assignmentId]);
    const maxScore = assignmentInfo.rows[0]?.max_score || answers.length;
    const percentage = Math.round((totalScore / maxScore) * 100);

    // Generate analysis
    const analysis = {
      message: percentage >= 70 ? 'Great job! You showed strong understanding of the core concepts.' : 'Good effort! There are some areas where you can improve.',
      weakTopics: Array.from(weakTopics),
      weakDifficulties: Array.from(weakDifficulties),
      suggestions: percentage >= 70 
        ? ['Review the few questions you missed.', 'Try a harder difficulty domain next.']
        : ['Re-study the fundamental concepts in your weak topics.', 'Take more small quizzes to build confidence.'],
      recommendedNextSteps: percentage >= 70
        ? ['Move on to more advanced projects.', 'Join a mock technical assignment session.']
        : ['Complete the learning materials for your weak topics.', 'Retake this domain assignment in a few days.']
    };

    // Update interviews table
    await query(
      `UPDATE interviews 
       SET total_score = $1, analysis = $2 
       WHERE id = $3`,
      [totalScore, JSON.stringify(analysis), assignmentId]
    );

    res.status(200).json({
      message: 'Assignment submitted successfully',
      score: totalScore,
      maxScore,
      percentage,
      analysis
    });

  } catch (error) {
    console.error('Error submitting assignment:', error);
    res.status(500).json({ error: 'Internal server error while submitting assignment.' });
  }
};

export const submitFeedback = async (req, res) => {
  const { assignmentId, rating, comments } = req.body;
  const userId = req.user?.id || 1;

  if (!assignmentId || !rating) {
    return res.status(400).json({ error: 'Assignment ID and rating are required.' });
  }

  try {
    await query(
      `INSERT INTO feedback (user_id, interview_id, rating, comments)
       VALUES ($1, $2, $3, $4)`,
      [userId, assignmentId, rating, comments]
    );

    res.status(201).json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ error: 'Internal server error while submitting feedback.' });
  }
};
