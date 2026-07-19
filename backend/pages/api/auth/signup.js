import { allowCors } from '../../../lib/cors';
import bcrypt from 'bcryptjs';
import { ensureUserRoleColumn, query } from '../../../lib/db';
import { normalizeRole } from '../../../lib/roles.mjs';
import { sign } from '../../../lib/jwt';

export default async function handler(req, res) {
    if (allowCors(req, res)) return;
    if (req.method !== 'POST') return res.status(405).end();
    const { email, password, name, role } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

    try {
        await ensureUserRoleColumn();
        const normalizedRole = normalizeRole(role);
        const hashed = await bcrypt.hash(password, 10);
        const result = await query(
            'INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, name, role',
            [email, hashed, name || email.split('@')[0], normalizedRole]
        );
        const user = result.rows[0];
        const token = sign({ id: user.id, email: user.email, role: user.role || normalizedRole });
        return res.status(201).json({ id: user.id, email: user.email, name: user.name, role: user.role || normalizedRole, token });
    } catch (err) {
        // Handle unique constraint (user exists)
        if (err.code === '23505') return res.status(409).json({ error: 'User already exists' });
        console.error('Signup error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
}
