#!/usr/bin/env node
// Test-only checks for the Chapter 10 recurrence scene. Nothing here ships. The states are
// recomputed from one matrix that reads the old state and the word side by side.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'one-loop', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The first state changes by up to 1\.47, the next ones by 0\.84, 0\.55 and 0\.29, and the last by only 0\.05/, anchors: ['one-loop-playback-help'], wide: [713, 300], narrow: [330, 300]});
registerDialTests(NAME, {probe: 3, read: f => f.root.dataset.count});

const model = f => { const d = f.root.dataset, U = numbers(d.input), W = numbers(d.state), b = numbers(d.bias), code = JSON.parse(d.codes), M = [0, 1, 2].map(r => [...W.slice(3 * r, 3 * r + 3), ...U.slice(3 * r, 3 * r + 3), b[r]]); return {size: M.flat().length, run: list => { let h = [0, 0, 0]; return list.map(w => (h = M.map(row => { const z = [...h, ...code[w], 1].reduce((s, v, i) => s + v * row[i], 0); return (Math.exp(2 * z) - 1) / (Math.exp(2 * z) + 1); }))); }}; };
const words = f => f.root.dataset.words.split(' '), end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
// The three signed bars that follow a state's box.
const bars = (f, id) => { const out = []; let n = f.$(`[data-mark="${id}"]`).nextElementSibling; while (n && n.dataset.level !== undefined) { out.push(Number(n.dataset.level)); n = n.nextElementSibling; } return out; };

test('loop: the recurrence and the drawing are the chapter\'s', t => { const source = chapterSource(NAME); assert(source.includes('for t in range(T):                               # the loop IS the architecture')); assert(source.includes('"Two drawings of the same machine.')); });
test('loop: the network has 21 weights, whatever the length', t => { const f = fixture(t, NAME, {width: 713}); assert.equal(model(f).size, 21); f.load(); f.open(); for (const n of [1, 4, 8]) { drag(f, n); assert.equal(text(f, 'weights'), '21 weights'); assert.equal(f.root.querySelectorAll('[data-mark="cell"]').length, n); } });
test('loop: every state of the chain is the one the recurrence gives', t => { const f = fixture(t, NAME, {width: 713}), {run} = model(f); f.load(); f.open(); for (const n of [2, 6, 8]) { drag(f, n); run(words(f).slice(0, n)).forEach((h, k) => bars(f, `state-${k + 1}`).forEach((v, i) => close(v, h[i], 1e-3))); assert(!f.$(`[data-mark="state-${n + 1}"]`)); } });
test('loop: as a loop, the box holds the state after the last word that was read', t => {
  const f = fixture(t, NAME, {width: 713}), {run} = model(f), all = run(words(f)); f.load(); f.open(); f.seek(end(1)); bars(f, 'state-now').forEach((v, i) => close(v, all[0][i], 1e-3)); assert.equal(f.root.querySelectorAll('[data-mark="cell"]').length, 1);
  let seen = new Set(); for (let s = scene.beats[2]; s < scene.beats[3]; s += 0.1) { f.seek(s); const b = bars(f, 'state-now'), k = all.findIndex(h => h.every((v, i) => Math.abs(v - b[i]) < 1e-3)); assert(k >= 0); seen.add(k); assert(k + 1 - Number(f.root.dataset.read) <= 1 && k + 1 >= Number(f.root.dataset.read)); } assert.deepEqual([...seen], [0, 1, 2, 3, 4, 5]); assert(f.$('[data-value="read"]').textContent.startsWith('6 words'));
});
test('loop: another first word changes every later state, less and less', t => {
  const f = fixture(t, NAME, {width: 713}), {run} = model(f), list = words(f).slice(0, 6), a = run(list), b = run(['no', ...list.slice(1)]), change = a.map((h, k) => Math.max(...h.map((v, i) => Math.abs(v - b[k][i])))); f.load(); f.open(); f.seek(end(4)); change.slice(1).forEach((v, i) => assert(v < change[i] && v > 0));
  change.forEach((v, k) => close(Number(f.$(`[data-mark="change-${k + 1}"]`).getAttribute('height')) / 30, v, 1e-3)); b.forEach((h, k) => bars(f, `state-${k + 1}`).forEach((v, i) => close(v, h[i], 1e-3))); assert.deepEqual(change.map(v => v.toFixed(2)), ['1.47', '0.84', '0.55', '0.29', '0.06', '0.05']); assert.equal(text(f, 'word-0'), 'no');
});
test('loop: the words stand under their own copies', t => { for (const width of [713, 330]) { const f = fixture(t, NAME, {width}); f.load(); f.open(); drag(f, 8); const cells = [...f.root.querySelectorAll('[data-mark="cell"]')].map(n => Number(n.getAttribute('x')) + Number(n.getAttribute('width')) / 2); words(f).forEach((w, k) => { assert.equal(text(f, `word-${k}`), w); close(Number(f.$(`[data-value="word-${k}"]`).getAttribute('x')), cells[k], 0.01); }); } });
test('loop: no copy covers the state before it, however many words are chosen', t => { for (const width of [713, 330]) { const f = fixture(t, NAME, {width}), side = n => [Number(n.getAttribute('x')), Number(n.getAttribute('x')) + Number(n.getAttribute('width'))]; f.load(); f.open(); for (let n = 1; n <= 8; n++) { drag(f, n); const cells = [...f.root.querySelectorAll('[data-mark="cell"]')].map(side), boxes = Array.from({length: n}, (_, k) => side(f.$(`[data-mark="state-${k + 1}"]`))); cells.forEach((c, k) => { assert(boxes[k][0] >= c[1] + 3); if (k) assert(c[0] >= boxes[k - 1][1] + 3, `${n} words at ${width}`); }); assert(boxes[n - 1][1] <= width); } } });
test('loop: the check answer', t => { assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^It still has 21 weights\. The chain has 5,000 copies/); });
