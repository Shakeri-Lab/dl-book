#!/usr/bin/env node
// Test-only checks for the Chapter 3 XOR scene. Nothing here ships. The claims are about
// separability, so they are tested by asking which side of a line each corner is on.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'hinge-lift', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /folds the space until a straight cut works/, anchors: ['hinge-lift-playback-help'], wide: [713, 392], narrow: [330, 372]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const declared = f => { const d = f.root.dataset; return {xor: JSON.parse(d.xor), w: JSON.parse(d.weights), b: Number(d.bias), line: JSON.parse(d.bestLine)}; };
const center = node => node.tagName === 'circle' ? [Number(node.getAttribute('cx')), Number(node.getAttribute('cy'))]
  : [Number(node.getAttribute('x')) + Number(node.getAttribute('width')) / 2, Number(node.getAttribute('y')) + Number(node.getAttribute('height')) / 2];
const corners = f => declared(f).xor.map(([x1, x2, y]) => ({x1, x2, y, at: center(f.$(`[data-drawing] [data-mark="p-${x1}${x2}"]`))}));

test('xor: the table, weights and bias are the chapter\'s', t => {
  const d = declared(fixture(t, NAME)), source = chapterSource(NAME);
  for (const row of d.xor) assert(source.includes(`| ${row.join(' | ')} |`));
  assert(source.includes(`w, b = torch.tensor([${d.w[0].toFixed(1)}, ${d.w[1]}]), ${d.b}`));
});
test('xor: the line drawn in step 2 gets three of four right, and says so', t => {
  const f = fixture(t, NAME), {xor, line: [a, b, c]} = declared(f);
  const right = xor.filter(([x1, x2, y]) => (a * x1 + b * x2 > c) === Boolean(y)).length;
  f.load(); f.open(); f.seek(end(1));
  assert.equal(right, 3); assert.equal(f.$('[data-value="verdict"]').textContent, '3 of 4 correct');
});
test('xor: lined up by the neuron\'s number, the corners alternate so that no cut works', t => {
  const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(2));
  const row = corners(f).sort((p, q) => p.at[0] - q.at[0]);
  assert.equal(new Set(row.map(p => p.at[1].toFixed(3))).size, 1, 'all four stand on one line');
  assert.deepEqual(row.map(p => p.y), [0, 1, 1, 0]);
});
test('xor: each corner rises by the neuron\'s output', t => {
  const f = fixture(t, NAME, {width: 713}), {xor, w, b} = declared(f); f.load(); f.open();
  f.seek(end(2)); const floor = corners(f).map(p => p.at[1]);
  f.seek(end(3)); const rise = corners(f).map((p, i) => floor[i] - p.at[1]);
  xor.forEach(([x1, x2], i) => close(rise[i] / 232, Math.max(0, w[0] * x1 + w[1] * x2 + b), 1e-3));
  for (const [key, height] of [['01', '0.4'], ['10', '0.75'], ['11', '1.4']]) assert.equal(f.$(`[data-value="h-${key}"]`).textContent, height);
});
for (const width of [713, 330]) test(`xor: the straight cut clears every mark on its proper side at ${width}px`, t => {
  const f = fixture(t, NAME, {width}); f.load(); f.open(); f.seek(scene.duration);
  const cut = f.$('[data-mark="cut"]'), [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(key => Number(cut.getAttribute(key)));
  const length = Math.hypot(x2 - x1, y2 - y1), radius = width > 600 ? 6 : 5;
  for (const p of corners(f)) {
    // Positive when the mark is above the cut.
    const above = ((x2 - x1) * (y1 - p.at[1]) - (p.at[0] - x1) * (y1 - y2)) / length;
    assert.equal(above > 0, p.y === 0); assert(Math.abs(above) > radius, `(${p.x1}, ${p.x2}) sits ${above.toFixed(1)}px from the cut`);
  }
  assert.equal(f.$('[data-value="verdict"]').textContent, '4 of 4 correct');
});
test('xor: without the fold the same construction has nothing to separate', t => {
  const {xor, w} = declared(fixture(t, NAME)), at = xor.map(([x1, x2]) => w[0] * x1 + w[1] * x2);
  close(at[0] + at[3], at[1] + at[2], 1e-12);
});
