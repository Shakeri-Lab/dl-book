#!/usr/bin/env node
// Test-only checks for the Chapter 4 learning-rate scene. Nothing here ships. The landings
// are checked against the closed form: every step multiplies the distance by 1 - rate * bend.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'step-length', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /After eight steps the loss is 166/, anchors: ['step-length-playback-help'], wide: [713, 330], narrow: [330, 440]});
registerDialTests(NAME, {probe: 0.5, read: f => f.root.dataset.rate, keeps: 'the rows of the earlier rates stay for comparison'});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const at = (f, rate, k) => { const d = f.root.dataset; return Number(d.minimum) + (1 - rate * Number(d.curvature)) ** k * (Number(d.start) - Number(d.minimum)); };
const loss = (f, w) => Number(f.root.dataset.curvature) / 2 * (w - Number(f.root.dataset.minimum)) ** 2;
const X = w => 16 + (w + 4) / 13 * 470, Y = v => 286 - v / 42.25 * 246;
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const ball = f => { const node = f.$('[data-mark="ball"]'); return node && [Number(node.getAttribute('cx')), Number(node.getAttribute('cy'))]; };

test('learning rate: the start, the rates and the update rule are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME), rates = numbers(d.rates);
  assert(source.includes(`torch.tensor(${d.start})`));
  for (const rate of rates) assert(source.includes(`(${rate}, "`));
});
test('learning rate: the ball lands where the closed form puts it after eight steps', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open();
  for (const [step, rate] of [[1, 0.005], [2, 0.12], [4, 1], [5, 0.12]]) {
    f.seek(end(step)); const w = at(f, rate, 8), [x, y] = ball(f);
    close(x, X(w), 0.05); close(y, Y(loss(f, w)), 0.05); close(Number(f.root.dataset.loss), loss(f, w), 1e-9);
  }
});
test('learning rate: past the limit every landing is higher and the ball leaves the chart', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3));
  for (let k = 1; k <= 8; k++) assert(loss(f, at(f, 1.1, k)) > loss(f, at(f, 1.1, k - 1)));
  assert.equal(ball(f), null); assert.equal(text(f, 'out'), 'off the chart');
});
test('learning rate: the list keeps the result of every rate tried', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  const rows = () => [0, 1, 2, 3].map(i => text(f, `loss-${i}`)).filter(Boolean);
  for (const [step, count] of [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 4]]) { f.seek(end(step)); assert.equal(rows().length, count); }
  [0.005, 0.12, 1.1, 1].forEach((rate, i) => { assert.equal(text(f, `rate-${i}`), String(rate)); assert.equal(rows()[i], String(Number(loss(f, at(f, rate, 8)).toPrecision(2)))); });
});
test('learning rate: the limit is two over the curvature, in the picture and in the check', t => {
  const f = fixture(t, NAME), limit = 2 / Number(f.root.dataset.curvature); f.load(); f.open(); f.seek(end(4));
  assert.equal(Number(f.root.dataset.rate), limit); close(loss(f, at(f, limit, 8)), loss(f, Number(f.root.dataset.start)), 1e-12);
  assert.deepEqual([0.005, 0.12, 1.1].filter(rate => Math.abs(1 - rate * 20) < 1), [0.005]);
  assert.match(f.$('.mechanism-check p').textContent, /Only 0\.005.*1 − 0\.12 × 20 = −1\.4/s); close(1 - 0.12 * 20, -1.4, 1e-12);
});
