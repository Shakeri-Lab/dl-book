#!/usr/bin/env node
// Test-only checks for the Chapter 12 kernel-weighting scene. Nothing here ships. The
// weights and the prediction are evaluated here from the declared attributes, in a
// different arrangement from the player's, and read back out of the drawing.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'kernel-weighting', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /2\.7412/, anchors: ['kernel-playback-help'], wide: [713, 350], narrow: [330, 330]});
registerDialTests(NAME, {probe: 2.2, read: f => f.root.dataset.q});

const declared = f => ({keys: numbers(f.root.dataset.keys), values: numbers(f.root.dataset.values), h: Number(f.root.dataset.bandwidth), q: Number(f.root.dataset.query)});
// Shift every score by the largest before exponentiating: same ratio, another route.
const attend = ({keys, values, h}, q) => {
  const scores = keys.map(k => -((q - k) ** 2) / (2 * h * h)), top = Math.max(...scores), raw = scores.map(s => Math.exp(s - top)), total = raw.reduce((a, b) => a + b, 0), weights = raw.map(a => a / total);
  return {weights, prediction: weights.reduce((sum, w, i) => sum + w * values[i], 0)};
};
const mark = (f, name) => f.$(`[data-drawing] [data-mark="${name}"]`), value = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;

test('kernel: the panel declares the chapter\'s three observations, bandwidth and query', t => {
  const f = fixture(t, NAME), {keys, values, h, q} = declared(f), source = chapterSource(NAME);
  assert(source.includes(`keys3 = np.array([${keys.map(k => `[${k.toFixed(1)}]`).join(', ')}])`));
  assert(source.includes(`values3 = np.array([${values.map(v => `[${v.toFixed(1)}]`).join(', ')}])`));
  assert(source.includes(`query3 = np.array([[${q.toFixed(1)}]])`) && source.includes(`bandwidth=${h})`));
  const {weights, prediction} = attend(declared(f), q);
  assert.deepEqual(weights.map(w => w.toFixed(4)), ['0.0002', '0.9413', '0.0585']); assert.equal(prediction.toFixed(4), '2.7412');
  for (const printed of [...weights.map(w => w.toFixed(4)), prediction.toFixed(4)]) assert(f.root.textContent.includes(printed), printed);
});
test('kernel: weights are a positive share of one and the prediction stays inside the values', t => {
  const f = fixture(t, NAME), d = declared(f); f.load(); f.open();
  for (let time = 0; time <= scene.duration; time += 0.37) {
    f.seek(time); const weights = JSON.parse(f.root.dataset.weights), expected = attend(d, Number(f.root.dataset.q)), prediction = Number(f.root.dataset.prediction);
    weights.forEach((w, i) => { assert(w > 0); close(w, expected.weights[i], 1e-9); }); close(weights.reduce((a, b) => a + b, 0), 1, 1e-12);
    close(prediction, expected.prediction, 1e-9); assert(prediction >= Math.min(...d.values) && prediction <= Math.max(...d.values));
  }
});
test('kernel: nothing is answered early: no light, weight or prediction before its step', t => {
  const f = fixture(t, NAME); f.load(); f.open();
  f.seek(end(0)); assert(!f.$('.kw-light') && !value(f, 'weight-1') && !mark(f, 'prediction'));
  f.seek(end(1)); assert(f.$('.kw-light') && !value(f, 'weight-1'));
  f.seek(end(2)); assert.deepEqual([0, 1, 2].map(i => value(f, `weight-${i}`)), ['0%', '94%', '6%']); assert(!value(f, 'prediction'));
  f.seek(end(3)); assert.equal(value(f, 'prediction'), '2.74');
});
test('kernel: the light is the bell curve of the query, wherever it stands', t => {
  const f = fixture(t, NAME, {width: 713}), {h} = declared(f); f.load(); f.open();
  for (const time of [end(1), scene.beats[4] + 2, scene.beats[4] + 6, scene.duration]) {
    f.seek(time); const q = Number(f.root.dataset.q), strips = [...f.root.querySelectorAll('[data-drawing] .kw-light')], x = node => Number(node.getAttribute('x')) + Number(node.getAttribute('width')) / 2;
    assert(strips.length > 15); const place = p => (p - 24) / (689 - 24) * 6;
    for (const node of strips) close(Number(node.getAttribute('opacity')), Math.exp(-(((place(x(node)) - q) / h) ** 2) / 2), 0.02);
  }
});
test('kernel: a heavier point is a larger point, and the prediction stands at its value', t => {
  const f = fixture(t, NAME, {width: 713}), d = declared(f); f.load(); f.open();
  for (const time of [end(3), scene.beats[4] + 2, scene.beats[4] + 6, scene.duration]) {
    f.seek(time); const {weights, prediction} = attend(d, Number(f.root.dataset.q)), nodes = d.keys.map((_, i) => mark(f, `point-${i}`)), r = nodes.map(n => Number(n.getAttribute('r')));
    const order = list => list.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map(p => p[1]); weights.forEach((w, i) => weights.forEach((u, j) => { if (w > u + 0.01) assert(r[i] > r[j]); })); assert.equal(order(weights).at(-1), order(r).at(-1));
    const cy = nodes.map(n => Number(n.getAttribute('cy'))), scale = (cy[0] - cy[1]) / (d.values[1] - d.values[0]), top = Number(mark(f, 'prediction').getAttribute('d').match(/-?[\d.]+/g)[1]) + 11;
    close(top, cy[0] - (prediction - d.values[0]) * scale, 0.2);
  }
});
test('kernel: the query visits the first and the last point and comes back', t => {
  const f = fixture(t, NAME), {keys, q} = declared(f); f.load(); f.open(); const seen = []; for (let time = scene.beats[4]; time < scene.beats[5]; time += 0.05) { f.seek(time); seen.push(Number(f.root.dataset.q)); }
  close(Math.min(...seen), keys[0], 1e-3); close(Math.max(...seen), keys.at(-1), 1e-3); f.seek(end(4)); assert.equal(Number(f.root.dataset.q), keys.at(-1)); f.seek(scene.duration); assert.equal(Number(f.root.dataset.q), q);
});
test('kernel: with the slider the picture answers for the chosen query and asks nothing', t => {
  const f = fixture(t, NAME), d = declared(f), input = f.$('[data-dial] input'); f.load(); f.open();
  for (const q of [0.5, 1.9, 4.2, 5.5]) { input.value = String(q); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); assert.equal(value(f, 'prediction'), attend(d, q).prediction.toFixed(2)); assert(!f.$('[data-drawing]').textContent.includes('?')); }
});
for (const width of [713, 330]) test(`kernel: the prediction's number never covers a point, wherever the query stands, at ${width}px`, t => {
  const f = fixture(t, NAME, {width}), input = f.$('[data-dial] input'); f.load(); f.open();
  for (let q = 0.5; q <= 5.5; q += 0.1) {
    input.value = q.toFixed(1); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); const label = f.$('[data-value="prediction"]'), size = Number(label.getAttribute('font-size')), x = Number(label.getAttribute('x')), y = Number(label.getAttribute('y')) - size * 0.36, long = size * 2, anchor = label.getAttribute('text-anchor') || 'middle';
    const left = anchor === 'start' ? x : anchor === 'end' ? x - long : x - long / 2; assert(left >= 0 && left + long <= width, `the number stays on the page at ${q.toFixed(1)}`);
    for (const node of f.root.querySelectorAll('[data-drawing] text')) if (node !== label && node.classList.contains('m-target')) assert(Math.abs(Number(node.getAttribute('y')) - size * 0.36 - y) > size * 0.6 || Number(node.getAttribute('x')) + size * 0.7 < left || Number(node.getAttribute('x')) - size * 0.7 > left + long, `query ${q.toFixed(1)}: the number touches a value`);
    for (const node of f.root.querySelectorAll('[data-drawing] .kw-dot')) { const [cx, cy, r] = ['cx', 'cy', 'r'].map(key => Number(node.getAttribute(key))), dx = Math.max(left - cx, 0, cx - left - long), dy = Math.max(y - size * 0.36 - cy, 0, cy - y - size * 0.36); assert(Math.hypot(dx, dy) > r - 1, `query ${q.toFixed(1)}: the number touches a point`); }
  }
});
