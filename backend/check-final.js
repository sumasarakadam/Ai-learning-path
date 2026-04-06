import { query } from './config/db.js';

async function check() {
  const domains = ['JavaScript', 'Machine Learning', 'SQL', 'Python', 'Java', 'Data Structures'];
  for (const name of domains) {
    const res = await query(`
      SELECT q.difficulty, COUNT(*) as count 
      FROM quizzes q 
      JOIN topics t ON q.topic_id = t.id 
      JOIN domains d ON t.domain_id = d.id 
      WHERE d.name ILIKE $1 
      GROUP BY q.difficulty
    `, [name]);
    console.log('\n--- ' + name + ' ---');
    if (res.rows.length === 0) {
        console.log('NO QUESTIONS');
    } else {
        res.rows.forEach(row => console.log(row.difficulty + ': ' + row.count));
    }
  }
  process.exit(0);
}
check();
