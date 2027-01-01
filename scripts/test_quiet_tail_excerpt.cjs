#!/usr/bin/env node
// Test-only checks for the Chapter 11 padding scene. Nothing here ships. The states are found
// again with one matrix for weights and bias together, and with the masked update step by step.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'quiet-tail', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /After three zeros it lies 0\.80 from the summary/, anchors: ['quiet-tail-playback-help'], wide: [713, 334], narrow: [330, 340]});
registerDialTests(NAME, {probe: 5, read: f => f.root.dataset.pads});

const CODE = {m: [0.9, -0.4, 0.2], a: [-0.6, 0.3, 0.7], y: [0.2, 0.8, -0.5], ' ': [0.1, -0.2, 0.1], 4: [0.9, 0.5, 0.8]}, TEXT = [...'may 4'];
// Rows hold the weights for the state, the weights for the input and the bias, side by side.
const TABLE = [[0.7, -0.5, 0.2, 1, 0.4, -0.3, 0.1], [0.5, 0.7, -0.3, -0.5, 0.9, 0.4, 0], [-0.2, 0.3, 0.8, 0.3, -0.6, 1, -0.1]], cell = (h, x) => { const all = [...h, ...x, 1]; return TABLE.map(row => { const z = row.reduce((s, w, j) => s + w * all[j], 0), e = Math.exp(2 * z); return (e - 1) / (e + 1); }); };
const read = (zeros, mask) => { let h = [0, 0, 0]; const all = []; for (const c of [...TEXT, ...Array(zeros).fill(null)]) { const made = cell(h, c === null ? [0, 0, 0] : CODE[c]), m = mask && c === null ? 0 : 1; h = h.map((old, i) => m * made[i] + (1 - m) * old); all.push(h); } return all; };
const apart = (a, b) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0)), end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
const bars = (f, row, t) => [0, 1, 2].map(i => { const node = f.$(`[data-drawing] [data-mark="${row}-${t}-${i}"]`); return node && Number(node.getAttribute('height')) / 31 * (node.classList.contains('is-down') ? -1 : 1); });

test('tail: the chapter names the problem and the masked update', () => { const source = chapterSource(NAME); assert(source.includes('running over the padding changes the final state')); assert(source.includes('h, c = m * h_new + (1 - m) * h, m * c_new + (1 - m) * c')); });
test('tail: every drawn state is the one of the recurrence, in both layouts', t => { for (const width of [713, 330]) { const f = fixture(t, NAME, {width}); f.load(); f.open(); f.seek(end(5)); const plain = read(6, false), kept = read(6, true); for (let k = 0; k < 11; k++) { bars(f, 'read', k).forEach((v, i) => close(v, plain[k][i], 1e-3)); bars(f, 'kept', k).forEach((v, i) => close(v, kept[k][i], 1e-3)); } } });
test('tail: the distance from the summary is printed for every number of zeros', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let n = 0; n <= 6; n++) { drag(f, n); const all = read(n, false); assert.equal(print(f, 'moved-read'), `moved by ${apart(all.at(-1), all[4]).toFixed(2)}`); assert.equal(print(f, 'moved-kept'), 'moved by 0.00'); } });
test('tail: more zeros move the state further', () => { const all = read(6, false); for (let n = 1; n <= 6; n++) assert(apart(all[4 + n], all[4]) > apart(all[3 + n], all[4]) + 0.01); });
test('tail: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent, all = read(6, false); assert.deepEqual([3, 6].map(n => apart(all[4 + n], all[4]).toFixed(2)), ['0.80', '0.98']); for (const said of ['lies 0.80 from the summary', 'moves by 0.98', 'has five characters']) assert(text.includes(said), said); });
test('tail: the cell reads one character after the other, and the zeros come last', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let last = 0; for (let s = 0; s < scene.beats[4]; s += 0.05) { f.seek(s); const now = Number(f.root.dataset.read); assert(now >= last && now <= last + 1, `${last} to ${now}`); last = now; if (now) assert.equal(f.root.querySelectorAll('[data-drawing] .qt-box').length, now); } assert.equal(last, 11); f.seek(end(1)); assert.equal(f.root.dataset.read, '5'); });
test('tail: the mask is 1 for the text and 0 for the zeros', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); assert.equal(Array.from({length: 11}, (_, k) => print(f, `mask-${k}`)).join(''), '11111000000'); drag(f, 2); assert.equal(Array.from({length: 7}, (_, k) => print(f, `mask-${k}`)).join(''), '1111100'); assert.equal(print(f, 'mask-7'), undefined); });
test('tail: the outline over the zeros is the summary', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); const ghosts = [...f.root.querySelectorAll('[data-drawing] .qt-ghost')].map(g => Number(g.getAttribute('height')) / 31); assert.equal(ghosts.length, 9); ghosts.forEach((v, i) => close(v, Math.abs(read(0, false)[4][i % 3]), 1e-3)); });
test('tail: the check answer', t => { const all = read(1, false); assert(apart(all[5], all[4]) > 0.3); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^Yes\. All zeros in this scene are such embeddings/); });
