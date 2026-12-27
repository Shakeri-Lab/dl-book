#!/usr/bin/env node
// Test-only checks for the Chapter 3 feature-space scene. Nothing here ships. Whether a point
// is on the right side is decided from the network's score, not from the drawn coordinate.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'feature-space', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /10 of the 32 points are on the wrong side/, anchors: ['feature-space-playback-help'], wide: [713, 360], narrow: [330, 340]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const points = f => {
  const d = f.root.dataset, n = Number(d.perMoon), radii = numbers(d.radii), [ox, oy] = numbers(d.moonOffset), list = [];
  for (const one of [false, true]) for (let i = 0; i < n; i++) { const t = Math.PI * i / (n - 1), x = radii[i % 2] * Math.cos(t), y = radii[i % 2] * Math.sin(t); list.push(one ? [1, ox - x, oy - y] : [0, x, y]); }
  return list;
};
const score = (f, x, y, leak) => {
  const d = f.root.dataset, bias = numbers(d.hiddenBias), out = numbers(d.readout);
  return JSON.parse(d.hidden).reduce((sum, [a, b], i) => { const z = a * x + b * y + bias[i]; return sum + out[i] * (z > 0 ? z : leak * z); }, Number(d.readoutBias));
};
const misses = (f, leak) => points(f).filter(([one, x, y]) => (score(f, x, y, leak) > 0) !== (one === 1)).length;
const text = f => f.$('[data-drawing] [data-value="wrong"]')?.textContent;
const across = (f, i) => { const node = f.$(`[data-mark="p-${i}"]`); return node.tagName === 'circle' ? Number(node.getAttribute('cx')) : Number(node.getAttribute('x')) + Number(node.getAttribute('width')) / 2; };
const line = f => Number(f.$('[data-mark="line"]').getAttribute('x1'));

test('moons: the second moon is the chapter\'s, and no straight line separates the two', t => {
  const f = fixture(t, NAME), [ox, oy] = numbers(f.root.dataset.moonOffset);
  assert(chapterSource(NAME).includes(`moon2 = torch.stack([${ox} - torch.cos(t), ${oy} - torch.sin(t)], 1)`));
  // A chord of each moon, crossing inside both: the two hulls meet.
  const [a, b, c, e] = [points(f)[0], points(f)[5], points(f)[16], points(f)[31]].map(p => p.slice(1));
  const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  assert(side(a, b, c) !== side(a, b, e) && side(c, e, a) !== side(c, e, b));
});
test('moons: the count of wrong points comes from the score, before, during and after', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  f.seek(end(0)); assert.equal(text(f), undefined);
  f.seek(end(1)); assert.equal(text(f), `${misses(f, 1)} on the wrong side`); assert.equal(misses(f, 1), 10);
  let last = 99;
  for (const time of [12, 13, 14, 15, 16, 17, 18, 19]) { f.seek(time); const n = misses(f, 1 - Number(f.root.dataset.bend)); assert.equal(Number(f.root.dataset.wrong), n); assert(n <= last); last = n; }
  f.seek(end(3)); assert.equal(misses(f, 0), 0); assert.equal(text(f), 'all on the right side');
});
test('moons: the line stands still while the points move', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(0); const x = line(f), before = points(f).map((_, i) => across(f, i));
  for (const time of [8, 13, 16, 19, 25, 32]) { f.seek(time); assert.equal(line(f), x); }
  assert(points(f).filter((_, i) => Math.abs(across(f, i) - before[i]) > 5).length > 25);
  points(f).forEach(([one], i) => assert.equal(across(f, i) > x, one === 1));
});
test('moons: the drawn distance from the line is the score over the norm of the readout', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const norm = Math.hypot(...numbers(f.root.dataset.readout));
  for (const [time, leak] of [[0, 1], [32, 0]]) {
    f.seek(time); const x = line(f), list = points(f), ratio = list.map(([, a, b], i) => (across(f, i) - x) / (score(f, a, b, leak) / norm));
    ratio.forEach(value => close(value, ratio[0], 0.02 * Math.abs(ratio[0])));
  }
});
test('moons: doubling the whole readout changes no side', t => {
  const f = fixture(t, NAME), sides = () => points(f).map(([, x, y]) => score(f, x, y, 0) > 0), before = sides();
  f.root.dataset.readout = numbers(f.root.dataset.readout).map(v => 2 * v).join(' '); f.root.dataset.readoutBias = String(2 * Number(f.root.dataset.readoutBias));
  assert.deepEqual(sides(), before); assert.match(f.$('.mechanism-check p').textContent, /No point changes sides/);
});
