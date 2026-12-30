#!/usr/bin/env node
// Test-only checks for the Chapter 5 initialization scene. Nothing here ships. The
// sizes are rebuilt through mean squares, layer by layer, and one real draw is measured.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'even-signal', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /after 40 layers 1% of the signal is left/, anchors: ['even-signal-playback-help'], wide: [713, 322], narrow: [330, 306]});
registerDialTests(NAME, {probe: 0.1, read: f => f.root.dataset.scale});

// The mean square after k layers: each layer multiplies it by width times variance, and ReLU halves it.
const sizeAfter = (scale, k) => { let square = 1; for (let i = 0; i < k; i++) square = square * 256 * scale * scale / 2; return Math.sqrt(square); };
const stream = seed => { let a = seed >>> 0; return () => { a = (a + 1831565813) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, text = (f, name) => f.$(`[data-drawing] [data-value="${name}"]`)?.textContent;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('signal: scales, width and depth are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME); assert.equal(d.scales, '0.05 0.12'); assert(source.includes('two naive weight scales (0.05, 0.12)')); assert(source.includes(`depth: int = ${d.depth}, width: int = ${d.width}`)); assert.equal(sizeAfter(0.05, 1).toFixed(2), '0.57'); assert.equal(sizeAfter(0.12, 1).toFixed(2), '1.36');
});
test('signal: every bar has the size of the signal, cut off at three times the first', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const scale of [0.05, 0.08, 0.088, 0.093, 0.12]) { drag(f, scale); for (let k = 0; k <= 40; k++) { const n = f.$(`[data-mark="bar-${k}"]`), v = sizeAfter(scale, k); close(Number(n.getAttribute('height')), Math.max(0.8, 88 * Math.min(3, v)), 0.03); assert.equal(n.classList.contains('is-out'), v > 3); } assert.equal(text(f, 'factor'), `× ${sizeAfter(scale, 1).toFixed(2)}`); }
});
test('signal: the steps end with nothing, far too much, an even signal, and one percent', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const last = step => { f.seek(end(step)); return Number(f.root.dataset.last); }; assert.equal(f.$('[data-mark="bar-1"]'), null); assert(last(1) < 1e-9); assert.equal(text(f, 'last'), 'under 0.001'); assert(last(2) > 1.9e5 && last(2) < 2.1e5); assert.equal(text(f, 'last'), '× 200,000'); assert(sizeAfter(0.12, 3) < 3 && sizeAfter(0.12, 4) > 3); close(last(3), 1, 1e-9); assert.equal(text(f, 'scale'), '0.088'); assert.equal(Math.round(100 * last(4)), 1); close(last(5), 1, 1e-9); assert(sizeAfter(0.05, 10) < 0.005);
});
test('signal: random weights of this size keep a real signal near its size', () => {
  const next = stream(7), gauss = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()), D = 256, scale = Math.sqrt(2 / D), square = v => v.reduce((s, x) => s + x * x, 0) / D; let x = Array.from({length: D}, gauss); const start = square(x); for (let k = 0; k < 6; k++) { const y = Array(D).fill(0); for (let j = 0; j < D; j++) { let sum = 0; for (let i = 0; i < D; i++) sum += x[i] * scale * gauss(); y[j] = Math.max(0, sum); } x = y; } const ratio = Math.sqrt(square(x) / start); assert(ratio > 0.6 && ratio < 1.6, `ratio ${ratio}`);
});
test('signal: the check answer is the root of 2 over 512', t => { assert.equal(Math.sqrt(2 / 512), 0.0625); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^Smaller: √\(2\/512\) is 0\.0625/); });
