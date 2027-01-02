#!/usr/bin/env node
// Test-only checks for the scene on matrix products in the appendix on tensors. Nothing here ships. The product is
// built again as a sum of layers, one for each feature.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'shared-axis', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Their sum is 6\./, anchors: ['shared-axis-playback-help'], wide: [713, 334], narrow: [330, 404]});
registerDialTests(NAME, {probe: 4, read: f => f.root.dataset.entry});

const LEFT = [[1, 2, 0, 1], [0, 1, 3, 1], [2, 0, 1, 1]], UP = [[1, 0], [2, 1], [0, 3], [1, 2]], OUT = [[0, 0], [0, 0], [0, 0]]; for (let d = 0; d < 4; d++) for (let q = 0; q < 3; q++) for (let k = 0; k < 2; k++) OUT[q][k] += LEFT[q][d] * UP[d][k];
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, attr = (node, names) => names.map(n => Number(node.getAttribute(n))), drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`), hot = (f, id) => [...f.root.querySelectorAll(`[data-drawing] [data-mark^="${id}-"]`)].filter(n => /is-hot/.test(n.getAttribute('class'))).map(n => n.dataset.mark.slice(id.length + 1));

test('axis: the rule of the appendix', () => { const source = chapterSource(NAME); assert(source.includes('- `(M, D) @ (D, N)` produces `(M, N)`;')); });
test('axis: every number with its products', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let n = 1; n <= 6; n++) { drag(f, n); const q = Math.floor((n - 1) / 2), k = (n - 1) % 2; assert.equal(Number(f.root.dataset.value), OUT[q][k]); assert.equal(print(f, 'sum'), `sum ${OUT[q][k]}`); let s = 0; for (let d = 0; d < 4; d++) { const [a, b, p] = print(f, `part-${d + 1}`).match(/\d+/g).map(Number); assert.deepEqual([a, b], [LEFT[q][d], UP[d][k]]); assert.equal(a * b, p); s += p; } assert.equal(s, OUT[q][k]); } });
test('axis: the lit row and column meet in the lit number', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const n of [1, 4, 6]) { drag(f, n); const q = Math.floor((n - 1) / 2) + 1, k = (n - 1) % 2 + 1; assert.deepEqual(hot(f, 'left'), [1, 2, 3, 4].map(d => `${q}-${d}`)); assert.deepEqual(hot(f, 'up'), [1, 2, 3, 4].map(d => `${d}-${k}`)); assert.deepEqual(hot(f, 'out'), [`${q}-${k}`]); const [x, y] = attr(mark(f, `out-${q}-${k}`), ['x', 'y']); close(attr(mark(f, `left-${q}-1`), ['y'])[0], y, 1e-6); close(attr(mark(f, `up-1-${k}`), ['x'])[0], x, 1e-6); } });
test('axis: the result fills up number by number', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(1)); assert.equal(Number(f.root.dataset.done), 1); let last = 0; for (let s = scene.beats[2] + 0.05; s < scene.beats[3]; s += 0.25) { f.seek(s); const now = Number(f.root.dataset.done); assert(now >= last && (last === 0 || now - last <= 1)); last = now; } assert.equal(last, 6); });
test('axis: the shape line', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3)); assert.equal(print(f, 'shape'), `(${LEFT.length}, ${UP.length}) @ (${UP.length}, ${UP[0].length}) → (${OUT.length}, ${OUT[0].length})`); });
test('axis: the swapped tables do not fit', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); assert.notEqual(UP[0].length, LEFT.length); assert.equal(print(f, 'clash'), `${UP[0].length} ≠ ${LEFT.length}`); assert.equal(hot(f, 'left').length, 2); assert.equal(hot(f, 'up').length, 3); assert.equal(print(f, 'sum'), undefined); });
test('axis: with square tables the swapped product gives other numbers', () => { const A = [[1, 2], [0, 1]], B = [[1, 0], [3, 1]], times = (a, b) => a.map(r => b[0].map((_, j) => r.reduce((s, v, d) => s + v * b[d][j], 0))); assert.notDeepEqual(times(A, B), times(B, A)); });
test('axis: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent; assert.equal(OUT[0][0], 6); for (const said of ['1 × 1, 2 × 2, 0 × 0 and 1 × 1', '6 numbers in all', 'the shape is 3 × 2', 'a row has 2 numbers and a column has 3']) assert(text.includes(said), said); });
test('axis: the check answer', t => { assert.equal(2 * 7, 14); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^The shape is \(2, 7\), and 5 products are added for each of its 14 numbers\./); });
