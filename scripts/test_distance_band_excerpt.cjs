#!/usr/bin/env node
// Test-only checks for the Chapter 6 distance scene. Nothing here ships. The formula is
// checked against a seeded sample of random points, as the chapter's own cell draws them.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite} = require('./html-tests/scene-suite.cjs');

const NAME = 'distance-band', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /it is 0\.89\. The chapter measures the same value/, anchors: ['distance-band-playback-help'], wide: [713, 338], narrow: [330, 400]});

const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
let state = 20240607; const random = () => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return (state >>> 0) / 4294967296; };
const sample = (d, points) => { const self = Array.from({length: d}, random); let near = Infinity, far = 0; for (let i = 1; i < points; i++) { let s = 0; for (let k = 0; k < d; k++) s += (random() - self[k]) ** 2; near = Math.min(near, s); far = Math.max(far, s); } return Math.sqrt(near / far); };
const text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const ratio = (f, d) => { const h = Number(f.root.dataset.extreme) * Math.sqrt(Number(f.root.dataset.spread) / d); return (1 - h) / (1 + h); };

test('distance: the dimensions, the sample size and the measured value are the chapter\'s', t => {
  const f = fixture(t, NAME), source = chapterSource(NAME), d = f.root.dataset; assert(source.includes(`dims = [2, ${numbers(d.dims).join(', ')}]`) && source.includes(`torch.rand(${d.points}, d)`) && source.includes(`At d=${d.focus} the ratio reaches ${d.printed}.`)); assert.equal(ratio(f, Number(d.focus)).toFixed(2), d.printed);
});
test('distance: the relative spread is the square root of 0.35 over d', t => { for (const d of [100, 784]) close(Math.sqrt(7 * d / 180) / (2 * Math.sqrt(d / 6)) / Math.sqrt(d / 6), Math.sqrt(0.35 / d), 1e-9); fixture(t, NAME); });
test('distance: a random sample gives nearly the printed ratios', t => { const f = fixture(t, NAME); for (const [d, tolerance] of [[10, 0.12], [100, 0.07], [784, 0.03], [5000, 0.012]]) { const runs = [0, 1, 2, 3].map(() => sample(d, 300)); close(runs.reduce((a, b) => a + b) / runs.length, ratio(f, d), tolerance); } });
test('distance: each step adds its row with the ratio of the two ends', t => {
  const f = fixture(t, NAME, {width: 713}), dims = numbers(f.root.dataset.dims); f.load(); f.open(); const top = 1 + Number(f.root.dataset.extreme) * Math.sqrt(0.35 / 10);
  dims.forEach((d, i) => { f.seek(end(i + 1)); assert.equal(text(f, `ratio-${d}`), ratio(f, d).toFixed(2)); const band = f.$(`[data-mark="band-${d}"]`), left = Number(band.getAttribute('x')), right = left + Number(band.getAttribute('width')); close((left - 142) / (right - 142), ratio(f, d), 1e-3); if (!i) close(right, 142 + 418, 1e-3); assert.equal(text(f, `ratio-${dims[i + 1]}`), undefined); }); assert(top > 1);
});
test('distance: the opening square marks the true nearest and farthest point', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(1); const at = n => [Number(n.getAttribute('cx')), Number(n.getAttribute('cy'))], self = at(f.$('[data-mark="self"]')), far = p => Math.hypot(p[0] - self[0], p[1] - self[1]), all = [...f.root.querySelectorAll('[data-drawing] .dn-dot')].map(n => far(at(n))); assert.equal(all.length, 60); close(far(at(f.$('[data-mark="near"]'))), Math.min(...all), 1e-6); close(far(at(f.$('[data-mark="far"]'))), Math.max(...all), 1e-6);
});
test('distance: the check answer compares 12 with 784 dimensions', t => { assert.equal(Math.round(Math.sqrt(784 / 12)), 8); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^The 12\..*≈ 8/); });
