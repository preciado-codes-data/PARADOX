# PARADOX · Boolean constraint debugger

**Code Olympics Winter Championship 2026 · Precision**

## Live demonstration

[Launch PARADOX](https://preciado-codes-data.github.io/PARADOX/)

Explore three real-world scenarios, inspect minimal
conflicts, verify optimal repairs and experiment
with your own Boolean constraint models.

No installation, account or API key required.

Which requirements contradict each other? What is the fewest rules you could disable to make the whole model work? PARADOX answers both questions and shows a concrete assignment for every optimal repair.

## Run locally

Use Node.js 22.19.0 or 24.24.0 and a modern browser. From the repository root, run these commands in order. No package installation or API key is required.

```sh
node --test
node serve.mjs
```

Expect 24 passing tests. Open [the local app](http://127.0.0.1:4173/) and keep the terminal open. Stop the server with Ctrl+C. The browser loads ES modules over HTTP. Run `node benchmark.mjs` in a second terminal for timing results.

## Try a case in one minute

1. Select **Last-mile delivery**. A van or bike is required. The van needs a permit, but both the permit and the bike are unavailable.
2. Select **MUS 1** in the map. All four rules participate in one minimal conflict. Expand the evidence to inspect what becomes possible if any one rule is dropped.
3. Find **Disable R3** and click **Verify**. The proposed values A=1, B=0, C=1 use the van with a permit. Only R3 fails under that assignment.
4. Click **Apply**. Three active rules remain and the model becomes satisfiable. **Undo** restores the conflict.

All four single deletions have equal cost in this model. Dropping R1 would also allow doing nothing. The user decides which mathematical options make operational sense.

## Write a model

Choose 1–8 variables (A–H). Each checked row must hold. Within a row, spaces mean OR and `!` means NOT. Letters are case-insensitive.

| Input | Meaning |
| --- | --- |
| `A` | Require A |
| `!B` | Forbid B |
| `!A B` | A implies B |
| `A B` | At least one of A and B must hold |

Use separate rows to require both A and B. Each model supports up to 12 rows with 1–16 literals each. Empty models are satisfiable. Empty clauses are rejected. Duplicate rows have separate IDs. Unchecking keeps the row number, while deleting renumbers later rows.

**Export JSON** saves a portable copy. **Import JSON** accepts v1 files up to 64 KiB. The browser stores the last valid model locally when storage is available. The graph is hidden above 12 conflicts. The full proof list remains available.

## Design and evidence

Bounded exhaustive search makes it possible to inspect every assignment and retain every tied minimum deletion set. The solver returns one example per set. All computation runs locally.

- [Algorithms and correctness](ALGORITHMS.md)
- [Architecture and JSON format](ARCHITECTURE.md)
- [Tests and Windows benchmark](TESTING.md)
- [AI use and review](AI_USAGE.md)

OpenAI ChatGPT/Codex helped design the algorithms, generated substantial implementation and test code, diagnosed defects and drafted documentation. The participant integrated the project locally and ran the tests and benchmark.
