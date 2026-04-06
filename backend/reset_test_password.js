import { query } from './config/db.js';

async function resetPassword() {
    try {
        await query(
            'UPDATE users SET password = $1 WHERE email = $2',
            ['password', 'test@example.com']
        );
        console.log('Password reset for test@example.com to "password"');
    } catch (err) {
        console.error('Error resetting password:', err.message);
    } finally {
        process.exit();
    }
}

resetPassword();
