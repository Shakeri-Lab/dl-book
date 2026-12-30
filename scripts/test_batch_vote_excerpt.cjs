#!/usr/bin/env node
// Test-only checks for the Chapter 4 batch-size scene. Nothing here ships. The formula is
// checked against the exact variance over all batches, from pairwise covariances.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'batch-vote', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /With 4 examples per batch, the dots move closer\. The noise is 5\.5/, anchors: ['batch-vote-playback-help'], wide: [713, 338], narrow: [330, 500]});
registerDialTests(NAME, {probe: 10, read: f => f.root.dataset.size, keeps: 'the bars of the earlier batch sizes stay for comparison'});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const gradients = f => { const d = f.root.dataset, v = numbers(d.features), c = numbers(d.coefficients), w = numbers(d.parameters), h = 1e-5; const loss = (a, b, p, q) => (p * a + q * b - (c[0] * a + c[1] * b + Number(d.offset))) ** 2; return v.flatMap(a => v.map(b => [(loss(a, b, w[0] + h, w[1]) - loss(a, b, w[0] - h, w[1])) / (2 * h), (loss(a, b, w[0], w[1] + h) - loss(a, b, w[0], w[1] - h)) / (2 * h)])); };
const mean = list => [0, 1].map(k => list.reduce((s, g) => s + g[k], 0) / list.length);
// Var of a batch mean = (1/B)·S + (1 − 1/B)·C with C the average covariance of two different examples.
const noise = (list, B) => { const n = list.length, m = mean(list), S = list.reduce((s, g) => s + (g[0] - m[0]) ** 2 + (g[1] - m[1]) ** 2, 0) / n, C = -S / (n - 1); return Math.sqrt(Math.max(0, S / B + (1 - 1 / B) * C)); };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const dots = f => [...f.root.querySelectorAll('[data-drawing] [data-mark^="dot-"]')].map(n => [Number(n.getAttribute('cx')), Number(n.getAttribute('cy'))]);

test('batches: the two factors of the formula are the chapter\'s', t => { fixture(t, NAME); const source = chapterSource(NAME); for (const line of scene.fixture.literals) assert(source.includes(line)); });
test('batches: the noise printed for each size is the exact one', t => {
  const f = fixture(t, NAME), list = gradients(f); f.load(); f.open();
  for (const [step, B] of [[1, 1], [2, 4], [3, 16], [4, 64]]) { f.seek(end(step)); close(Number(f.root.dataset.noise), noise(list, B), 1e-4); close(Number(text(f, `noise-${B}`)), noise(list, B), 0.051); }
  assert(Math.abs(noise(list, 4) / noise(list, 1) - 0.5) < 0.03 && Math.abs(noise(list, 16) / noise(list, 4) - 0.5) < 0.06);
});
test('batches: 64 dots always balance at the full gradient', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  for (const time of [1, end(1), 14, end(2), end(3), end(4)]) { f.seek(time); const list = dots(f), m = mean(list), full = f.$('[data-mark="full"]'); assert.equal(list.length, 64); close(m[0], Number(full.getAttribute('cx')), 0.01); close(m[1], Number(full.getAttribute('cy')), 0.01); }
});
test('batches: the dots at size 1 are the examples, and the circle is their typical distance', t => {
  const f = fixture(t, NAME, {width: 713}), list = gradients(f), m = mean(list), scale = 300 / 52; f.load(); f.open(); f.seek(end(1));
  const drawn = dots(f); for (const g of list) assert(drawn.some(([x, y]) => Math.hypot(x - 166 - (g[0] - m[0]) * scale, y - 176 + (g[1] - m[1]) * scale) < 0.01));
  close(Number(f.$('[data-mark="ring"]').getAttribute('r')), noise(list, 1) * scale, 0.01); f.seek(end(4)); assert.equal(f.$('[data-mark="ring"]'), null);
});
test('batches: the check answer holds for one million examples', t => {
  const n = 1e6, factor = B => Math.sqrt((n - B) / (n - 1)) / Math.sqrt(B); close(factor(400) / factor(100), 0.5, 2e-4); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /Almost exactly one half/);
});
