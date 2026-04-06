import { query } from './config/db.js';

async function audit() {
  try {
    const topics = await query(`
      SELECT t.id, t.name, d.name as domain_name, COUNT(q.id) as q_count
      FROM topics t
      JOIN domains d ON t.domain_id = d.id
      LEFT JOIN quizzes q ON q.topic_id = t.id
      WHERE d.name = 'SQL'
      GROUP BY t.id, t.name, d.name
    `);
    
    console.log('--- SQL Topics Audit ---');
    console.table(topics.rows);

    const checkDuplicates = await query(`
        SELECT question, COUNT(*) 
        FROM quizzes 
        GROUP BY question 
        HAVING COUNT(*) > 1 
        LIMIT 5
    `);
    console.log('--- Sample Duplicate Questions (if any) ---');
    console.table(checkDuplicates.rows);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

audit();
