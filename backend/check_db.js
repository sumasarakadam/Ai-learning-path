import { query } from './config/db.js';

async function checkConstraints() {
  try {
    const constraints = await query(`
        SELECT
            conname AS constraint_name,
            contype AS constraint_type,
            pg_get_constraintdef(c.oid) AS constraint_definition
        FROM
            pg_constraint c
        JOIN
            pg_namespace n ON n.oid = c.connamespace
        WHERE
            n.nspname = 'public'
            AND conrelid = 'quizzes'::regclass;
    `);
    
    console.log('--- Constraints on Quizzes ---');
    console.table(constraints.rows);

    const indexes = await query(`
        SELECT
            indexname,
            indexdef
        FROM
            pg_indexes
        WHERE
            tablename = 'quizzes';
    `);
    console.log('--- Indexes on Quizzes ---');
    console.table(indexes.rows);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkConstraints();
