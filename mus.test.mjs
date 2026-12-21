import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnose } from './mus.mjs';
const ids = (n, rows) => diagnose(n, rows).conflicts.map(c => c.ids);
test('overlap and global repairs', () => {
    const result = diagnose(2, [[1], [-1, 2], [-2], [-1, -2]]);
    assert.deepEqual(result.conflicts.map(c => c.ids), [[1, 2, 3], [1, 2, 4]]);
    assert.deepEqual(result.repairs.options.map(o => o.remove), [[1], [2]]);
});
test('empty and satisfiable', () => {
    assert.deepEqual(ids(1, []), []);
    assert.deepEqual(ids(1, [[1], [1, -1]]), []);
});
test('minimal conflicts may have different sizes', () => {
    assert.deepEqual(ids(3, [[1], [-1], [2], [-2, 3], [-3]]), [[1, 2], [3, 4, 5]]);
});
test('duplicates have separate IDs and tautologies cannot be essential', () => {
    assert.deepEqual(ids(1, [[1], [1], [-1], [1, -1]]), [[1, 3], [2, 3]]);
});
test('upper limits including assignment 255', () => {
    const rows = Array.from({ length: 8 }, (_, i) => [i + 1]);
    rows.push([-1, -2, -3, -4, -5, -6, -7, -8], [1, -1], [2, -2], [3, -3]);
    const { conflicts } = diagnose(8, rows);
    assert.equal(conflicts.length, 1);
    assert.deepEqual(conflicts[0].proofs.at(-1), { remove: 9, values: Array(8).fill(true) });
});
test('invalid literals rejected', () => assert.throws(() => diagnose(1, [[0]]), TypeError));
test('independent truth table checks all MUS and local proofs for 256 models', () => {
    const pool = [[1], [-1], [2], [-2], [1, 2], [-1, 2], [1, -2], [-1, -2]];
    const truth = [[1, 2], [1, -2], [-1, 2], [-1, -2]];
    for (let k = 0; k < 256; k++) {
        const rows = pool.filter((_, i) => k & 2 ** i);
        const holds = (id, t) => rows[id - 1].some(x => t.includes(x));
        const subsets = [[]];
        rows.forEach((_, i) => subsets.push(...subsets.map(s => s.concat(i + 1))));
        const bad = subsets.filter(s => !truth.some(t => s.every(id => holds(id, t))));
        const expected = bad.filter(s => !bad.some(b => b.length < s.length && b.every(id => s.includes(id))));
        const { conflicts } = diagnose(2, rows);
        assert.deepEqual(conflicts.map(c => c.ids), expected);
        for (const { ids, proofs } of conflicts) {
            assert.deepEqual(proofs.map(p => p.remove), ids);
            for (const { remove, values } of proofs) {
                const t = values.map((v, i) => v ? i + 1 : -i - 1);
                for (const id of ids) assert.equal(holds(id, t), id !== remove);
            }
        }
    }
});
