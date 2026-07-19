import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

export const query = (text, params) => pool.query(text, params);

export const ensureUserRoleColumn = async () => {
    try {
        await query("ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student'");
    } catch (err) {
        if (err?.code !== '42701') {
            console.error('Failed to ensure users.role column:', err);
        }
    }
};

export { pool };
