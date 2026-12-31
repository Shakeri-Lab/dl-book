#!/usr/bin/env node
// Test-only checks for the Chapter 7 equivariance scene. Nothing here ships. Both
// ways are recomputed from one function that reads a pixel at any place, inside or outside.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, numbers, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'either-order', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /every value inside the frame is equal/, anchors: ['either-order-playback-help'], wide: [713, 350], narrow: [330, 278]});
registerDialTests(NAME, {probe: 3, read: f => f.root.dataset.shift});

const shirt = (r, c) => c < 0 || c > 15 ? 0 : (r >= 2 && r <= 3 && c >= 2 && c <= 6) || (r >= 4 && r <= 6 && c >= 3 && c <= 5) ? 1 : 0.2;
// right column minus left column, the middle row counted twice, for a picture given as a function
const sobel = (pic, r, c) => [1, 2, 1].reduce((sum, w, i) => sum + w * (pic(r + i, c + 2) - pic(r + i, c)), 0);
const moved = s => (r, c) => c < s ? 0 : shirt(r, c - s);
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01;
const drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };
const value = (f, id, r, c) => { const node = f.$(`[data-mark="${id}-${r}-${c}"]`); return node ? (node.classList.contains('eo-up') ? 1 : -1) * (Number(node.getAttribute('fill-opacity')) - 0.12) / 0.88 * 3.2 : 0; };

test('order: the kernel, the shift and the filling with zeros are the chapter\'s', t => {
  const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME); assert.deepEqual(numbers(d.kernel), [-1, 0, 1, -2, 0, 2, -1, 0, 1]); assert(source.includes('"Sobel (vert.)": torch.tensor([[-1., 0., 1.], [-2., 0., 2.], [-1., 0., 1.]])')); assert(source.includes('\ns = 5\n') && d.shift === '5'); assert(source.includes('shifted = torch.zeros_like(img)'));
});
test('order: the picture and the shifted picture hold the shirt, the wall and the zeros', t => {
  const f = fixture(t, NAME, {width: 713}), kind = (id, r, c) => { const cls = f.$(`[data-mark="${id}-${r}-${c}"]`).classList; return cls.contains('eo-zero') ? 0 : cls.contains('eo-shirt') ? 1 : 0.2; }; f.load(); f.open(); for (const s of [0, 3, 5, 8]) { drag(f, s); for (let r = 0; r < 9; r++) for (let c = 0; c < 16; c++) { assert.equal(kind('top', r, c), shirt(r, c)); assert.equal(kind('low', r, c), moved(s)(r, c)); } }
});
test('order: both maps are the Sobel responses, computed from the pixels', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const s of [0, 2, 5, 8]) { drag(f, s); for (let r = 0; r < 7; r++) for (let c = 0; c < 14; c++) { close(value(f, 'high', r, c), sobel(shirt, r, c), 1e-3); close(value(f, 'both', r, c), sobel(moved(s), r, c), 1e-3); } }
});
test('order: the two ways agree at every place outside the filled strip, for every shift', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let s = 0; s <= 8; s++) { drag(f, s); let differ = 0; for (let r = 0; r < 7; r++) for (let c = 0; c < 14; c++) { const a = sobel(moved(s), r, c), b = c < s ? 0 : sobel(shirt, r, c - s); if (c >= s) close(a, b, 1e-12); else if (Math.abs(a - b) > 1e-9) differ++; } assert.equal(Number(f.root.dataset.differ), differ); assert(s === 0 ? differ === 0 : differ > 0);
    const box = id => { const n = f.$(`[data-mark="${id}"]`); return n && ['x', 'width'].map(k => Number(n.getAttribute(k))); }, equal = box('equal'); close(equal[0], 461 + (s + 1) * 15, 0.01); close(equal[0] + equal[1], 461 + 15 * 15, 0.01); if (s) { const strip = box('strip'); assert(strip[0] + strip[1] <= equal[0] + 1e-6); } }
});
test('order: both shifts on the screen are the chosen one', t => { const f = fixture(t, NAME), text = name => f.$(`[data-drawing] [data-value="${name}"]`).textContent; f.load(); f.open(); for (const s of [1, 5, 7]) { drag(f, s); assert.equal(text('shift-picture'), `shift ${s}`); assert.equal(text('shift-map'), `shift ${s}`); } });
test('order: the dropping map lands where the first one stands', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let last = null; for (let s = scene.beats[3]; s < scene.beats[4]; s += 0.05) { f.seek(s); const copy = f.$('[data-mark="copy"]'); if (copy) last = [Number(copy.getAttribute('x')), Number(copy.getAttribute('y'))]; } close(last[0], 461 + 5 * 15, 2); close(last[1], 211, 5); f.seek(end(3)); assert(f.$('[data-mark="agree"]')); f.seek(end(2)); assert(!f.$('[data-mark="agree"]'));
});
test('order: a dense layer has no such property', t => {
  // Its weights belong to places, so shifting the input is no shift of the output.
  const w = (i, j) => Math.sin(1 + 3 * i + 7 * j), row = Array.from({length: 16}, (_, c) => shirt(4, c)), out = x => Array.from({length: 16}, (_, i) => x.reduce((sum, v, j) => sum + w(i, j) * v, 0)), a = out(row.map((_, c) => c < 5 ? 0 : row[c - 5])), b = out(row); assert(Array.from({length: 11}, (_, i) => Math.abs(a[i + 5] - b[i])).some(v => v > 0.1)); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^In general no\./);
});
