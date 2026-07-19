import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRole, hasRole } from '../lib/roles.mjs';

test('normalizeRole maps institution aliases to institution', () => {
    assert.equal(normalizeRole('organisation'), 'institution');
    assert.equal(normalizeRole('Institution'), 'institution');
});

test('hasRole allows only permitted roles', () => {
    assert.equal(hasRole({ role: 'institution' }, ['institution']), true);
    assert.equal(hasRole({ role: 'student' }, ['institution']), false);
    assert.equal(hasRole({ role: 'verifier' }, ['student', 'verifier']), true);
});
