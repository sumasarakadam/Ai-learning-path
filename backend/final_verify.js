import { query } from './config/db.js';

async function verify() {
  try {
    const domainCounts = await query(`
      SELECT d.name, COUNT(q.id) as count
      FROM domains d
      LEFT JOIN topics t ON t.domain_id = d.id
      LEFT JOIN quizzes q ON q.topic_id = t.id
      GROUP BY d.name
      ORDER BY count DESC
    `);
    
    console.log('--- ALL DOMAINS COUNT ---');
    console.table(domainCounts.rows);

    const sqlQuestions = await query(`
        SELECT q.question, q.options, t.name as topic_name
        FROM quizzes q
        JOIN topics t ON q.topic_id = t.id
        JOIN domains d ON t.domain_id = d.id
        WHERE d.name = 'SQL'
        LIMIT 5
    `);
    console.log('--- SQL SAMPLE ---');
    sqlQuestions.rows.forEach(r => {
        console.log(`Topic: ${r.topic_name} | Q: ${r.question.substring(0, 50)}... | OptionsType: ${typeof r.options}`);
        console.log(`Options: ${JSON.stringify(r.options)}`);
    });

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

verify();
