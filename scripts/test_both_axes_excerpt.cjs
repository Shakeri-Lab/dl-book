#!/usr/bin/env node
// Test-only checks for the Chapter 14 reordering scene. Nothing here ships. The output is
// computed with made-up word vectors before and after the words change places.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'both-axes', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /The 0\.70 follows “river” to the second column/, anchors: ['both-axes-playback-help'], wide: [713, 344], narrow: [330, 500]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const data = f => ({words: f.root.dataset.tokens.split(' '), A: f.root.dataset.weights.split(';').map(r => numbers(r)), order: numbers(f.root.dataset.order)});
const cell = (f, i, j) => { const n = f.$(`[data-mark="cell-${i}-${j}"]`); return [(Number(n.getAttribute('y')) - 1.5 - 62) / 66, (Number(n.getAttribute('x')) - 1.5 - 92) / 66]; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('reorder: the words and the weights are the chapter\'s', t => {
  const f = fixture(t, NAME), {words, A} = data(f), source = chapterSource(NAME); assert(source.includes(`tokens = [${words.map(w => `"${w}"`).join(', ')}]`)); for (const row of A) { assert(source.includes(`[${row.map(v => v.toFixed(2)).join(', ')}]`)); close(row.reduce((a, b) => a + b), 1, 1e-12); }
});
test('reorder: every weight ends at the new row and column of its two words', t => {
  const f = fixture(t, NAME, {width: 713}), {A, order} = data(f); f.load(); f.open(); assert.deepEqual([...order].sort(), [0, 1, 2, 3]); assert(order.every((v, i) => v !== i));
  const check = (rows, columns) => A.forEach((_, i) => A.forEach((__, j) => { const [r, c] = cell(f, i, j); close(r, rows ? order.indexOf(i) : i, 1e-6); close(c, columns ? order.indexOf(j) : j, 1e-6); }));
  f.seek(end(0)); check(false, false); f.seek(end(1)); check(true, false); f.seek(end(2)); check(true, true); f.seek(end(4)); check(true, true);
});
test('reorder: the row read from left to right is the weights in the new order', t => {
  const f = fixture(t, NAME), {A, order} = data(f); f.load(); f.open(); f.seek(end(4)); const read = [0, 1, 2, 3].map(j => [Number(f.$(`[data-value="weight-${j}"]`).getAttribute('x')), text(f, `weight-${j}`)]).sort((a, b) => a[0] - b[0]).map(p => p[1]); assert.deepEqual(read, order.map(j => A[0][j].toFixed(2)));
});
test('reorder: bank\'s output does not change', t => {
  const f = fixture(t, NAME), {A, order} = data(f), V = [[1, -2], [0.3, 0.7], [-1.1, 0.4], [2, 1.5]], out = (row, values) => [0, 1].map(k => row.reduce((s, a, j) => s + a * values[j][k], 0)); const before = out(A[0], V), after = out(order.map(j => A[0][j]), order.map(j => V[j])); before.forEach((v, k) => close(v, after[k], 1e-12));
  f.load(); f.open(); f.seek(end(1)); const list = () => [0, 1, 2, 3].map(j => text(f, `share-${j}`)), first = list(); f.seek(end(3)); assert.deepEqual(list(), first); assert.deepEqual(first, A[0].map(v => v.toFixed(2))); assert.equal(text(f, 'verdict'), 'the same as before');
});
test('reorder: the check answer uses another order', t => { const f = fixture(t, NAME), {words, A} = data(f), row = ['the', 'river', 'by', 'bank'].map(w => A[0][words.indexOf(w)].toFixed(2)); assert.deepEqual(row, ['0.05', '0.70', '0.05', '0.20']); assert.match(f.$('.mechanism-check p').textContent, /last row, second column.*0\.05, 0\.70, 0\.05 and 0\.20/s); });
