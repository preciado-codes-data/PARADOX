import test from 'node:test';
import assert from 'node:assert/strict';
test('simulated controls verify, apply, undo and reject broken import', async () => {
    const els = {}, button = { dataset: { option: 0, check: 0 } };
    class Element {
        add() { }
        replaceChildren() { this.lines = [] }
        append(x) { this.lines.push(x) }
        querySelectorAll() { return this.controls = [{}, {}, {}] }
    }
    globalThis.document = { createElement: () => new Element(), getElementById: id => els[id] ??= new Element(), querySelectorAll: s => s === '[data-option]' ? [button] : [verify] };
    const verify = { dataset: { check: 0 } };
    globalThis.Option = class { };
    const storage = new Map();
    globalThis.localStorage = { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) };
    await import('./app.mjs');
    verify.onclick();
    assert.match(els.proof.textContent, /verified/);
    button.onclick();
    assert.match(els.output.innerHTML, /Valid assignment/);
    els.undo.onclick();
    assert.match(els.output.innerHTML, /Optimal repairs · 2/);
    const saved = storage.get('paradox.v1');
    await els.file.onchange({ target: { files: [{ size: 1, text: async () => '{' }] } });
    assert.match(els.notice.textContent, /rejected/);
    assert.equal(storage.get('paradox.v1'), saved);
    els.split.onclick();
    assert.match(els.output.innerHTML, /Optimal repairs · 6/);
    await els.file.onchange({ target: { files: [{ size: saved.length, text: async () => saved }] } });
    assert.match(els.output.innerHTML, /Optimal repairs · 2/);
});
