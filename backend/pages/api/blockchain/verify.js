import { verifyCertificate } from '../../../lib/blockchain.js';
import { verify as verifyJWT } from '../../../lib/jwt.js';
import { allowCors } from '../../../lib/cors.js';
import { hasRole } from '../../../lib/roles.mjs';

export default async function handler(req, res) {
    if (allowCors(req, res)) return;
    if (req.method !== 'GET') return res.status(405).end();

    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Missing token' });

    let user;
    try {
        user = verifyJWT(token);
        req.user = user;
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    if (!hasRole(user, ['student', 'institution', 'verifier'])) {
        return res.status(403).json({ error: 'Your role cannot verify certificates' });
    }

    const { hash } = req.query;
    if (!hash) return res.status(400).json({ error: 'Missing hash parameter' });

    try {
        const result = await verifyCertificate(hash);

        if (!result) {
            return res.status(404).json({
                success: false,
                error: 'Certificate not found on blockchain'
            });
        }

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (err) {
        console.error('Verify error:', err);
        return res.status(500).json({ error: err.message || 'Failed to verify certificate' });
    }
}
