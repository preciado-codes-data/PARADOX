import { cases, matchCase, explain } from './scenarios.mjs';
import { parse, readModel, audit } from './model.mjs';
import { diagnose } from './mus.mjs';

const $ = id => document.getElementById(id);
const letters = 'ABCDEFGH';
const history = [];
let n, rows;
function save() {
    if (rows) history.push(structuredClone({ n, rows }));
    if (history.length > 100) history.shift();
}
function load(size, expressions) {
    save();
    n = size;
    rows = expressions.map(text => ({ text, on: true }));
    render();
}
for (const [i, c] of [...letters].entries()) $('count').add(new Option(i + 1, i + 1));
['reset', 'split', 'delivery'].forEach((id, i) => {
    $(id).onclick = () => load(cases[i].names.length, cases[i].rules);
});
$('count').onchange = e => { save(); n = Number(e.target.value); render() };
$('undo').onclick = () => { ({ n, rows } = history.pop()); render() };
$('add').onclick = () => {
    save(); rows.push({ text: '', on: true }); render();
    $('editor').lastChild.querySelector('[type=text]').focus();
};

function render() {
    $('count').value = n;
    $('names').textContent = letters.slice(0, n).split('').join(' · ');
    $('limit').textContent = rows.length + ' / 12 rules';
    $('add').disabled = rows.length >= 12;
    $('editor').replaceChildren();
    rows.forEach((row, i) => {
        const line = document.createElement('div');
        line.className = 'rule';
        const id = 'R' + (i + 1);
        line.innerHTML = '<label><input type="checkbox"> ' + id + '</label><input type="text" aria-label="' + id + '"><button aria-label="Delete ' + id + '">×</button>';
        const [check, input, del] = line.querySelectorAll('input,button');
        check.checked = row.on;
        input.maxLength = 256; input.value = row.text;
        input.disabled = !row.on;
        check.onchange = () => { save(); row.on = check.checked; render() };
        input.oninput = () => { save(); row.text = input.value; update() };
        del.onclick = () => { save(); rows.splice(i, 1); render() };
        $('editor').append(line);
    });
    update();
}

const values = v => v.map((b, i) => letters[i] + '=' + Number(b)).join(' · ');

function graph(conflicts, label) {
    const ids = [...new Set(conflicts.flatMap(c => c.ids))].sort((a, b) => a - b);
    if (conflicts.length > 12) return '<p>Map hidden above 12 conflicts. All proofs follow.</p>';
    const height = Math.max(ids.length, conflicts.length) * 36;
    const y = (i, list) => (i + .5) * height / list.length;
    const node = (x, h, name, color) => '<rect x="' + x + '" y="' + (h - 13) + '" width="76" height="26" rx="7" fill="' + color + '"/><text x="' + (x + 38) + '" y="' + (h + 5) + '" fill="white" text-anchor="middle">' + name + '</text>';
    let svg = '<svg role="group" aria-label="Rules linked to their minimal conflicts" viewBox="0 0 420 ' + height + '">';
    conflicts.forEach((c, i) => c.ids.forEach(id => {
        svg += '<line data-edge="' + i + '" x1="76" x2="344" y1="' + y(ids.indexOf(id), ids) + '" y2="' + y(i, conflicts) + '" stroke="#a28aff" stroke-width="2"/>';
    }));
    ids.forEach((id, i) => svg += '<g data-rule="' + id + '">' + node(0, y(i, ids), label(id), '#44388d') + '</g>');
    conflicts.forEach((_, i) => svg += '<g role="button" tabindex="0" aria-pressed="false" data-mus="' + i + '">' + node(344, y(i, conflicts), 'MUS ' + (i + 1), '#913450') + '</g>');
    return svg + '</svg>';
}

