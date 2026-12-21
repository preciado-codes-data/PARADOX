import { performance } from 'node:perf_hooks';
import { diagnose } from './mus.mjs';
const pairs = [1, 2, 3, 4, 5, 6].flatMap(x => [[x], [-x]]);
const cases = [
    ['Delivery', 3, [[1, 2], [-1, 3], [-3], [-2]]],
    ['64 repairs', 8, pairs],
    ['81 conflicts', 8, [[1], [-1, 2], [-2, 3], [-3]].flatMap(r => [r, r, r])],
    ['16 literals', 8, pairs.map(([x]) => Array(16).fill(x))]
];
console.log(process.version, process.platform, process.arch, 'diagnose only, ms; 50 warmups + 500 samples');
for (const [name, n, rows] of cases) {
    const run = () => diagnose(n, rows);
    for (let i = 0; i < 50; i++)run();
    const times = Array.from({ length: 500 }, () => {
        const start = performance.now(); run(); return performance.now() - start;
    }).sort((a, b) => a - b);
    console.log(name, 'median', ((times[249] + times[250]) / 2).toFixed(3), 'p95', times[474].toFixed(3));
}
