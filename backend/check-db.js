import { query } from './config/db.js';

async function check() {
  const res = await query(`
    SELECT d.name as domain, q.difficulty, COUNT(*) as count 
    FROM quizzes q 
    JOIN topics t ON q.topic_id = t.id 
    JOIN domains d ON t.domain_id = d.id 
    GROUP BY d.name, q.difficulty 
    ORDER BY d.name, q.difficulty
  `);
  
  console.log('--- DIFFICULTY BREAKDOWN ---');
  res.rows.forEach(row => {
    console.log(`${row.domain} | ${row.difficulty}: ${row.count}`);
  });

  const domains = await query('SELECT * FROM domains ORDER BY id');
  console.log('\n--- DOMAINS ---');
  console.table(domains.rows);
  
  process.exit(0);
}

check();
