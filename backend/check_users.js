import { query } from './config/db.js';

async function checkUsers() {
    try {
        const result = await query('SELECT id, name, email, password FROM users');
        console.log('Existing Users:');
        console.table(result.rows);
    } catch (err) {
        console.error('Error checking users:', err.message);
    } finally {
        process.exit();
    }
}

checkUsers();
