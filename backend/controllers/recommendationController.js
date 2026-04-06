import { GoogleGenerativeAI } from '@google/generative-ai';
import { Pinecone } from '@pinecone-database/pinecone';
import { query } from '../config/db.js';
import { searchTutorials } from '../services/youtubeService.js';
import axios from 'axios';

// VERSION: 2024-03-16T10:45:00Z

// Lazy client initialization to ensure process.env is loaded
let genAIClient = null;
let pineconeClient = null;

const getAIClient = () => {
  if (!genAIClient && process.env.GEMINI_APIKEY) {
    console.log('Initializing GoogleGenerativeAI with key prefix:', process.env.GEMINI_APIKEY.substring(0, 5));
    genAIClient = new GoogleGenerativeAI(process.env.GEMINI_APIKEY);
  }
  return genAIClient;
};

const getPineconeClient = () => {
  if (!pineconeClient && process.env.PINECONE_API_KEY) {
    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
  }
  return pineconeClient;
};

export const getPerformanceMetrics = async (req, res) => {
  const { userId } = req.params;

  if (!userId || isNaN(userId)) {
    console.error('Invalid User ID provided:', userId);
    return res.status(400).json({ error: 'Valid User ID is required.' });
  }

  try {
    // 1. Overall stats - RESTORE CUMULATIVE (All-time since Mar 15)
    const statsResult = await query(
      `SELECT 
        COUNT(*) as total_quizzes,
        SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct_answers,
        AVG(CASE WHEN is_correct THEN 100 ELSE 0 END) as accuracy
       FROM quiz_results 
       WHERE user_id = $1`,
      [userId]
    );

    // Simplified Latest Session logic - focus on the ABSOLUTE MOST RECENT batch of questions (e.g., last 10 mins of activity)
    let latestSession = { total: 0, correct: 0, accuracy: 0 };
    try {
      const latestResult = await query(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct,
          AVG(CASE WHEN is_correct THEN 100 ELSE 0 END) as accuracy
         FROM quiz_results 
         WHERE user_id = $1 AND attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (SELECT MAX(attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') - INTERVAL '10 minutes' FROM quiz_results WHERE user_id = $1)`,
        [userId]
      );
      if (latestResult.rows[0]?.total > 0) {
        latestSession = {
          total: parseInt(latestResult.rows[0].total),
          correct: parseInt(latestResult.rows[0].correct),
          accuracy: Math.round(parseFloat(latestResult.rows[0].accuracy))
        };
      }
      console.log('Processed latest session stats');
    } catch (sessionErr) {
      console.warn('Latest session query failed, using empty defaults:', sessionErr.message);
    }

     console.log('DEBUG: Session query complete');
    const masteryResult = await query(
      'SELECT AVG(mastery_score) as avg_mastery FROM performance_metrics WHERE user_id = $1',
      [userId]
    );

    const stats = statsResult.rows[0] || { total_quizzes: 0, correct_answers: 0, accuracy: 0 };
    const avgMastery = masteryResult.rows[0].avg_mastery || 0;

    // 2. Difficulty breakdown - RESTORE CUMULATIVE
    const difficultyResult = await query(
      `SELECT 
        q.difficulty,
        COUNT(*) as total,
        SUM(CASE WHEN qr.is_correct THEN 1 ELSE 0 END) as correct
       FROM quiz_results qr
       JOIN quizzes q ON qr.quiz_id = q.id
       WHERE qr.user_id = $1
       GROUP BY q.difficulty`,
      [userId]
    );

    const difficultyStats = {
      easy: { total: 0, solved: 0 },
      medium: { total: 0, solved: 0 },
      hard: { total: 0, solved: 0 }
    };

    difficultyResult.rows.forEach(r => {
      const diff = r.difficulty?.toLowerCase();
      if (difficultyStats[diff]) {
        difficultyStats[diff].total = parseInt(r.total);
        difficultyStats[diff].solved = parseInt(r.correct);
      }
    });

    // 3. Activity History - Count unique quiz sessions per day
    const activityResult = await query(
      `SELECT 
        date_trunc('day', attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date as date,
        COUNT(DISTINCT (topic_id, date_trunc('minute', attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'))) as count
       FROM quiz_results 
       WHERE user_id = $1 AND attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' > (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '12 months'
       GROUP BY date
       ORDER BY date ASC`,
      [userId]
    );

    // 4. Session Weak Topics (failures in the last 2 hours) - Increased robustness
    const sessionWeakTopicsResult = await query(
      `SELECT t.name, AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) as accuracy, COUNT(*) as count
       FROM quiz_results qr
       JOIN topics t ON qr.topic_id = t.id
       WHERE qr.user_id = $1 
       AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (SELECT coalesce(MAX(attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'), NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') - INTERVAL '2 hours' FROM quiz_results WHERE user_id = $1)
       GROUP BY t.name
       HAVING AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) < 70 AND COUNT(*) >= 2
       ORDER BY accuracy ASC
       LIMIT 3`,
      [userId]
    );

    // 5. Weak Topics - PEAK PERFORMANCE (Responsive to latest successes)
    const weakTopicsResult = await query(
      `WITH topic_stats AS (
         SELECT t.name, t.id as topic_id, t.domain_id,
                AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) as avg_accuracy,
                MAX(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) as peak_accuracy,
                MAX(qr.attempted_at) as last_attempt
         FROM quiz_results qr
         JOIN topics t ON qr.topic_id = t.id
         WHERE qr.user_id = $1 
         AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' - INTERVAL '7 days')
         GROUP BY t.name, t.id, t.domain_id
       ),
       recent_success_domains AS (
         SELECT DISTINCT t.domain_id 
         FROM quiz_results qr
         JOIN topics t ON qr.topic_id = t.id
         WHERE qr.user_id = $1 
         AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' - INTERVAL '24 hours')
         GROUP BY t.domain_id
         HAVING AVG(CASE WHEN qr.is_correct THEN 1 ELSE 0 END) >= 0.7
       )
       -- A topic is only weak if its PEAK recent accuracy is < 70% 
       -- AND its domain hasn't been recently mastered
       SELECT name, avg_accuracy as accuracy 
       FROM topic_stats 
       WHERE peak_accuracy < 70 
       AND domain_id NOT IN (SELECT domain_id FROM recent_success_domains)
       ORDER BY accuracy ASC 
       LIMIT 3`,
      [userId]
    );

    // 6. Today's Engagement Pulse (frequency of SESSIONS/ATTEMPTS, not questions)
    const todayEngagementResult = await query(
      `SELECT COUNT(DISTINCT (topic_id, date_trunc('minute', attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'))) as today_count
       FROM quiz_results
       WHERE user_id = $1 AND (attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date = (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date`,
      [userId]
    );

    // 5. Dynamic Streak Calculation - KEEP AS IS
    const streakResult = await query(
      `WITH activity_dates AS (
         SELECT DISTINCT date_trunc('day', attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date as day
         FROM quiz_results
         WHERE user_id = $1
       ),
       streaks AS (
         SELECT day,
                day - (rank() OVER (ORDER BY day))::integer as group_id
         FROM activity_dates
       )
       SELECT COUNT(*) as current_streak
       FROM streaks
       WHERE group_id = (
         SELECT group_id 
         FROM streaks 
         WHERE day = (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date
            OR day = (NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '1 day'
         ORDER BY day DESC 
         LIMIT 1
       )`,
      [userId]
    );

    const currentStreak = parseInt(streakResult.rows[0]?.current_streak) || 0;

    res.status(200).json({
      message: 'Performance metrics fetched successfully',
      data: {
        totalQuizzes: parseInt(stats.total_quizzes) || 0,
        totalCorrect: parseInt(stats.correct_answers) || 0,
        accuracy: Math.round(parseFloat(stats.accuracy)) || 0,
        mastery: Math.round(parseFloat(avgMastery)) || 0,
        streak: currentStreak,
        difficultyStats,
        activity: activityResult.rows,
        weakTopics: weakTopicsResult.rows,
        sessionWeakTopics: sessionWeakTopicsResult.rows,
        todayCount: parseInt(todayEngagementResult.rows[0]?.today_count) || 0,
        latestSession: {
          total: parseInt(latestSession.total) || 0,
          correct: parseInt(latestSession.correct) || 0,
          accuracy: Math.round(parseFloat(latestSession.accuracy)) || 0
        }
      }
    });
  } catch (error) {
    console.error('Error fetching performance metrics:', error);
    res.status(500).json({ error: 'Internal server error while fetching performance metrics.', details: error.message });
  }
};

export const getRecommendations = async (req, res) => {
  const { userId } = req.params;

  if (!userId || isNaN(userId)) {
    return res.status(400).json({ error: 'Valid User ID is required.' });
  }

  try {
    // 1. Get latest interview result for adaptive insight
    const latestInterview = await query(
      `SELECT i.total_score, i.max_score, i.analysis, d.name as domain_name
       FROM interviews i
       JOIN domains d ON i.domain_id = d.id
       WHERE i.user_id = $1
       ORDER BY i.created_at DESC
       LIMIT 1`,
      [userId]
    );

    const intv = latestInterview.rows[0];
    const intvPercentage = intv ? (intv.total_score / intv.max_score) * 100 : null;

    // 2. Get all domains with their topics and progress for the user - RESTORE CUMULATIVE + SESSION
    const domainsRes = await query(
      `SELECT d.id, d.name, d.description,
       (SELECT COUNT(*) FROM quizzes q JOIN topics t ON q.topic_id = t.id WHERE t.domain_id = d.id) as total_questions,
       (SELECT COUNT(*) FROM quiz_results qr JOIN topics t ON qr.topic_id = t.id WHERE t.domain_id = d.id AND qr.user_id = $1 AND qr.is_correct = true) as solved_questions,
        (SELECT COUNT(*) FROM quiz_results qr JOIN topics t ON qr.topic_id = t.id WHERE t.domain_id = d.id AND qr.user_id = $1 AND qr.is_correct = true AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (SELECT coalesce(MAX(attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'), NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') - INTERVAL '2 hours' FROM quiz_results WHERE user_id = $1)) as session_solved
       FROM domains d
       WHERE d.name IN ('Python', 'Java', 'JavaScript', 'Machine Learning', 'SQL')
       ORDER BY d.name ASC`,
      [userId]
    );

    let recommendation = {
      level: '',
      message: 'Your recommendations reflect your latest session activity since March 15.',
      insight: null,
      suggestedDomains: domainsRes.rows.map(d => ({
        id: d.id,
        name: d.name,
        total: parseInt(d.total_questions) || 1,
        solved: parseInt(d.solved_questions) || 0,
        percentage: Math.round(((parseInt(d.solved_questions) || 0) / (parseInt(d.total_questions) || 1)) * 100),
        sessionSolved: parseInt(d.session_solved) || 0,
        sessionPercentage: Math.round(((parseInt(d.session_solved) || 0) / (parseInt(d.total_questions) || 1)) * 100)
      }))
    };

    // 3. Overall accuracy & volume for granular level badge - WEIGHTED (Last 50 attempts)
    const cumulativeStats = await query(
      `SELECT 
        AVG(CASE WHEN is_correct THEN 100 ELSE 0 END) as accuracy,
        COUNT(*) as total_attempts
       FROM (
         SELECT is_correct FROM quiz_results 
         WHERE user_id = $1 
         ORDER BY attempted_at DESC 
         LIMIT 50
       ) as recent_results`,
      [userId]
    );
    
    const accuracy = parseFloat(cumulativeStats.rows[0]?.accuracy) || 0;
    const totalAttempts = parseInt(cumulativeStats.rows[0]?.total_attempts) || 0;

    if (totalAttempts < 5) recommendation.level = 'Novice';
    else if (accuracy < 40) recommendation.level = 'Beginner';
    else if (accuracy < 70) recommendation.level = 'Intermediate';
    else if (accuracy < 90) recommendation.level = 'Advanced';
    else recommendation.level = 'Expert';

    // 4. Determine recommendation target: Prioritize the LATEST topic if passed (momentum), otherwise weakest.
    const recommendationSource = await query(
      `WITH session_data AS (
         SELECT t.id as topic_id, t.name as topic_name, d.id as domain_id, d.name as domain_name, 
                AVG(CASE WHEN qr.is_correct THEN 100 ELSE 0 END) as accuracy,
                MAX(qr.attempted_at) as last_attempt
          FROM quiz_results qr
          JOIN topics t ON qr.topic_id = t.id
          JOIN domains d ON t.domain_id = d.id
          WHERE qr.user_id = $1 AND qr.attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata' >= (SELECT coalesce(MAX(attempted_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata'), NOW() AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') - INTERVAL '2 hours' FROM quiz_results WHERE user_id = $1)
          GROUP BY t.id, t.name, d.id, d.name
        ),
        latest_pass AS (
          SELECT * FROM session_data WHERE accuracy >= 70 ORDER BY last_attempt DESC LIMIT 1
        ),
        latest_fail AS (
          SELECT * FROM session_data WHERE accuracy < 70 ORDER BY last_attempt DESC LIMIT 1
        )
        -- Priority: 
        -- 1. If most recent session activity was a PASS, advance from it (momentum).
        -- 2. If it was a FAIL, stay and fix it.
        -- 3. Fallback to historical weakest.
        SELECT * FROM latest_pass
        UNION ALL
        SELECT * FROM latest_fail WHERE NOT EXISTS (SELECT 1 FROM latest_pass)
        UNION ALL
        SELECT t.id as topic_id, t.name as topic_name, d.id as domain_id, d.name as domain_name, pm.accuracy, NOW() as last_attempt
        FROM performance_metrics pm
        JOIN topics t ON pm.topic_id = t.id
        JOIN domains d ON t.domain_id = d.id
        WHERE pm.user_id = $1 
        AND NOT EXISTS (SELECT 1 FROM latest_pass)
        AND NOT EXISTS (SELECT 1 FROM latest_fail)
        ORDER BY accuracy ASC
        LIMIT 1`,
      [userId]
    );

    let weakest = recommendationSource.rows[0];
    
    // Advancement Logic: If the recommendation target was passed (>= 70%), suggest the NEXT topic.
    if (weakest && weakest.accuracy >= 70) {
      const nextTopicRes = await query(
        `SELECT name FROM topics WHERE domain_id = $1 AND id > $2 ORDER BY id ASC LIMIT 1`,
        [weakest.domain_id, weakest.topic_id]
      );
      if (nextTopicRes.rows.length > 0) {
        console.log(`Advancing user from ${weakest.topic_name} to ${nextTopicRes.rows[0].name}`);
        weakest.topic_name = nextTopicRes.rows[0].name;
        weakest.isAdvancing = true;
        weakest.previous_accuracy = weakest.accuracy;
      }
    }
    
    // 5. RAG + YouTube + AI: Upgrade the recommendation with video tutorials and context
    if (weakest) {
      try {
        const genAI = getAIClient();
        const pc = getPineconeClient();
        
        // Fetch YouTube tutorials concurrently
        const ytVideos = await searchTutorials(weakest.topic_name);
        recommendation.tutorials = ytVideos;

        console.log('AI/Pinecone Status:', !!genAI, !!pc, 'YT Videos Found:', ytVideos.length);

        if (!genAI || !pc) {
          console.error('Missing AI or Pinecone configuration. API Key:', !!process.env.GEMINI_APIKEY);
          throw new Error('AI or Pinecone clients not initialized. Check your .env file.');
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-8b" });
        let context = "";
        
        try {
          const indexName = process.env.PINECONE_INDEX;
          if (!indexName) throw new Error('PINECONE_INDEX is missing in .env');
          
          const index = pc.index(indexName);
          
          // Generate embedding for the weak topic using the verified model
          const embedModel = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
          const embedResult = await embedModel.embedContent(weakest.topic_name);
          const embedding = embedResult.embedding.values;

          // Query Pinecone for official curriculum context
          const queryResponse = await index.query({
            vector: embedding,
            topK: 3,
            includeMetadata: true,
            filter: { domain: weakest.domain_name }
          });

          context = queryResponse.matches
            .map(match => match.metadata.text)
            .join("\n\n");
          console.log(`Retrieved ${queryResponse.matches.length} matches from Pinecone`);
        } catch (pineconeError) {
          console.warn("Pinecone retrieval failed for recommendation, falling back to pure LLM:", pineconeError.message);
        }

        const promptText = `
          You are an expert AI Learning Coach. A student has an accuracy of ${Math.round(weakest.accuracy)}% in "${weakest.topic_name}".
          They are at an ${recommendation.level} level overall in the learning optimizer platform.
          ${ytVideos.length > 0 ? `I have found ${ytVideos.length} YouTube tutorials for them.` : ''}
          
          ${context ? `Use the following curriculum context to provide a specific next step:\n${context}` : `The user is studying ${weakest.domain_name}. Suggest a technical next step.`}
          
          ${weakest.isAdvancing ? `NOTE: The user recently achieved ${Math.round(weakest.previous_accuracy)}% in the previous topic. They are now READY for ${weakest.topic_name}. Encourage this progression.` : ''}
          
          TASK:
          1. Recommend a "nextTopic" that helps bridge the gap in their understanding.
          2. Provide a "reason" (max 2 sentences) that is encouraging, technical, and mentions their journey since March 15.
          
          Return as JSON:
          {
            "nextTopic": "string",
            "reason": "string"
          }
        `;

        let aiJson;
        
        // Try OpenAI/OpenRouter if key is available
        if (process.env.OPENAI_API_KEY) {
          try {
            const apiKey = process.env.OPENAI_API_KEY;
            const isOpenRouter = apiKey.startsWith('sk-or-');
            const baseUrl = isOpenRouter ? 'https://openrouter.ai/api/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions';
            const model = process.env.OPENAI_MODEL || (isOpenRouter ? 'openai/gpt-3.5-turbo' : 'gpt-4');
            
            const response = await axios.post(baseUrl, {
              model: model,
              messages: [{ role: 'system', content: 'You are a technical learning coach. Return JSON only.' }, { role: 'user', content: promptText }],
              response_format: isOpenRouter ? undefined : { type: 'json_object' }
            }, {
              headers: { 
                'Authorization': `Bearer ${apiKey}`, 
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://learning-optimizer.ai',
                'X-Title': 'Learning Optimizer'
              }
            });
            
            const content = response.data.choices[0].message.content;
            aiJson = JSON.parse(content.match(/\{[\s\S]*\}/)[0]);
            console.log(`${isOpenRouter ? 'OpenRouter' : 'OpenAI'} Recommendation Generated`);
          } catch (oaErr) {
            console.warn('OpenAI/OpenRouter failed, falling back to Gemini:', oaErr.message);
          }
        }

        if (!aiJson) {
          // Gemini Fallback
          const geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash-8b" });
          const aiResult = await geminiModel.generateContent(promptText);
          const aiResponse = await aiResult.response;
          const aiText = aiResponse.text();
          const jsonMatch = aiText.match(/\{[\s\S]*\}/);
          if (jsonMatch) aiJson = JSON.parse(jsonMatch[0]);
        }

        if (aiJson) {
            recommendation.nextTopic = aiJson.nextTopic || weakest.topic_name;
            recommendation.reason = aiJson.reason;
            recommendation.isAiPowered = true;
        }

      } catch (aiError) {
        console.error("AI Recommendation completely failed. Stack:", aiError.stack || aiError);
        recommendation.nextTopic = weakest.topic_name;
        recommendation.reason = `Based on your journey since Mar 15, ${weakest.topic_name} remains your primary growth opportunity. Mastering this will solidify your foundation in ${weakest.domain_name}.`;
      }
    } else {
      recommendation.nextTopic = 'Python Foundations';
      recommendation.reason = 'Start your journey with Python Foundations to build a strong programming core.';
    }

    // Specific insight based on latest interview
    if (intv) {
      if (intvPercentage < 50) {
        recommendation.insight = `Your last interview in ${intv.domain_name} was challenging. We recommend starting with basic building blocks in that domain.`;
      } else if (intvPercentage > 85) {
        recommendation.insight = `Exceptional performance in ${intv.domain_name}! You're ready to tackle the hardest challenges there.`;
      } else {
        recommendation.insight = `Solid work on ${intv.domain_name}. Keep refining your intermediate skills to reach master level.`;
      }
    }

    res.status(200).json({
      message: 'AI Recommendations generated',
      data: recommendation
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({ error: 'Internal server error while generating recommendations.', details: error.message });
  }
};

export const getYoutubeTutorials = async (req, res) => {
  const { topic } = req.query;
  try {
    const tutorials = await searchTutorials(topic);
    res.json({ data: tutorials });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
