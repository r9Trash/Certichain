import { verify } from '../../../lib/jwt.js';
import { allowCors } from '../../../lib/cors.js';
import { hasRole } from '../../../lib/roles.mjs';

export default async function handler(req, res) {
    if (allowCors(req, res)) return;
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Missing token' });

    let user;
    try {
        user = verify(token);
        req.user = user;
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    if (!hasRole(user, ['institution'])) {
        return res.status(403).json({ error: 'Only institutions can upload certificate files' });
    }

    const { fileName, fileType, fileBase64 } = req.body || {};
    if (!fileName || !fileType || !fileBase64) {
        return res.status(400).json({ error: 'Missing file data' });
    }

    const allowedMimeTypes = new Set(['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
    const normalizedFileName = (fileName || '').toLowerCase();
    const normalizedFileType = (fileType || '').toLowerCase();
    const hasAllowedExtension = allowedExtensions.some((ext) => normalizedFileName.endsWith(ext));
    const hasAllowedMimeType = allowedMimeTypes.has(normalizedFileType);

    if (!hasAllowedExtension && !hasAllowedMimeType) {
        return res.status(400).json({ error: 'Invalid file format. Please upload a PDF or image file.' });
    }

    const pinataJwt = process.env.PINATA_JWT;
    if (!pinataJwt) {
        return res.status(500).json({ error: 'PINATA_JWT is not configured on the backend' });
    }

    try {
        const buffer = Buffer.from(fileBase64, 'base64');
        const formData = new FormData();
        formData.append('file', new Blob([buffer], { type: fileType }), fileName);

        const pinataRes = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${pinataJwt}`
            },
            body: formData
        });

        const data = await pinataRes.json();
        if (!pinataRes.ok) {
            const message = typeof data?.error === 'string'
                ? data.error
                : data?.error?.message || data?.error?.error || 'IPFS upload failed';
            throw new Error(message);
        }

        const gateway = process.env.PINATA_GATEWAY || 'https://gateway.pinata.cloud';
        return res.status(200).json({
            success: true,
            ipfsCid: data.IpfsHash,
            ipfsUrl: `${gateway}/ipfs/${data.IpfsHash}`
        });
    } catch (err) {
        console.error('IPFS upload error:', err);
        return res.status(500).json({ error: err.message || 'IPFS upload failed' });
    }
}
