import fs from 'fs';
import path from 'path';
import { query } from './config/db.js';

const QUIZ_DIR = './quiz_ques';

async function seed() {
  try {
    const files = fs.readdirSync(QUIZ_DIR).filter(f => f.endsWith('.json'));
    console.log(`Found ${files.length} quiz files.`);

    for (const file of files) {
      const filePath = path.join(QUIZ_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      
      if (!content || content.trim() === '') {
        console.warn(`[WARN] Skipping empty file: ${file}`);
        continue;
      }

      let data;
      try {
        data = JSON.parse(content);
      } catch (e) {
        console.error(`[ERROR] Failed to parse JSON in ${file}:`, e.message);
        continue;
      }

      const domainName = data.domain || file.replace('_quiz.json', '').toUpperCase();
      console.log(`Processing domain: ${domainName}`);

      // 1. Ensure Domain exists
      let domainRes = await query('SELECT id FROM domains WHERE name = $1', [domainName]);
      let domainId;
      if (domainRes.rows.length === 0) {
        domainRes = await query('INSERT INTO domains (name, description) VALUES ($1, $2) RETURNING id', [domainName, `Quizzes for ${domainName}`]);
        domainId = domainRes.rows[0].id;
        console.log(`Created new domain: ${domainName} (ID: ${domainId})`);
      } else {
        domainId = domainRes.rows[0].id;
      }

      // 2. Create a default topic for this domain if none exists
      // In this setup, we'll put all questions from the JSON into a single 'General' topic for now
      // Or we could create one topic per difficulty? Let's use one topic per domain for simplification.
      const topicName = `General ${domainName}`;
      let topicRes = await query('SELECT id FROM topics WHERE name = $1 AND domain_id = $2', [topicName, domainId]);
      let topicId;
      if (topicRes.rows.length === 0) {
        topicRes = await query('INSERT INTO topics (domain_id, name, difficulty) VALUES ($1, $2, $3) RETURNING id', [domainId, topicName, 'all']);
        topicId = topicRes.rows[0].id;
        console.log(`Created new topic: ${topicName} (ID: ${topicId})`);
      } else {
        topicId = topicRes.rows[0].id;
      }

      // 3. Insert Quizzes
      const phases = data.phases || {};
      let totalInserted = 0;

      for (const [difficulty, questions] of Object.entries(phases)) {
        if (!Array.isArray(questions)) continue;

        for (const q of questions) {
          const { question, options, correctAnswer, correct_answer, explanation } = q;
          const finalCorrectAnswer = correctAnswer || correct_answer;
          
          if (!question || !options || !finalCorrectAnswer) {
            console.warn(`[WARN] Skipping invalid question in ${file}: ${question?.substring(0, 20)}...`);
            continue;
          }

          try {
            await query(
              `INSERT INTO quizzes (topic_id, question, options, correct_answer, explanation, difficulty) 
               VALUES ($1, $2, $3, $4, $5, $6) 
               ON CONFLICT (topic_id, question) DO UPDATE SET 
                  options = EXCLUDED.options, 
                  correct_answer = EXCLUDED.correct_answer, 
                  explanation = EXCLUDED.explanation,
                  difficulty = EXCLUDED.difficulty`,
              [topicId, question, JSON.stringify(options), finalCorrectAnswer, explanation || '', difficulty.toLowerCase()]
            );
            totalInserted++;
          } catch (err) {
            console.error(`Error inserting question: ${question.substring(0, 30)}...`, err.message);
          }
        }
      }
      console.log(`Inserted ${totalInserted} quizzes for ${domainName}`);
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
