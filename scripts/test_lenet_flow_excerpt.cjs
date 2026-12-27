#!/usr/bin/env node
// Test-only checks for the Chapter 8 LeNet shapes scene. Nothing here ships. Sizes are found
// by counting window positions, and compared with the chapter's own shape comments.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'lenet-flow', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /16 × 5 × 5 = 400 numbers/, anchors: ['lenet-flow-playback-help'], wide: [713, 350], narrow: [330, 560]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const count = (n, k, p, s) => { let stops = 0; for (let at = -p; at + k <= n + p; at += s) stops++; return stops; };
const shapes = f => { const d = f.root.dataset, [n, size] = numbers(d.input), c = numbers(d.convs), pool = Number(d.pool), list = [[n, size]]; for (let i = 0; i < c.length; i += 3) { const s = count(list[list.length - 1][1], c[i + 1], c[i + 2], 1); list.push([c[i], s], [c[i], count(s, pool, 0, pool)]); } return list; };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('lenet: the shapes are those the chapter\'s code notes', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), list = shapes(f), note = ([n, s]) => `${n},${s},${s}`;
  assert.deepEqual(list, [[1, 28], [6, 28], [6, 14], [16, 10], [16, 5]]);
  assert(source.includes(`(N,${note(list[0])})->(N,${note(list[1])})`) && source.includes(`(N,${note(list[2])})->(N,${note(list[3])})`) && source.includes('-> (N, 6, 14, 14)') && source.includes('-> (N, 16, 5, 5)') && source.includes('-> (N, 400)'));
});
test('lenet: every stack is labelled with its count and size, and holds that many sheets', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(scene.duration);
  shapes(f).forEach(([n, s], i) => { assert.equal(text(f, `count-${i}`), `${n} ${i ? 'maps' : 'image'}`); assert.equal(text(f, `size-${i}`), `${s} × ${s}`); const sheets = f.root.querySelectorAll(`[data-drawing] [data-mark="sheet-${i}"]`); assert.equal(sheets.length, n); close(Number(sheets[0].getAttribute('width')) / 2.7, s, 1e-3); });
});
test('lenet: the layers arrive in order', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  for (const [step, maps, bars] of [[0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 5, 0], [4, 5, 4], [5, 5, 4]]) { f.seek(end(step)); assert.equal(Number(f.root.dataset.maps), maps); assert.equal(Number(f.root.dataset.bars), bars); }
});
test('lenet: the dense layers start from every number of the last maps', t => {
  const f = fixture(t, NAME, {width: 713}), [n, s] = shapes(f)[4]; f.load(); f.open(); f.seek(scene.duration);
  const want = [n * s * s, ...numbers(f.root.dataset.head)]; assert.deepEqual([0, 1, 2, 3].map(i => parseInt(text(f, `length-${i}`), 10)), want); assert.deepEqual(want, [400, 120, 84, 10]);
  want.forEach((v, i) => close(Number(f.$(`[data-mark="bar-${i}"]`).getAttribute('height')), Math.max(3, v / 4), 1e-3));
});
test('lenet: the check answer counts weights and biases', t => {
  const answer = fixture(t, NAME).$('.mechanism-check p').textContent; assert.equal(400 * 120 + 120, 48120); assert(answer.startsWith('48,120') && 48120 / 2572 > 18); assert.equal(6 * 25 + 6 + 16 * 6 * 25 + 16, 2572);
});
