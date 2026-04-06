import pg from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const pool = new pg.Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT
});

const FOUNDATION_MAPPING = {
  "Java": 424,
  "JavaScript": 416,
  "Machine Learning": 419,
  "Python": 410,
  "SQL": 422
};

const FILE_MAPPING = {
  "Java": "java_quiz.json",
  "JavaScript": "js_quiz.json",
  "Machine Learning": "ml_quiz.json",
  "Python": "python_quiz.json",
  "SQL": "SQL_quiz.json"
};

async function seedDomain(domainName, topicId, filename) {
  const filePath = path.join(process.cwd(), 'quiz_ques', filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`File not found: ${filePath}`);
    return;
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const phases = data.phases;
  
  let count = 0;
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const questions = phases[difficulty] || [];
    for (const q of questions) {
      try {
        const options = q.options; 
        const optionsArray = Array.isArray(options) ? options : Object.values(options);
        
        // Map label (e.g., "B") to the actual text if options is an object
        const correctText = (typeof options === 'object' && !Array.isArray(options)) 
          ? options[q.correctAnswer] 
          : q.correctAnswer;

        await pool.query(
          `INSERT INTO quizzes (topic_id, question, options, correct_answer, explanation, difficulty, code)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (topic_id, question) 
           DO UPDATE SET 
             correct_answer = EXCLUDED.correct_answer,
             options = EXCLUDED.options,
             explanation = EXCLUDED.explanation,
             difficulty = EXCLUDED.difficulty,
             code = EXCLUDED.code`,
          [topicId, q.question, JSON.stringify(optionsArray), correctText, q.explanation, difficulty, q.code || null]
        );
        count++;
      } catch (err) {
        // console.error(`Error inserting question: ${q.question.substring(0, 30)}...`, err.message);
      }
    }
  }
  console.log(`- Seeded ${count} questions for ${domainName} (Topic ID: ${topicId})`);
}

async function run() {
  console.log('Starting comprehensive quiz re-seed...');
  try {
    for (const [domain, topicId] of Object.entries(FOUNDATION_MAPPING)) {
      await seedDomain(domain, topicId, FILE_MAPPING[domain]);
    }
    console.log('Re-seed complete.');
  } catch (err) {
    console.error('Seed failed:', err);
  } finally {
    await pool.end();
  }
}

run();
