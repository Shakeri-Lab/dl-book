#!/usr/bin/env node
// Test-only checks for the Chapter 12 kernel-weighting scene. Nothing here ships. The
// weights and the prediction are evaluated here from the declared attributes, in a
// different arrangement from the player's, and read back out of the drawing.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'kernel-weighting', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /2\.7412/, anchors: ['kernel-playback-help'], wide: [713, 404], narrow: [330, 404]});

const declared = f => ({keys: numbers(f.root.dataset.keys), values: numbers(f.root.dataset.values),
  h: Number(f.root.dataset.bandwidth), q: Number(f.root.dataset.query)});
// Shift every score by the largest before exponentiating: same ratio, another route.
const attend = ({keys, values, h}, q) => {
  const scores = keys.map(k => -((q - k) ** 2) / (2 * h * h)), top = Math.max(...scores);
  const raw = scores.map(s => Math.exp(s - top)), total = raw.reduce((a, b) => a + b, 0);
  const weights = raw.map(a => a / total);
  return {weights, prediction: weights.reduce((sum, w, i) => sum + w * values[i], 0)};
};
const mark = (f, name) => f.$(`[data-drawing] [data-mark="${name}"]`);
const value = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;

test('kernel: the panel declares the chapter\'s three observations, bandwidth and query', t => {
  const f = fixture(t, NAME), {keys, values, h, q} = declared(f), source = chapterSource(NAME);
  assert(source.includes(`keys3 = np.array([${keys.map(k => `[${k.toFixed(1)}]`).join(', ')}])`));
  assert(source.includes(`values3 = np.array([${values.map(v => `[${v.toFixed(1)}]`).join(', ')}])`));
  assert(source.includes(`query3 = np.array([[${q.toFixed(1)}]])`) && source.includes(`bandwidth=${h})`));
  const {weights, prediction} = attend(declared(f), q);
  assert.deepEqual(weights.map(w => w.toFixed(4)), ['0.0002', '0.9413', '0.0585']);
  assert.equal(prediction.toFixed(4), '2.7412');
  for (const printed of [...weights.map(w => w.toFixed(4)), prediction.toFixed(4)]) assert(f.root.textContent.includes(printed), printed);
});
test('kernel: weights are a positive share of one and the prediction stays inside the values', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  for (let time = 0; time <= scene.duration; time += 0.37) {
    f.seek(time);
    const weights = JSON.parse(f.root.dataset.weights), expected = attend(d, Number(f.root.dataset.q));
    weights.forEach((w, i) => { assert(w > 0); close(w, expected.weights[i], 1e-9); });
    close(weights.reduce((a, b) => a + b, 0), 1, 1e-12);
    const prediction = Number(f.root.dataset.prediction);
    close(prediction, expected.prediction, 1e-9);
    assert(prediction >= Math.min(...d.values) && prediction <= Math.max(...d.values));
  }
});
test('kernel: nothing is answered early: no bell, weight or prediction before its step', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  const beats = scene.beats;
  f.seek(beats[1] - 0.01); assert(!f.$('.kw-bell') && !mark(f, 'bar-1') && !value(f, 'weight-1'));
  f.seek(beats[2] - 0.01); assert(f.$('.kw-bell') && mark(f, 'bar-1') && !value(f, 'weight-1'));
  f.seek(beats[3] - 0.01); assert.equal(value(f, 'weight-1'), '94%'); assert(!value(f, 'prediction'));
  f.seek(beats[4] - 0.01); assert.equal(value(f, 'prediction'), '2.74');
});
test('kernel: every bar ends on the bell, and the tallest bar has the largest weight', t => {
  const f = fixture(t, NAME, {width: 713}), {keys, h} = declared(f); f.load(); f.open();
  for (const time of [scene.beats[2], scene.beats[4] + 3, scene.beats[5] + 4, scene.duration]) {
    f.seek(time);
    const q = Number(f.root.dataset.q), heights = keys.map((_, i) => Number(mark(f, `bar-${i}`).getAttribute('height')));
    keys.forEach((k, i) => close(heights[i] / 116, Math.exp(-((q - k) ** 2) / (2 * h * h)), 1e-3));
    const weights = JSON.parse(f.root.dataset.weights);
    assert.equal(heights.indexOf(Math.max(...heights)), weights.indexOf(Math.max(...weights)));
  }
});
test('kernel: the query visits the first and last keys and comes back to the chapter\'s query', t => {
  const f = fixture(t, NAME), {keys, q} = declared(f); f.load(); f.open();
  const at = time => { f.seek(time); return Number(f.root.dataset.q); };
  scene.beats.slice(0, 5).forEach(beat => assert.equal(at(beat), q));
  assert.equal(at(scene.beats[5] - 0.01), keys[0]);
  assert.equal(at(scene.beats[6] - 0.01), keys.at(-1));
  assert.equal(at(scene.duration), q);
  assert.equal(value(f, 'prediction'), '2.74');
  assert.deepEqual([0, 1, 2].map(i => value(f, `weight-${i}`)), ['0%', '94%', '6%']);
});
