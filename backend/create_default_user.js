import { query } from './config/db.js';

async function createUser() {
    try {
        await query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING',
            ['Test User', 'test@example.com', 'password', 'student']
        );
        console.log('Default user created or already exists.');
    } catch (err) {
        console.error('Error creating user:', err.message);
    } finally {
        process.exit();
    }
}

createUser();
