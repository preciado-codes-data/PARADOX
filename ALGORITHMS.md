# Algorithms and correctness

[Project guide](README.md) · [Reproduce the tests](TESTING.md)

Let n be the number of variables, m the number of active clauses and L the maximum clause length. A positive integer denotes a variable and a negative integer its negation. The formula is the conjunction of all active clauses.

## Minimum global repairs

For each assignment x, collect the IDs F(x) of all false clauses. Keep the distinct sets with the smallest cardinality and one witness for each set.

**Why this is complete.** Removing F(x) leaves every remaining clause true. Conversely, if deleting D admits x, then F(x) is a subset of D. For an optimal D this inclusion must be equality, since a strict subset would be cheaper. Enumerating every x therefore finds every optimal D. A satisfiable model produces one empty deletion set.

## Minimal unsatisfiable subsets (MUS)

A MUS is inconsistent and every proper subset is consistent. Two MUS can have different sizes.

1. For each assignment record a witness at the bit mask of all clauses it satisfies.
2. Visit masks in descending numeric order. Pass each available witness to every subset formed by clearing one set bit.
3. Report an unwitnessed mask exactly when each one-bit deletion has a witness.

Clearing a bit always decreases the mask. Every satisfiable subset thus receives a witness from at least one satisfied superset before the pass ends. Every inherited witness remains valid because removing requirements preserves satisfaction. Any proper subset lies inside some one-deletion subset, so the final test proves inclusion minimality.

## Local versus global evidence

In **Software release**, the conflicts are {R1,R2,R3} and {R1,R2,R4}. Removing R3 resolves the first group while leaving the second inconsistent. Removing R1 or R2 repairs the whole system.

**Verify** checks the assignment length, Boolean types, unique in-range deletion IDs and exact agreement between failed and removed clauses. Optimality follows from exhaustive search. A single assignment alone cannot rule out a cheaper repair.

## Cost and limits

- Evaluating assignments costs O(2^n × (n + mL)) time per enumeration. Repair storage grows with the distinct retained sets and their witnesses.
- Propagation and minimality checks cost O(m × 2^m) time plus output construction. The witness table uses O(2^m) space. Each local proof also stores n Boolean values.
- At the supported limits there are 256 assignments and 4,096 clause masks. The signed 16-bit table can represent the sentinel −1 and every assignment index through 255.
- All deletions cost one. There are no priorities, protected clauses or numeric domains. Raising the bounds would require revisiting both exponential costs and representation limits.
