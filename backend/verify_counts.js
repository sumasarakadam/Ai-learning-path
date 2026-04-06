import { query } from './config/db.js';

async function verify() {
  try {
    const results = await query(`
      SELECT d.name, COUNT(q.id) as count
      FROM domains d
      LEFT JOIN topics t ON t.domain_id = d.id
      LEFT JOIN quizzes q ON q.topic_id = t.id
      WHERE d.name IN ('Python', 'Java', 'JavaScript', 'Machine Learning', 'SQL')
      GROUP BY d.name
      ORDER BY d.name ASC
    `);
    
    console.log('--- Domain Question Counts ---');
    results.rows.forEach(r => {
      console.log(`${r.name}: ${r.count} questions`);
    });
    
    const sample = await query(`SELECT options FROM quizzes LIMIT 1`);
    console.log('--- Sample Options Format ---');
    console.log(sample.rows[0]?.options);
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

verify();
