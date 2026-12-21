import test from 'node:test';
import assert from 'node:assert/strict';
import { cases, matchCase, explain } from './scenarios.mjs';
import { parse, audit } from './model.mjs';
import { diagnose } from './mus.mjs';
for (const [i, c] of cases.entries()) test(c.title, () => {
    const n = c.names.length;
    const rows = c.rules.map(text => ({ text, on: true }));
    assert.equal(matchCase(n, rows), c);
    const rules = c.rules.map((t, j) => parse(t, j, n));
    const { conflicts, repairs } = diagnose(n, rules);
    assert.deepEqual([conflicts.length, repairs.minimum, repairs.options.length], [[2, 1, 2], [2, 2, 6], [1, 1, 4]][i]);
    for (const option of repairs.options) assert.ok(audit(rules, option).valid);
    rows[0].text = '!B';
    assert.equal(matchCase(n, rows), undefined);
});
test('disabled R3 preserves R4 in explanation', () => {
    const text = explain([1, 2, 3], [[1], [-1, 2], [-1, -2]], cases[0].names, id => 'R' + [1, 2, 4][id - 1]);
    assert.match(text, /R4 · Publish and Review/);
    assert.doesNotMatch(text, /R3/);
});
