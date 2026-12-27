#!/usr/bin/env node
// Test-only checks for the Chapter 4 batch-noise scene. Nothing here ships. Gradients are
// finite differences of each batch's own mean squared error.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'sgd-zones', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /typical size of the batch noise, 0\.5561/, anchors: ['sgd-zones-playback-help'], wide: [713, 330], narrow: [330, 500]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const run = f => {
  const d = f.root.dataset, xs = numbers(d.xs), noise = numbers(d.residuals), [m, c] = numbers(d.line), size = Number(d.batch), rate = Number(d.rate), order = numbers(d.order);
  const batches = []; noise.forEach((r, i) => { const k = Math.floor(i / size); (batches[k] ??= []).push([xs[i % size], m * xs[i % size] + c + r]); });
  const loss = (list, w, b) => list.reduce((sum, [x, y]) => sum + (w * x + b - y) ** 2, 0) / list.length, h = 1e-4;
  const slope = (list, [w, b]) => [(loss(list, w + h, b) - loss(list, w - h, b)) / (2 * h), (loss(list, w, b + h) - loss(list, w, b - h)) / (2 * h)];
  const path = [numbers(d.start)];
  order.forEach((k, i) => { const g = slope(batches[k], path[i]); path.push(path[i].map((v, j) => v - rate * g[j])); });
  return {batches, all: batches.flat(), slope, path, best: [m, c], arrive: Number(d.arrive), order};
};
const tip = (f, name) => { const node = f.$(`[data-drawing] [data-mark="${name}"]`), [x1, y1, , , x2, y2] = node.getAttribute('d').match(/-?[\d.]+/g).map(Number); return Math.atan2(y1 - y2, x2 - x1); };
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * 180 / Math.PI;

test('noise: the batch size is the chapter\'s, and each pass uses every batch once', t => {
  const f = fixture(t, NAME), {batches, order} = run(f);
  assert(chapterSource(NAME).includes(`batch_size = ${f.root.dataset.batch}`)); assert.equal(batches.length, 5); assert(batches.every(list => list.length === 4));
  for (let i = 0; i < order.length; i += 5) assert.deepEqual(order.slice(i, i + 5).sort(), [0, 1, 2, 3, 4]);
});
test('noise: the five batch gradients average to the full gradient, and their noise is the same everywhere', t => {
  const {batches, all, slope, path, best} = run(fixture(t, NAME));
  for (const at of [path[0], path[10], best]) {
    const full = slope(all, at), list = batches.map(b => slope(b, at));
    [0, 1].forEach(j => close(list.reduce((s, g) => s + g[j], 0) / 5, full[j], 1e-7));
    list.forEach((g, k) => [0, 1].forEach(j => close(g[j] - full[j], slope(batches[k], best)[j], 1e-7)));
  }
});
test('noise: the drawn arrows point along the independent gradients, together far away and apart near the minimum', t => {
  const f = fixture(t, NAME, {width: 713}), {batches, slope, path, arrive} = run(f); f.load(); f.open();
  const angles = at => batches.map(list => { const g = slope(list, at); return Math.atan2(-g[1], -g[0]); });
  const widest = list => Math.max(...list.flatMap(a => list.map(b => apart(a, b))));
  for (const [step, k] of [[1, 0], [3, arrive], [5, 25]]) {
    f.seek(end(step)); const expected = angles(path[k]);
    expected.forEach((angle, i) => assert(apart(tip(f, `batch-${i}`), angle) < 3, `batch ${i} at step ${k}`));
  }
  assert(widest(angles(path[0])) < 25); assert(widest(angles(path[arrive])) > 150);
});
test('noise: the disc keeps its size while the full gradient falls below it', t => {
  const f = fixture(t, NAME, {width: 713}), {all, slope, path} = run(f); f.load(); f.open();
  f.seek(end(1)); assert(Number(f.root.dataset.signal) > 5 * Number(f.root.dataset.noise)); close(Number(f.root.dataset.signal), 2.8814, 5e-5); close(Number(f.root.dataset.noise), 0.5561, 5e-5);
  f.seek(scene.duration); assert(Number(f.root.dataset.signal) < Number(f.root.dataset.noise) / 4); close(Number(f.root.dataset.signal), Math.hypot(...slope(all, path[25])), 1e-6);
  const radius = name => Number(f.$(`[data-mark="${name}"]`).getAttribute('r')); assert.equal(radius('noise'), radius('noise-start'));
});
test('noise: the check answer holds from twice as far', t => {
  const f = fixture(t, NAME), {batches, all, slope, path, best} = run(f), off = at => { const g = slope(all, at), full = Math.atan2(g[1], g[0]); return Math.max(...batches.map(b => { const s = slope(b, at); return apart(Math.atan2(s[1], s[0]), full); })); };
  const answer = f.$('.mechanism-check p').textContent, far = path[0].map((v, i) => 2 * v - best[i]);
  assert(answer.includes(`${off(far).toFixed(1)}°`) && answer.includes(`${off(path[0]).toFixed(1)}°`));
});
