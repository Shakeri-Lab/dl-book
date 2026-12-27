#!/usr/bin/env node
// Test-only checks for the Chapter 7 moving-average scene. Nothing here ships. Averages are
// recomputed from running totals instead of one window at a time.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'box-average', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /writes 292 averages/, anchors: ['box-average-playback-help'], wide: [713, 344], narrow: [330, 380]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const averages = (x, w) => { const total = [0]; for (const v of x) total.push(total[total.length - 1] + v); return Array.from({length: x.length - w + 1}, (_, i) => (total[i + w] - total[i]) / w); };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent.replace('−', '-');

test('average: the window and the sample count are the chapter\'s', t => {
  const f = fixture(t, NAME), x = numbers(f.root.dataset.samples), source = chapterSource(NAME); assert.equal(x.length, 300); assert(source.includes('torch.linspace(0, 4 * torch.pi, 300)') && source.includes(`torch.full((${f.root.dataset.width},), 1 / ${f.root.dataset.width})`));
  const noise = x.map((v, i) => (v - Math.sin(4 * Math.PI * i / 299)) / 0.35), m = noise.reduce((a, b) => a + b) / 300; assert(Math.abs(m) < 0.2); assert(Math.abs(Math.sqrt(noise.reduce((s, v) => s + (v - m) ** 2, 0) / 300) - 1) < 0.15);
});
test('average: the first two windows print their own averages', t => {
  const f = fixture(t, NAME), want = averages(numbers(f.root.dataset.samples), 9); f.load(); f.open();
  f.seek(end(1)); assert.equal(text(f, 'average'), `average ${want[0].toFixed(2)}`); f.seek(end(2)); assert.equal(text(f, 'average'), `average ${want[1].toFixed(2)}`); assert.equal(Number(f.root.dataset.center), 5);
});
test('average: the zoom shows exactly the nine samples under the window', t => {
  const f = fixture(t, NAME, {width: 713}), x = numbers(f.root.dataset.samples); f.load(); f.open(); f.seek(end(2));
  for (let k = 0; k < 9; k++) close(Number(f.$(`[data-mark="sample-${k}"]`).getAttribute('cy')), 24 + 112 * 0.8 - x[1 + k] * 112 * 0.72, 1e-3); assert.equal(f.$('[data-mark="sample-9"]'), null);
});
test('average: the green line is all 292 averages, each at the middle of its window', t => {
  const f = fixture(t, NAME, {width: 713}), want = averages(numbers(f.root.dataset.samples), 9); f.load(); f.open(); f.seek(scene.duration);
  const d = f.$('[data-mark="smooth"]').getAttribute('d').match(/-?[\d.]+/g).map(Number); assert.equal(d.length, 2 * 292);
  want.forEach((v, i) => { close(d[2 * i], 16 + (i + 4) / 299 * 681, 0.051); close(d[2 * i + 1], 253 - v / 1.75 * 75, 0.051); });
});
test('average: smoothing removes most of the noise', t => {
  const x = numbers(fixture(t, NAME).root.dataset.samples), smooth = averages(x, 9), rough = list => Math.sqrt(list.slice(1).reduce((s, v, i) => s + (v - list[i]) ** 2, 0) / (list.length - 1)); assert(rough(smooth) < rough(x) / 5);
});
test('average: the check answer counts a window of 25', t => { assert.equal(averages(Array(300).fill(1), 25).length, 276); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^276, and t\[12:-12\]/); });
