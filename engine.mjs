// Each rule is an OR of signed variable numbers. All rules must hold.
export function analyze(n, rules) {
  if (!Number.isInteger(n) || n < 1 || n > 8)
    throw new RangeError("Expected 1 to 8 variables");
  if (!Array.isArray(rules) || rules.length > 12)
    throw new RangeError("Expected an array of at most 12 rules");
  for (const row of rules) {
    if (!Array.isArray(row) || !row.length || row.length > 16)
      throw new TypeError("Each rule needs 1 to 16 literals");
    for (const x of row)
      if (!Number.isInteger(x) || !x || Math.abs(x) > n)
        throw new TypeError("Invalid literal: expected a signed variable index");
  }
  const best = new Map();
  let minimum = Infinity;
  for (let mask = 0; mask < 2 ** n; mask++) {
    const values = Array.from({length:n}, (_, i) => Boolean(mask & (1 << i)));
    const remove = [];
    rules.forEach((row, i) => {
      const holds = row.some(x => values[Math.abs(x)-1] === (x > 0));
      if (!holds) remove.push(i + 1);
    });
    // Any repair admitting this assignment must discard every failed row.
    if (remove.length < minimum) {
      minimum = remove.length;
      best.clear();
    }
    const key = remove.join(",");
    if (remove.length === minimum && !best.has(key))
      best.set(key, {remove, values});
  }
  return {minimum, options: [...best.values()]};
}
