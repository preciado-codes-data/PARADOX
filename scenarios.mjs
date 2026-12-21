export const cases = [
    {
        title: 'Software release', names: ['Publish', 'Review'], rules: ['A', '!A B', '!B', '!A !B'],
        brief: 'Publishing requires review. Two policies independently block that path.'
    },
    {
        title: 'Event planning', names: ['Book hall', 'Stream live', 'Reserve camera'], rules: ['A', '!A', 'B', '!B C', '!C'],
        brief: 'The hall has competing booking instructions. Streaming also requires an unavailable camera.'
    },
    {
        title: 'Last-mile delivery', names: ['Use van', 'Use bike', 'Get permit'], rules: ['A B', '!A C', '!C', '!B'],
        brief: 'Choose a vehicle. The van requires a permit and the bike is unavailable.'
    }
];
export function matchCase(n, rows) {
    return cases.find(c => c.names.length === n && rows.length === c.rules.length &&
        rows.every((row, i) => row.text.trim().toUpperCase().replace(/\s+/g, ' ') === c.rules[i]));
}
export function phrase(row, names) {
    const name = x => names[Math.abs(x) - 1];
    if (row.length === 1) return name(row[0]) + (row[0] > 0 ? ' is required' : ' is forbidden');
    if (row.length === 2) {
        const [a, b] = row;
        if (a < 0 && b > 0) return name(-a) + ' requires ' + name(b);
        if (a < 0 && b < 0) return name(a) + ' and ' + name(b) + ' cannot both be true';
    }
    return 'At least one must hold: ' + row.map(x => (x < 0 ? 'NOT ' : '') + name(x)).join(' or ');
}
export function explain(ids, rules, names, label) {
    const parts = ids.map(id => label(id) + ' · ' + phrase(rules[id - 1], names));
    return parts.join('. ') + '. No assignment satisfies all ' + ids.length +
        ' rules together. Removing any one makes this group feasible. Other conflicts may remain.';
}
