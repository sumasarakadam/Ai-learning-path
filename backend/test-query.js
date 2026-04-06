import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pg;
const client = new Client({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'learning_optimizer',
  password: process.env.DB_PASSWORD || 'suma2812',
  port: process.env.DB_PORT || 5432,
});

async function test() {
  try {
    await client.connect();
    console.log('Connected to DB');
    
    // Test with string param for integer column
    const res = await client.query('SELECT COUNT(*) FROM quizzes WHERE topic_id = $1 AND difficulty = $2', ['385', 'easy']);
    console.log('RESULT (with string param 385):', res.rows[0].count);
    
    client.end();
  } catch (err) {
    console.error('ERROR:', err);
    client.end();
  }
}

test();
