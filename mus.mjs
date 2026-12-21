import { analyze } from './engine.mjs';

export function diagnose(n, rules) {
    const repairs = analyze(n, rules); // Reuse input validation and exact repairs.
    if (repairs.minimum === 0) return { repairs, conflicts: [] };

    // Bit i denotes rule i+1. -1 means no satisfying assignment is known.
    const witness = new Int16Array(2 ** rules.length).fill(-1);
    const decode = value => Array.from({ length: n }, (_, i) => Boolean(value & (1 << i)));
    for (let value = 0; value < 2 ** n; value++) {
        const assignment = decode(value);
        let mask = 0;
        rules.forEach((row, i) => {
            if (row.some(x => assignment[Math.abs(x) - 1] === (x > 0))) mask |= 1 << i;
        });
        witness[mask] = value;
    }

    // Every subset inherits a witness from a satisfiable superset.
    // Removing a bit decreases the mask, so one descending pass suffices.
    for (let mask = witness.length - 1; mask > 0; mask--) {
        if (witness[mask] < 0) continue;
        for (let bit = 1; bit <= mask; bit *= 2) {
            if (mask & bit) witness[mask ^ bit] = witness[mask];
        }
    }

    const conflicts = [];
    for (let mask = 1; mask < witness.length; mask++) {
        if (witness[mask] >= 0) continue;
        const ids = rules.map((_, i) => i + 1).filter(id => mask & (1 << (id - 1)));
        const without = id => witness[mask ^ (1 << (id - 1))];
        if (ids.every(id => without(id) >= 0)) {
            const proofs = ids.map(id => ({ remove: id, values: decode(without(id)) }));
            conflicts.push({ ids, proofs });
        }
    }
    return { repairs, conflicts };
}
