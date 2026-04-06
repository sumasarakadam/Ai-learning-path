import { query } from './config/db.js';

async function check() {
  const res = await query(`
    SELECT d.id as d_id, d.name as d_name, t.id as t_id, t.name as t_name, COUNT(q.id) as q_count 
    FROM domains d 
    JOIN topics t ON d.id = t.domain_id 
    LEFT JOIN quizzes q ON t.id = q.topic_id 
    GROUP BY d.id, d.name, t.id, t.name
    HAVING COUNT(q.id) > 0
    ORDER BY d.id
  `);
  
  console.log('--- ALL POPULATED TOPICS ---');
  res.rows.forEach(row => {
    console.log(JSON.stringify(row));
  });
  process.exit(0);
}

check();
