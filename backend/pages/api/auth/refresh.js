import { sign, verify } from '../../../lib/jwt.js';
import { allowCors } from '../../../lib/cors.js';

export default async function handler(req, res) {
    if (allowCors(req, res)) return;
    if (req.method !== 'POST') return res.status(405).end();

    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Missing token' });

    try {
        // Verify the token (even if expired, we can still decode it)
        let payload;
        try {
            payload = verify(token);
        } catch (err) {
            // Try to decode expired token
            if (err.name === 'TokenExpiredError') {
                // Extract payload from expired token
                const parts = token.split('.');
                if (parts.length !== 3) {
                    return res.status(401).json({ error: 'Invalid token format' });
                }
                try {
                    const decoded = JSON.parse(Buffer.from(parts[1], 'base64').toString());
                    payload = decoded;
                } catch (decodeErr) {
                    return res.status(401).json({ error: 'Failed to decode token' });
                }
            } else {
                throw err;
            }
        }

        // Generate new token with same payload
        const newToken = sign({ id: payload.id, email: payload.email });
        return res.status(200).json({ token: newToken });
    } catch (err) {
        console.error('Token refresh error:', err);
        return res.status(401).json({ error: 'Failed to refresh token' });
    }
}
