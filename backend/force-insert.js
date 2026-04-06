import { query } from './config/db.js';
import fs from 'fs';

async function run() {
  const domains = [
    { file: 'js_quiz.json', id: 5 },
    { file: 'ml_quiz.json', id: 7 }
  ];

  for (const { file, id } of domains) {
    const data = JSON.parse(fs.readFileSync(`./quiz_ques/${file}`, 'utf8'));
    
    // Create a NEW topic to be sure
    const topicRes = await query('INSERT INTO topics (name, domain_id) VALUES ($1, $2) RETURNING id', [`Technical Interview - ${data.domain}`, id]);
    const topicId = topicRes.rows[0].id;
    
    let count = 0;
    for (const [diff, qs] of Object.entries(data.phases)) {
      for (const q of qs) {
        try {
          await query(
            'INSERT INTO quizzes (topic_id, question, options, correct_answer, explanation, difficulty) VALUES ($1, $2, $3, $4, $5, $6)',
            [topicId, q.question, JSON.stringify(q.options), q.correctAnswer, q.explanation, diff]
          );
          count++;
        } catch (e) {
          // Skip duplicates
        }
      }
    }
    console.log(`Successfully force-inserted ${count} questions into Topic ${topicId} for Domain ${id} (${data.domain})`);
  }
  process.exit(0);
}

run();
