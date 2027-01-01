#!/usr/bin/env node
// Test-only checks for the Chapter 1 bias and variance scene. Nothing here ships. The points
// are drawn again with exact integer arithmetic, and the lines solve the normal equations.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'fresh-data', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /a spread of ±0\.13\. This spread is the variance/, anchors: ['fresh-data-playback-help'], wide: [713, 326], narrow: [330, 372]});
registerDialTests(NAME, {probe: 30, read: f => f.root.dataset.points});

const MOD = 2147483647n, truth = x => 0.25 + 0.75 * x + 0.85 * x * x, worlds = [];
{ let s = 1585070072n; const u = () => { s = s * 48271n % MOD; return Number(s) / Number(MOD); }; for (let r = 0; r < 200; r++) worlds.push(Array.from({length: 60}, () => { const x = 2 * u() - 1, a = u(), b = u(); return [x, truth(x) + 0.32 * Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b)]; })); }
// Least squares of any degree by Gauss elimination on the normal equations.
function solve(points, degree) { const size = degree + 1, A = Array.from({length: size}, (_, i) => [...Array.from({length: size}, (_, j) => points.reduce((s, [x]) => s + x ** (i + j), 0)), points.reduce((s, [x, y]) => s + y * x ** i, 0)]); for (let i = 0; i < size; i++) { for (let k = i + 1; k < size; k++) { const c = A[k][i] / A[i][i]; for (let j = i; j <= size; j++) A[k][j] -= c * A[i][j]; } } const out = Array(size); for (let i = size - 1; i >= 0; i--) out[i] = (A[i][size] - A[i].slice(i + 1, size).reduce((s, a, j) => s + a * out[i + 1 + j], 0)) / A[i][i]; return out; }
const at = (c, x) => c.reduce((s, a, i) => s + a * x ** i, 0), summary = (n, degree = 1, x = 0) => { const v = worlds.map(w => at(solve(w.slice(0, n), degree), x)), mean = v.reduce((a, b) => a + b, 0) / 200, square = v.reduce((a, b) => a + b * b, 0) / 200; return {v, mean, spread: Math.sqrt((square - mean * mean) * 200 / 199), miss: mean - truth(x)}; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, attr = (node, names) => names.map(n => Number(node.getAttribute(n))), drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
// The wide frame maps x from −1..1 to 438 pixels and y from −0.75..2.05 to 300..14. It starts at 14,
// and 130 further right while the data stand alone.
const X = (px, left = 14) => (px - left) / 438 * 2 - 1, Y = py => (300 - py) / 286 * 2.8 - 0.75;

test('fresh data: curve, noise, recipe and number of repetitions are the chapter\'s', t => { const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME); assert(source.includes('return 0.25 + 0.75 * x + 0.85 * x.square()') && source.includes('noise_sd = 0.32') && source.includes('n_resamples = 200') && source.includes('torch.rand(12')); assert.equal(d.curve, '0.25 0.75 0.85'); assert.equal(d.noise, '0.32'); assert.match(d.points, /^12 /); assert.match(d.repeats, /^200 40 /); });
test('fresh data: every drawn point and line belongs to the same draw', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const seen = new Set();
  for (let s = 0; s < scene.beats[2]; s += 0.1) { f.seek(s); const k = Number(f.root.dataset.draw); if (seen.has(k)) continue; seen.add(k); const dots = [...f.root.querySelectorAll('[data-drawing] [data-mark^="dot-"]')]; assert.equal(dots.length, 12); dots.forEach((dot, i) => { const [x, y] = attr(dot, ['cx', 'cy']); close(X(x, 144), worlds[k][i][0], 1e-3); close(Y(y), worlds[k][i][1], 1e-3); }); const line = f.$(`[data-drawing] [data-mark="line-${k}"]`), [x1, y1, x2, y2] = attr(line, ['x1', 'y1', 'x2', 'y2']), want = solve(worlds[k].slice(0, 12), 1); assert(line.classList.contains('is-now')); close(Y(y1), at(want, X(x1, 144)), 2e-3); close(Y(y2), at(want, X(x2, 144)), 2e-3); } assert.deepEqual([...seen], [0, 1, 2, 3, 4]);
});
test('fresh data: a new draw stays for at least half a second, so nothing flickers', t => { const f = fixture(t, NAME); f.load(); f.open(); let last = 0, since = 0; for (let s = 0; s < scene.beats[2]; s += 0.02) { f.seek(s); const k = Number(f.root.dataset.draw); if (k !== last) { if (last > 0) assert(s - since > 0.5, `draw ${last}`); last = k; since = s; } } assert.equal(last, 4); });
test('fresh data: the drawn lines never leave the frame and keep their slope at its edge', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); for (const n of [6, 12, 60]) { drag(f, n); const lines = [...f.root.querySelectorAll('[data-drawing] .fd-line')]; assert.equal(lines.length, 40); lines.forEach((line, k) => { const [x1, y1, x2, y2] = attr(line, ['x1', 'y1', 'x2', 'y2']); assert(Math.min(y1, y2) >= 13.9 && Math.max(y1, y2) <= 300.1); close((Y(y2) - Y(y1)) / (X(x2) - X(x1)), solve(worlds[k].slice(0, n), 1)[1], 6e-3); }); } });
test('fresh data: the pile counts all fits so far, and each at its place', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const s of [scene.beats[2] + 1, scene.beats[2] + 2.5, end(2), end(4)]) { f.seek(s); const many = Number(f.root.dataset.count), n = Number(f.root.dataset.points), v = worlds.slice(0, many).map(w => at(solve(w.slice(0, n), 1), 0)), bins = [...f.root.querySelectorAll('[data-drawing] [data-mark^="bin-"]')]; assert.equal(bins.reduce((sum, b) => sum + Number(b.dataset.count), 0), many); for (const b of bins) { const low = Number(b.dataset.mark.slice(4)) * 0.05; assert.equal(Number(b.dataset.count), v.filter(u => u >= low && u < low + 0.05).length); close(Number(b.getAttribute('width')), 200 * 2.3 * Number(b.dataset.count) / many, 0.01); } assert.equal(print(f, 'count'), `${many} fits`); }
});
test('fresh data: spread and miss are printed as the 200 lines give them', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(2)); assert.equal(print(f, 'spread'), `± ${summary(12).spread.toFixed(2)}`); assert.equal(print(f, 'miss'), undefined); f.seek(end(3)); assert.equal(print(f, 'miss'), summary(12).miss.toFixed(2)); f.seek(end(4)); assert.equal(print(f, 'spread'), `± ${summary(60).spread.toFixed(2)}`); assert.equal(print(f, 'miss'), summary(60).miss.toFixed(2));
  assert.deepEqual([summary(12).spread, summary(12).miss, summary(60).spread, summary(60).miss].map(v => v.toFixed(2)), ['0.13', '0.27', '0.06', '0.28']); const text = f.$('.mechanism-transcript').textContent; for (const said of ['a spread of ±0.13', 'by 0.27', 'shrinks to ±0.06', 'still misses, by 0.28']) assert(text.includes(said), said);
  f.seek(end(3)); const miss = f.$('[data-drawing] [data-mark="miss"]'); assert(miss); for (const n of [6, 20, 44, 60]) { drag(f, n); const want = summary(n); assert.equal(print(f, 'spread'), `± ${want.spread.toFixed(2)}`); assert.equal(print(f, 'miss'), want.miss.toFixed(2)); }
});
test('fresh data: more points shrink the spread, and the miss stays near the value of endless data', () => { const all = [6, 12, 24, 60].map(n => summary(n)); all.slice(1).forEach((s, i) => assert(s.spread < all[i].spread)); all.slice(1).forEach(s => close(s.miss, 0.85 / 3, 0.015)); });
test('fresh data: the average line crosses the curve where the notes say', () => { for (const x of [-0.58, 0.58]) close(0.25 + 0.85 / 3 + 0.75 * x, truth(x), 0.005); });
test('fresh data: the check answer', t => { const bent = summary(12, 2); assert(Math.abs(bent.miss) < 0.03, `${bent.miss}`); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^It almost vanishes/); });
