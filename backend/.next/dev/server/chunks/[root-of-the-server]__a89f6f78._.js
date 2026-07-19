module.exports = [
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/jsonwebtoken [external] (jsonwebtoken, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("jsonwebtoken", () => require("jsonwebtoken"));

module.exports = mod;
}),
"[project]/lib/jwt.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "sign",
    ()=>sign,
    "verify",
    ()=>verify
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$jsonwebtoken__$5b$external$5d$__$28$jsonwebtoken$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/jsonwebtoken [external] (jsonwebtoken, cjs)");
;
const SECRET = process.env.JWT_SECRET || 'default-secret-change-me';
const sign = (payload)=>__TURBOPACK__imported__module__$5b$externals$5d2f$jsonwebtoken__$5b$external$5d$__$28$jsonwebtoken$2c$__cjs$29$__["default"].sign(payload, SECRET, {
        expiresIn: '90d'
    });
const verify = (token)=>__TURBOPACK__imported__module__$5b$externals$5d2f$jsonwebtoken__$5b$external$5d$__$28$jsonwebtoken$2c$__cjs$29$__["default"].verify(token, SECRET);
}),
"[project]/lib/cors.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "allowCors",
    ()=>allowCors
]);
function allowCors(req, res) {
    const origin = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return true;
    }
    return false;
}
}),
"[project]/lib/roles.mjs [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "hasRole",
    ()=>hasRole,
    "normalizeRole",
    ()=>normalizeRole
]);
const ROLE_ALIASES = {
    student: 'student',
    institution: 'institution',
    organisation: 'institution',
    organization: 'institution',
    issuer: 'institution',
    verifier: 'verifier',
    admin: 'institution'
};
function normalizeRole(role) {
    if (!role) return 'student';
    const normalized = String(role).trim().toLowerCase();
    return ROLE_ALIASES[normalized] || 'student';
}
function hasRole(user, allowedRoles = []) {
    const required = allowedRoles.map(normalizeRole);
    if (!required.length) return true;
    const role = normalizeRole(user?.role || user?.userRole || user?.type);
    return required.includes(role);
}
}),
"[project]/pages/api/ipfs/upload.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>handler
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jwt$2e$js__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/jwt.js [api] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$cors$2e$js__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/cors.js [api] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$roles$2e$mjs__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/roles.mjs [api] (ecmascript)");
;
;
;
async function handler(req, res) {
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$cors$2e$js__$5b$api$5d$__$28$ecmascript$29$__["allowCors"])(req, res)) return;
    if (req.method !== 'POST') return res.status(405).json({
        error: 'Method not allowed'
    });
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({
        error: 'Missing token'
    });
    let user;
    try {
        user = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jwt$2e$js__$5b$api$5d$__$28$ecmascript$29$__["verify"])(token);
        req.user = user;
    } catch (err) {
        return res.status(401).json({
            error: 'Invalid token'
        });
    }
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$roles$2e$mjs__$5b$api$5d$__$28$ecmascript$29$__["hasRole"])(user, [
        'institution'
    ])) {
        return res.status(403).json({
            error: 'Only institutions can upload certificate files'
        });
    }
    const { fileName, fileType, fileBase64 } = req.body || {};
    if (!fileName || !fileType || !fileBase64) {
        return res.status(400).json({
            error: 'Missing file data'
        });
    }
    const allowedMimeTypes = new Set([
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp'
    ]);
    const allowedExtensions = [
        '.pdf',
        '.jpg',
        '.jpeg',
        '.png',
        '.webp'
    ];
    const normalizedFileName = (fileName || '').toLowerCase();
    const normalizedFileType = (fileType || '').toLowerCase();
    const hasAllowedExtension = allowedExtensions.some((ext)=>normalizedFileName.endsWith(ext));
    const hasAllowedMimeType = allowedMimeTypes.has(normalizedFileType);
    if (!hasAllowedExtension && !hasAllowedMimeType) {
        return res.status(400).json({
            error: 'Invalid file format. Please upload a PDF or image file.'
        });
    }
    const pinataJwt = process.env.PINATA_JWT;
    if (!pinataJwt) {
        return res.status(500).json({
            error: 'PINATA_JWT is not configured on the backend'
        });
    }
    try {
        const buffer = Buffer.from(fileBase64, 'base64');
        const formData = new FormData();
        formData.append('file', new Blob([
            buffer
        ], {
            type: fileType
        }), fileName);
        const pinataRes = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${pinataJwt}`
            },
            body: formData
        });
        const data = await pinataRes.json();
        if (!pinataRes.ok) {
            const message = typeof data?.error === 'string' ? data.error : data?.error?.message || data?.error?.error || 'IPFS upload failed';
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
        return res.status(500).json({
            error: err.message || 'IPFS upload failed'
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__a89f6f78._.js.map