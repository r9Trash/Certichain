module.exports = [
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js"));

module.exports = mod;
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
"[externals]/pg [external] (pg, esm_import)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

const mod = await __turbopack_context__.y("pg");

__turbopack_context__.n(mod);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, true);}),
"[project]/lib/db.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "ensureUserRoleColumn",
    ()=>ensureUserRoleColumn,
    "ensureVerificationTable",
    ()=>ensureVerificationTable,
    "pool",
    ()=>pool,
    "query",
    ()=>query
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
const pool = new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$29$__["Pool"]({
    connectionString: process.env.DATABASE_URL
});
const query = (text, params)=>pool.query(text, params);
const ensureUserRoleColumn = async ()=>{
    try {
        await query("ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student'");
    } catch (err) {
        if (err?.code !== '42701') {
            console.error('Failed to ensure users.role column:', err);
        }
    }
};
const ensureVerificationTable = async ()=>{
    try {
        await query(`
            CREATE TABLE IF NOT EXISTS verifications (
                id TEXT PRIMARY KEY,
                holder TEXT NOT NULL,
                certificate_title TEXT,
                issue_date DATE,
                verified BOOLEAN DEFAULT false,
                user_id INTEGER REFERENCES users(id),
                created_at TIMESTAMPTZ DEFAULT now()
            )
        `);
        await query("ALTER TABLE verifications ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id)");
    } catch (err) {
        console.error('Failed to ensure verifications table:', err);
    }
};
;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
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
"[project]/pages/api/verification/index.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "default",
    ()=>handler
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$cors$2e$js__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/cors.js [api] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/db.js [api] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jwt$2e$js__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/jwt.js [api] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$roles$2e$mjs__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/roles.mjs [api] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$api$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$api$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
async function handler(req, res) {
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$cors$2e$js__$5b$api$5d$__$28$ecmascript$29$__["allowCors"])(req, res)) return;
    // Check auth (convert middleware pattern for next.js api route)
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
        'student',
        'institution',
        'verifier'
    ])) {
        return res.status(403).json({
            error: 'Your role cannot access verification records'
        });
    }
    if (req.method === 'GET') {
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$api$5d$__$28$ecmascript$29$__["ensureVerificationTable"])();
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$api$5d$__$28$ecmascript$29$__["query"])('SELECT id, holder, certificate_title, issue_date, verified FROM verifications WHERE user_id = $1 ORDER BY created_at DESC', [
                user.id
            ]);
            return res.status(200).json(result.rows);
        } catch (err) {
            console.error('Verification fetch error:', err);
            return res.status(500).json({
                error: 'Failed to fetch verifications'
            });
        }
    }
    if (req.method === 'POST') {
        const { holder, certificate_title, issue_date, verified } = req.body || {};
        if (!holder) return res.status(400).json({
            error: 'Holder required'
        });
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$api$5d$__$28$ecmascript$29$__["ensureVerificationTable"])();
            const id = Math.random().toString(36).substr(2, 9);
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$api$5d$__$28$ecmascript$29$__["query"])('INSERT INTO verifications (id, holder, certificate_title, issue_date, verified, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, holder, certificate_title, issue_date, verified', [
                id,
                holder,
                certificate_title,
                issue_date,
                verified || false,
                user.id
            ]);
            return res.status(201).json(result.rows[0]);
        } catch (err) {
            console.error('Verification create error:', err);
            return res.status(500).json({
                error: 'Failed to create verification'
            });
        }
    }
    res.status(405).end();
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1279b616._.js.map