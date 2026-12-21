# Architecture

[Project guide](README.md) · [Algorithm details](ALGORITHMS.md)

## From one edit to a diagnosis

1. The editor in `index.html` and `app.mjs` maintains the variable count, ordered rows and up to 100 undo snapshots.
2. `model.mjs` parses each active clause into signed, one-based integers. For example, `!A B` becomes `[-1, 2]`.
3. `mus.mjs` calls `engine.mjs` for validation and minimum repairs. It then identifies minimal conflicts and constructs local witnesses.
4. The UI translates compact solver IDs back to visible row numbers. With R3 unchecked, solver ID 3 refers to visible R4. Applying a repair unchecks the mapped rows.
5. `scenarios.mjs` provides three examples and deterministic English templates. Changing an expression outside the recognized templates for a scenario restores generic variable names. The solver always evaluates the actual clauses.

## Interfaces

- `analyze(n, rules)` returns `minimum` and `options`. Each option contains `remove` (rule IDs) and `values` (Booleans in variable order).
- `diagnose(n, rules)` returns `repairs` and `conflicts`. Each conflict has `ids` and one entry in `proofs` per removed ID.
- `audit(rules, option, n)` checks an assignment against the active rows. It reports a validity flag and individual rule results.
- `serve.mjs` binds to 127.0.0.1 on port 4173 and serves only the application assets. The browser handles model files directly.

## Portable model

Save the following as a UTF-8 JSON file to try a direct contradiction.

```json
{
  "version": 1,
  "n": 2,
  "rows": [
    {"text": "A", "on": true},
    {"text": "!A", "on": true},
    {"text": "B", "on": false}
  ]
}
```

Expect one conflict, R1 and R2, and two single-rule repairs. The third row is preserved but excluded from the diagnosis.

The file picker enforces the size limit. The parser validates the version, dimensions, Boolean flags and all expressions, including disabled ones. Text is limited to 256 UTF-16 code units per row. Import validates before replacing the current state. Only valid snapshots are saved under `paradox.v1`. Undo history is session-only.
