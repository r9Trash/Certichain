const ROLE_ALIASES = {
    student: 'student',
    institution: 'institution',
    organisation: 'institution',
    organization: 'institution',
    issuer: 'institution',
    verifier: 'verifier',
    admin: 'institution'
};

export function normalizeRole(role) {
    if (!role) return 'student';
    const normalized = String(role).trim().toLowerCase();
    return ROLE_ALIASES[normalized] || 'student';
}

export function hasRole(user, allowedRoles = []) {
    const required = allowedRoles.map(normalizeRole);
    if (!required.length) return true;
    const role = normalizeRole(user?.role || user?.userRole || user?.type);
    return required.includes(role);
}
