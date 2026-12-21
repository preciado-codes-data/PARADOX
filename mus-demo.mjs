import { diagnose } from './mus.mjs';
const { conflicts, repairs } = diagnose(2, [[1], [-1, 2], [-2], [-1, -2]]);
for (const { ids, proofs } of conflicts) {
    console.log('MUS:', ids.map(id => 'R' + id).join(', '));
    for (const { remove, values } of proofs)
        console.log('  Within this MUS, drop R' + remove, '=>', values);
}
console.log('Global repairs:', repairs.options.map(o => o.remove));

console.log("\n--- SECOND SCENARIO ---");

const scenario2 = diagnose(3, [
    [1],
    [-1],
    [2],
    [-2, 3],
    [-3]
]);

console.log(
    JSON.stringify(scenario2, null, 2)
);