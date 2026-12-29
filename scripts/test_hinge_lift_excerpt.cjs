#!/usr/bin/env node
// Test-only checks for the Chapter 3 XOR scene. Nothing here ships. The claims are about
// separability, so they are tested by asking which side of a line each corner is on.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'hinge-lift', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /folds the space until a straight cut works/, anchors: ['hinge-lift-playback-help'], wide: [713, 372], narrow: [330, 350]});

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
test('xor: each corner moves by the neuron\'s output, after one tilt that levels the two rings', t => {
  const f = fixture(t, NAME, {width: 713}), {xor, w, b} = declared(f); f.load(); f.open();
  f.seek(end(2)); const flat = corners(f).map(p => p.at);
  f.seek(end(3)); const drop = corners(f).map((p, i) => p.at[1] - flat[i][1]);
  close(drop[0], 0, 1e-6); close(drop[3], 0, 1e-6);
  // Undo the tilt: what is left of the height is the rectified number, on one common scale.
  const read = xor.map(([x1, x2]) => w[0] * x1 + w[1] * x2), out = read.map(v => v + b > 0 ? v + b : 0), tilt = out[3] / read[3];
  const unit = drop[1] / (tilt * read[1] - out[1]);
  assert(unit > 0); close(drop[2] / unit, tilt * read[2] - out[2], 1e-4); assert.equal(tilt.toFixed(2), '0.85');
  assert.match(f.root.textContent, /minus 0\.85 times the number/);
});
for (const width of [713, 330]) test(`xor: the straight cut leaves a clear gap on both sides at ${width}px`, t => {
  const f = fixture(t, NAME, {width}); f.load(); f.open(); f.seek(scene.duration);
  const cut = f.$('[data-mark="cut"]'), level = Number(cut.getAttribute('y1')), radius = Number(f.$('[data-mark="p-00"]').getAttribute('r'));
  assert.equal(cut.getAttribute('y2'), cut.getAttribute('y1'));
  for (const p of corners(f)) {
    const above = level - p.at[1]; assert.equal(above > 0, p.y === 0);
    assert(Math.abs(above) > 3 * radius, `(${p.x1}, ${p.x2}) sits ${above.toFixed(1)}px from the cut`);
  }
  assert.equal(f.$('[data-value="verdict"]').textContent, '4 of 4 correct');
});
test('xor: the cut drawn is a plane over the two inputs and the hidden output', t => {
  const {xor, w, b} = declared(fixture(t, NAME)), out = xor.map(([x1, x2]) => Math.max(0, w[0] * x1 + w[1] * x2 + b)), tilt = out[3] / (w[0] + w[1]);
  const side = xor.map(([x1, x2], i) => out[i] - tilt * w[0] * x1 - tilt * w[1] * x2), c = Math.max(side[1], side[2]) / 2;
  assert.deepEqual(side.map(v => v > c), [true, false, false, true]);
});
test('xor: without the fold the same construction has nothing to separate', t => {
  const {xor, w} = declared(fixture(t, NAME)), at = xor.map(([x1, x2]) => w[0] * x1 + w[1] * x2);
  close(at[0] + at[3], at[1] + at[2], 1e-12);
});
