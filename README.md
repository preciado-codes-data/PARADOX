# PARADOX · Precision
First milestone — exact minimum rule deletion for small Boolean models.

Use Node.js 22 or 24. No installation of packages required.

    node --test
    node demo.mjs

In analyze(n, rules), variables are numbered 1 to n (1–8). Each row is a disjunction of 1–16 literals. Negative numbers mean NOT. All rows must hold. Up to 12 rows, each with equal cost. Repeated rows have separate 1-based IDs. An empty model is valid. Input is intended for JSON arrays.

Example: A = publish, B = review. Require A, A implies B, forbid B, and forbid A together with B. Removing either row 1 or row 2 alone works. Removing row 3 alone leaves the other conflict intact.

Every assignment determines the exact set of rows it violates. Removing those rows suffices. Any deletion that permits that assignment contains this set. Thus retaining all distinct shortest sets across all assignments returns every minimum deletion, with one witness each. Zero means satisfiable. This does not optimize edits to literals.

The independent test enumerates possible deletions first, then checks the four truth assignments for each two-variable model in the test family.

AI disclosure: OpenAI ChatGPT/Codex helped design the approach and generated the initial JavaScript engine, demonstration, tests and documentation.