function update() {
    const scenario = matchCase(n, rows);
    const names = scenario?.names ?? [...letters.slice(0, n)];
    $('case').textContent = scenario ? scenario.title + ' · ' + (rows.every(r => r.on) ? scenario.brief : 'Modified scenario. Only checked rules apply.') : '';
    $('names').textContent = names.map((name, i) => scenario ? letters[i] + ' = ' + name : name).join(' · ');
    for (const line of $('editor').children ?? []) line.classList.remove('chosen');

    $('undo').disabled = !history.length;
    // Engine IDs refer to the compact active list; preserve visible row numbers.
    $('notice').textContent = '';
    try {
        const json = serialize();
        try { localStorage.setItem(key, json) }
        catch { $('notice').textContent = 'Local storage unavailable. Export a copy.' }
    } catch (e) { $('notice').textContent = 'Not saved. ' + e.message }
    const active = rows.map((_, i) => i).filter(i => rows[i].on);
    const label = id => 'R' + (active[id - 1] + 1);
    const rules = [];
    try { active.forEach((i, j) => rules.push(parse(rows[i].text, label(j + 1), n))) }
    catch (e) { $('output').textContent = e.message; return }
    const { conflicts, repairs } = diagnose(n, rules);
    let html = '<section><h2>' + (repairs.minimum ? '<span class="bad">● Unsatisfiable</span>' : '<span class="ok">● Satisfiable</span>') + '</h2>' +
        '<div id="metrics">' + [[rules.length, 'Active rules'], [conflicts.length, 'Minimal conflicts'], [repairs.minimum, 'Min. removals']].map(([v, k]) => '<div><b>' + v + '</b>' + k + '</div>').join('') + '</div></section>';
    if (conflicts.length) {
        const before = html;
        html = '';
        html += '<section><h2>Conflict map</h2>' + graph(conflicts, label) + '<p>Select a MUS node or expand a group to trace its rules. Each witness applies to that group alone.</p>';
        conflicts.forEach(({ ids, proofs }, i) => {
            html += '<details data-group="' + i + '"><summary>MUS ' + (i + 1) + '　' + ids.map(label).join(' + ') + '</summary><p>' + explain(ids, rules, names, label) + '</p>' +
                proofs.map(p => '<div>Drop ' + label(p.remove) + ' → <code>' + values(p.values) + '</code></div>').join('') + '</details>';
        });
        const map = html + '</section>';
        html = before + '<section><h2>Optimal repairs · ' + repairs.options.length + '</h2><div class="scroll">';
        repairs.options.forEach((o, i) => {
            html += '<div class="row option"><div>Disable ' + o.remove.map(label).join(', ') + '<br><code>' + values(o.values) + '</code></div><div><button data-check="' + i + '">Verify</button> <button data-option="' + i + '">Apply</button></div></div>';
        });
        html += '</div><div id="proof" role="status"></div></section>' + map;
    } else html += '<section><h2>Valid assignment</h2><code>' + values(repairs.options[0].values) + '</code></section>';
    html += '<section><h2>Truth table</h2><small>Highlighted rows have the fewest failed rules across all ' + (2 ** n) + ' assignments.</small><div class="scroll"><table><thead><tr>' +
        [...letters.slice(0, n), ...rules.map((_, i) => label(i + 1)), 'Failed'].map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>';
    for (let m = 0; m < 2 ** n; m++) {
        const bits = Array.from({ length: n }, (_, i) => (m >> i) & 1);
        const status = rules.map(row => row.some(x => bits[Math.abs(x) - 1] === Number(x > 0)));
        html += (status.filter(b => !b).length === repairs.minimum ? '<tr class="best">' : '<tr>') + bits.map(b => '<td>' + b + '</td>').join('') + status.map(b => b ? '<td class="ok">✓</td>' : '<td class="bad">×</td>').join('') + '<td>' + status.filter(b => !b).length + '</td></tr>';
    }
    $('output').innerHTML = html + '</tbody></table></div></section>';
    if (conflicts.length) bindMap(conflicts, active);
    document.querySelectorAll('[data-check]').forEach(button => button.onclick = () => {
        const option = repairs.options[button.dataset.check];
        const { valid, passed } = audit(rules, option, n);
        $('proof').textContent = (valid ? '✓ Witness verified · ' : 'Verification failed · ') + values(option.values) + ' — ' +
            passed.map((ok, i) => label(i + 1) + (ok ? ' passes' : ' fails (disable)')).join(', ');
    });
    document.querySelectorAll('[data-option]').forEach(button => button.onclick = () => {
        save();
        for (const id of repairs.options[button.dataset.option].remove) rows[active[id - 1]].on = false;
        render();
    });
}
const key = 'paradox.v1';
function serialize() {
    const json = JSON.stringify({ version: 1, n, rows });
    readModel(json);
    return json;
}
function restore(json) {
    const model = readModel(json);
    save();
    ({ n, rows } = model);
    render();
}
$('open').onclick = () => $('file').click();
$('file').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    try {
        if (file.size > 65536) throw Error('Maximum size is 64 KiB');
        restore(await file.text());
    } catch (err) { $('notice').textContent = 'Import rejected. ' + err.message }
};
$('export').onclick = () => {
    try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([serialize()], { type: 'application/json' }));
        a.download = 'paradox.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    } catch (err) { $('notice').textContent = 'Export blocked. ' + err.message }
};
try {
    const json = localStorage.getItem(key);
    if (json) restore(json);
} catch {/* Start with a working example if storage is unavailable. */ }
if (!rows) $('reset').onclick();

function bindMap(conflicts, active) {
    const root = $('output');
    if (!root.querySelector?.("[data-group]")) return;
    const all = s => Array.from(root.querySelectorAll(s));
    const groups = all('[data-group]');
    const nodes = all('[data-mus]');
    function select(i) {
        const ids = conflicts[i]?.ids ?? [];
        const positions = new Set(ids.map(id => active[id - 1]));
        groups.forEach((g, j) => { if (g.open !== (i === j)) g.open = i === j });
        nodes.forEach((node, j) => {
            node.setAttribute('aria-pressed', String(i === j));
            node.classList.toggle('chosen', i === j);
            node.classList.toggle('dim', i >= 0 && i !== j);
        });
        all('[data-edge]').forEach(e => e.classList.toggle('dim', i >= 0 && Number(e.dataset.edge) !== i));
        all('[data-rule]').forEach(e => e.classList.toggle('dim', i >= 0 && !ids.includes(Number(e.dataset.rule))));
        Array.from($('editor').children).forEach((line, j) => line.classList.toggle('chosen', positions.has(j)));
    }
    groups.forEach((g, i) => {
        g.querySelector('summary').onclick = e => { e.preventDefault(); select(g.open ? -1 : i) };
    });
    nodes.forEach((node, i) => {
        node.onclick = () => select(groups[i].open ? -1 : i);
        node.onkeydown = e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); node.onclick() }
        };
    });
}
