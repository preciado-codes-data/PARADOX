import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnose } from './mus.mjs';
import { audit, readModel } from './model.mjs';

// Independent oracle: a BigInt truth column per variable, then intersect
// columns for every subset. No engine masks or witness propagation.
function check(n, rows) {
    const all = (1n << BigInt(2 ** n)) - 1n;
    const col = Array.from({ length: n }, (_, j) => {
        let value = 0n;
        for (let k = 0; k < 2 ** n; k++)value = value * 2n + BigInt(Math.floor(k / 2 ** j) % 2);
        return value;
    });
    const ids = rows.map((_, i) => i + 1);
    const subsets = [{ keep: [], truth: all }];
    rows.forEach((row, i) => {
        const clause = row.reduce((a, x) => a | (x > 0 ? col[x - 1] : all ^ col[-x - 1]), 0n);
        subsets.push(...subsets.map(s => ({ keep: s.keep.concat(i + 1), truth: s.truth & clause })));
    });
    const sat = new Set(subsets.filter(s => s.truth).map(s => String(s.keep)));
    const best = Math.max(...subsets.filter(s => s.truth).map(s => s.keep.length));
    const expected = subsets.filter(s => s.truth && s.keep.length === best)
        .map(s => ids.filter(id => !s.keep.includes(id)));
    const mus = subsets.filter(s => !s.truth && s.keep.every(id =>
        sat.has(String(s.keep.filter(x => x !== id))))).map(s => s.keep);
    const { conflicts, repairs } = diagnose(n, rows);
    const keys = sets => sets.map(String).sort();
    assert.equal(repairs.minimum, rows.length - best);
    assert.deepEqual(keys(repairs.options.map(o => o.remove)), keys(expected));
    assert.deepEqual(keys(conflicts.map(c => c.ids)), keys(mus));
    function failed(group, values) {
        assert.equal(values.length, n);
        for (const v of values) assert.equal(typeof v, 'boolean');
        return group.filter(id => !rows[id - 1].some(x => values[Math.abs(x) - 1] === (x > 0)));
    }
    for (const o of repairs.options) assert.deepEqual(failed(ids, o.values), o.remove);
    for (const c of conflicts) {
        assert.deepEqual(c.proofs.map(p => p.remove), c.ids);
        for (const p of c.proofs) assert.deepEqual(failed(c.ids, p.values), [p.remove]);
    }
}
test('1000 reproducible differential cases, seed 20261221', () => {
    let seed = 20261221;
    function pick(max) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return Math.floor(seed / 2 ** 32 * max);
    }
    for (let i = 0; i < 1000; i++) {
        const n = 1 + pick(8);
        const rows = Array.from({ length: pick(13) }, () => Array.from({ length: 1 + pick(4) },
            () => (1 + pick(n)) * (pick(2) ? 1 : -1)));
        try { check(n, rows) } catch (e) { console.error({ i, n, rows }); throw e }
    }
});
test('boundary: 64 optimal repairs, 81 MUS and full-length clauses', () => {
    const pairs = [1, 2, 3, 4, 5, 6].flatMap(x => [[x], [-x]]);
    const repeated = [[1], [-1, 2], [-2, 3], [-3]].flatMap(r => [r, r, r]);
    for (const rows of [pairs, repeated, pairs.map(([x]) => Array(16).fill(x))]) check(8, rows);
    assert.equal(diagnose(8, pairs).repairs.options.length, 64);
    assert.equal(diagnose(8, repeated).conflicts.length, 81);
});
test('reject malformed certificates', () => {
    for (const [values, remove] of [[['false'], []], [[true], [99]], [[false], [1, 1]],
    [[true, false], []], [[], [1]], [[false], ['1']], [[true], null]])
        assert.equal(audit([[1]], { values, remove }, 1).valid, false);
});
test('reject malformed imports', () => {
    const row = { on: true, text: 'A' };
    for (const rows of [[null], [{ ...row, on: 1 }], [{ ...row, text: 'A'.repeat(257) }],
    [{ ...row, text: 'Α' }], [{ ...row, text: 'A\u200b' }], Array(13).fill(row)])
        assert.throws(() => readModel(JSON.stringify({ version: 1, n: 1, rows })));
});
