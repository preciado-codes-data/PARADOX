# Validation and performance

[Project guide](README.md) · [Correctness arguments](ALGORITHMS.md)

## Reproduce

Run from the repository root with Node.js. The full suite includes the focused audit.

```sh
node --test
node --test audit.test.mjs
node benchmark.mjs
```

The participant's Windows run reported **24 passed, 0 failed, 0 skipped** in 1,215.0016 ms. The audit alone contains four tests. Individual generated cases are iterations inside tests.

## What the suite checks

| File | Evidence |
| --- | --- |
| engine.test.mjs | Minimum deletions checked against a deletion-first oracle over 256 two-variable models |
| mus.test.mjs | MUS and local proofs checked against a truth table for the same family, including separate boundary tests |
| audit.test.mjs | 1,000 deterministic generated cases, seed 20261221, plus malformed inputs and boundary constructions |
| model.test.mjs | Serialization, disabled rows and witness verification |
| scenarios.test.mjs | Three examples, template matching and visible IDs after disabling a row |
| ui.test.mjs | Simulated controls for verification, apply, undo and import handling |

The differential oracle encodes truth columns as BigInt values and intersects them for each subset of clauses. It compares maximum satisfiable subsets through their complements, checks all minimal inconsistent subsets and evaluates witnesses. The generated sample does not exhaust all possible inputs.

Two boundary cases have known answers. Six independent pairs of opposing literals give 2^6 = 64 optimal repairs. Three copies each of A, A implies B, B implies C and NOT C yield 3^4 = 81 minimal conflicts. Regression tests reject string-valued Booleans, out-of-range IDs and repeated IDs.

## Participant benchmark

Node.js v22.19.0 · win32 x64 · milliseconds per call to diagnose()

| Workload | Median (ms) | P95 (ms) |
| --- | ---: | ---: |
| Delivery | 0.044 | 0.077 |
| 64 repairs | 1.329 | 1.969 |
| 81 conflicts | 1.587 | 2.321 |
| 16 literals per clause | 1.455 | 2.230 |

Each workload runs 50 warmups followed by 500 timed calls. The script sorts durations, averages the two middle values and uses the 475th ordered observation for P95. These 2,000 measurements cover the solver only. Hardware, runtime state and background tasks affect timing. No browser latency or universal upper bound is implied.

## Manual browser checks

- Select Software release. Open MUS 1 with Enter and switch to MUS 2. R4 should replace R3 in the highlight.
- Select Event planning. Verify one of six alternatives, apply it, then undo. Both conflicts should return.
- Export a model. Import malformed JSON and confirm the existing model survives. Reimport the valid file and reload to check storage when available.

These checks complement the simulated UI test. They are a checklist, not an automated browser test report.
