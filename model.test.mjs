import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, readModel, audit } from './model.mjs';
import { diagnose } from './mus.mjs';
test('round trip preserves disabled rows', () => {
    const rows = [{ text: '!a B', on: false }];
    assert.deepEqual(readModel(JSON.stringify({ version: 1, n: 2, rows })), { n: 2, rows });
    assert.deepEqual(parse(rows[0].text, 'R1', 2), [-1, 2]);
});
test('invalid imports including disabled rules', () => {
    for (const text of ['', 'C', '!', '<script>', 'A '.repeat(17)])
        assert.throws(() => readModel(JSON.stringify({ version: 1, n: 2, rows: [{ text, on: false }] })));
    assert.throws(() => readModel('{'));
});
test('audit accepts six repairs and rejects a wrong witness', () => {
    const rules = [[1], [-1], [2], [-2, 3], [-3]];
    const { options } = diagnose(3, rules).repairs;
    assert.equal(options.length, 6);
    for (const o of options) assert.ok(audit(rules, o).valid);
    assert.equal(audit([[1]], { values: [false], remove: [] }).valid, false);
});
