export function parse(text, id, n) {
    const tokens = text.trim().split(/\s+/);
    const letters = 'ABCDEFGH'.slice(0, n);
    if (tokens.length > 16 || tokens.some(t => !/^!?[A-H]$/i.test(t) ||
        !letters.includes(t.at(-1).toUpperCase())))
        throw Error(id + ' needs 1–16 literals using ' + letters + '. Example: !A');
    return tokens.map(t => (t.startsWith('!') ? -1 : 1) * (letters.indexOf(t.at(-1).toUpperCase()) + 1));
}
export function readModel(json) {
    const data = JSON.parse(json);
    if (data?.version !== 1 || !Number.isInteger(data.n) || data.n < 1 || data.n > 8 ||
        !Array.isArray(data.rows) || data.rows.length > 12) throw Error('Invalid PARADOX v1 model');
    const rows = data.rows.map((r, i) => {
        if (typeof r?.on !== 'boolean' || typeof r.text !== 'string' || r.text.length > 256)
            throw Error('Invalid row R' + (i + 1));
        parse(r.text, 'R' + (i + 1), data.n);
        return { text: r.text, on: r.on };
    });
    return { n: data.n, rows };
}
// Check the proposed assignment by membership in a signed truth set.
export function audit(rules, option, n = option?.values?.length) {
    const rejected = { valid: false, passed: [] };
    if (!Number.isInteger(n) || n < 1 || n > 8 || !Array.isArray(option?.values) ||
        option.values.length !== n || !Array.isArray(option.remove) ||
        new Set(option.remove).size !== option.remove.length) return rejected;
    for (const v of option.values) if (typeof v !== 'boolean') return rejected;
    for (const id of option.remove)
        if (!Number.isInteger(id) || id < 1 || id > rules.length) return rejected;
    if (rules.some(row => row.some(x => Math.abs(x) > n))) return rejected;
    const truth = new Set(option.values.map((v, i) => v ? i + 1 : -i - 1));
    const passed = rules.map(row => row.some(x => truth.has(x)));
    const valid = passed.every((ok, i) => ok !== option.remove.includes(i + 1));
    return { valid, passed };
}
