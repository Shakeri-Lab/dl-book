#!/usr/bin/env node
// Test-only checks for the Chapter 1 gradient-descent scene. Nothing here ships. The path is
// re-run with gradients taken by finite differences of the mean squared error.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'downhill-bowl', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /covers a quarter of that arrow: 1\.0548/, anchors: ['downhill-bowl-playback-help'], wide: [713, 350], narrow: [330, 480]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const run = f => {
  const d = f.root.dataset, xs = numbers(d.xs), noise = numbers(d.residuals), [w, b] = numbers(d.generating), rate = Number(d.rate);
  const loss = (p, q) => xs.reduce((sum, x, i) => sum + (p * x + q - (w * x + b + noise[i])) ** 2, 0) / xs.length, h = 1e-4;
  const path = [numbers(d.start)], lengths = [];
  for (let k = 0; k < Number(d.steps); k++) {
    const [p, q] = path[k], g = [(loss(p + h, q) - loss(p - h, q)) / (2 * h), (loss(p, q + h) - loss(p, q - h)) / (2 * h)];
    path.push([p - rate * g[0], q - rate * g[1]]); lengths.push(rate * Math.hypot(...g));
  }
  return {path, lengths, rate, loss};
};
const place = ([w, b], [x, y, width, height] = [48, 14, 300, 300]) => [x + (w + 1.5) / 7 * width, y + (3 - b) / 7 * height];
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const bars = f => [...f.root.querySelectorAll('[data-drawing] [data-mark^="step-"]')].map(node => Number(node.getAttribute('width')));

test('descent: the start, the rate, the steps and the window are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME), [w, b] = numbers(d.start), [x0, x1, y0, y1] = numbers(d.grid);
  assert(source.includes(`w, b, path = ${w}, ${b.toFixed(1)}, []`) && source.includes(`w -= ${d.rate} * float`) && source.includes(`for _ in range(${d.steps}):`));
  assert(source.includes(`np.linspace(${x0.toFixed(1)}, ${x1.toFixed(1)}, 100)`) && source.includes(`np.linspace(${y0.toFixed(1)}, ${y1.toFixed(1)}, 100)`));
});
test('descent: the point rests where the independent run lands', t => {
  const f = fixture(t, NAME, {width: 713}), {path} = run(f); f.load(); f.open();
  for (const [step, k] of [[1, 0], [2, 1], [3, 20], [4, 20]]) {
    f.seek(end(step)); const point = f.$('[data-mark="point"]'), [x, y] = place(path[k]);
    close(Number(point.getAttribute('cx')), x, 0.05); close(Number(point.getAttribute('cy')), y, 0.05);
    assert.equal(Number(f.root.dataset.steps), k);
  }
});
test('descent: the bars are the step lengths, on one scale, and always shrink', t => {
  const f = fixture(t, NAME, {width: 713}), {lengths} = run(f); f.load(); f.open(); f.seek(scene.duration);
  const drawn = bars(f); assert.equal(drawn.length, 20);
  drawn.forEach((width, i) => close(width, Math.max(0.8, 190 * lengths[i] / lengths[0]), 0.01));
  for (let i = 1; i < 20; i++) assert(lengths[i] < lengths[i - 1]);
  close(Number(text(f, 'first')), lengths[0], 0.06); close(Number(text(f, 'last')), lengths[19], 1e-4);
});
test('descent: the first step is the learning rate times the arrow', t => {
  const f = fixture(t, NAME), {lengths, rate} = run(f); f.load(); f.open();
  f.seek(end(1)); close(Number(text(f, 'gradient').replace('slope ', '')), lengths[0] / rate, 0.05);
  f.seek(end(2)); assert(f.$('[data-caption]').textContent.includes(`a quarter of that arrow: the learning rate is ${rate}`)); assert.equal(rate, 1 / 4);
});
test('descent: the check answer holds on a run from twice as far', t => {
  const f = fixture(t, NAME), {path, lengths, rate, loss} = run(f), h = 1e-4;
  const low = [2.4842, -0.9937], far = path[0].map((v, i) => 2 * v - low[i]);
  const g = [(loss(far[0] + h, far[1]) - loss(far[0] - h, far[1])) / (2 * h), (loss(far[0], far[1] + h) - loss(far[0], far[1] - h)) / (2 * h)];
  close(rate * Math.hypot(...g), 2 * lengths[0], 1e-3); assert.match(f.$('.mechanism-check p').textContent, /about 2\.11/);
});
