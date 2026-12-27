#!/usr/bin/env node
// Test-only checks for the PCA interlude's tilted-line scene. Nothing here ships. The error
// at each tilt is recomputed from the spread across the line.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'flat-line', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /It is largest, 0\.166, when the line stands upright/, anchors: ['flat-line-playback-help'], wide: [713, 330], narrow: [330, 460]});
registerDialTests(NAME, {probe: 45, read: f => f.root.dataset.tilt});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const cloud = (bend, n = 16) => Array.from({length: n}, (_, j) => { const t = -1 + (2 * j + 1) / n; return [t, bend * (t * t - 1 / 3)]; });
const error = (points, degrees) => { const n = points.length, mean = [0, 1].map(k => points.reduce((s, p) => s + p[k], 0) / n), a = degrees * Math.PI / 180; return points.reduce((s, p) => s + ((p[1] - mean[1]) * Math.cos(a) - (p[0] - mean[0]) * Math.sin(a)) ** 2, 0) / (2 * n); };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('tilt: the curve is the chapter\'s', t => { const f = fixture(t, NAME); assert(chapterSource(NAME).includes(`torch.stack((t, ${f.root.dataset.height} * (t.square() - 1.0 / 3.0)), dim=1)`)); });
test('tilt: the printed error is the spread across the line', t => {
  const f = fixture(t, NAME), points = cloud(1.5); f.load(); f.open();
  for (const [step, tilt] of [[1, 0], [2, 90], [3, 180], [4, 180]]) { f.seek(end(step)); assert.equal(Number(f.root.dataset.tilt), tilt); assert.equal(text(f, 'error'), `error ${error(points, tilt).toFixed(3)}`); }
  assert.equal(error(points, 0).toFixed(3), '0.098'); assert.equal(error(points, 90).toFixed(3), '0.166');
});
test('tilt: no angle beats the flat line and none is worse than the upright one', t => {
  const f = fixture(t, NAME), points = cloud(1.5), knob = f.$('[data-dial] input'); f.load(); f.open();
  for (let d = 0; d <= 180; d += 15) { knob.value = String(d); knob.dispatchEvent(new f.w.Event('input', {bubbles: true})); close(Number(f.root.dataset.error), error(points, d), 1e-6); assert(error(points, d) >= error(points, 0) - 1e-12 && error(points, d) <= error(points, 90) + 1e-12); }
});
test('tilt: every error line meets the tilted line at a right angle', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(scene.beats[2] + 2.4); const ends = n => ['x1', 'y1', 'x2', 'y2'].map(k => Number(n.getAttribute(k))), [a, b, c, d] = ends(f.$('[data-mark="line"]')); assert(Number(f.root.dataset.tilt) % 90 !== 0);
  for (let i = 0; i < 16; i++) { const [x1, y1, x2, y2] = ends(f.$(`[data-mark="miss-${i}"]`)); close((x2 - x1) * (c - a) + (y2 - y1) * (d - b), 0, 1.5); }
});
test('tilt: the chart grows with the turn', t => { const f = fixture(t, NAME); f.load(); f.open(); f.seek(end(1)); assert.equal(f.$('[data-mark="trace"]'), null); f.seek(end(2)); const half = f.$('[data-mark="trace"]').getAttribute('d').length; f.seek(end(3)); assert(f.$('[data-mark="trace"]').getAttribute('d').length > 1.8 * half); });
test('tilt: the check answer doubles the bend', t => { const tall = cloud(3); assert.equal(error(tall, 90).toFixed(3), '0.166'); assert.equal(error(tall, 0).toFixed(3), '0.392'); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^The upright one, with 0\.166.*0\.392/s); });
