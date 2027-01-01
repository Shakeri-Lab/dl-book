#!/usr/bin/env node
// Test-only checks for the Chapter 16 power-law scene. Nothing here ships. The shares are found
// again by multiplying factors of ten, and the curve is read back from its pixels.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'slow-slope', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /at 1,000 times 59%/, anchors: ['slow-slope-playback-help'], wide: [713, 322], narrow: [330, 340]});
registerDialTests(NAME, {probe: 2.5, read: f => f.root.dataset.exponent});

const TEN = 1 / 10 ** 0.076, share = e => TEN ** e, pc = v => `${Math.round(100 * v)}%`;
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, attr = (node, names) => names.map(n => Number(node.getAttribute(n))), drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`);
const points = f => mark(f, 'curve').getAttribute('d').slice(1).split('L').map(p => p.split(' ').map(Number));

test('slope: the exponent is the chapter\'s', t => { assert(chapterSource(NAME).includes('\\alpha_N\\approx0.076')); assert.equal(fixture(t, NAME).root.dataset.exponent, '0.076'); });
test('slope: on ordinary axes the curve has the right share at every size', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(1)); for (const [x, y] of points(f)) { const r = 1 + (x - 66) / 628 * 999, v = 0.42 + (262 - y) / 222 * 0.58; close(v, share(Math.log10(r)), 1e-3); } });
test('slope: on stretched axes the same curve is straight, and its slope is the exponent', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const [index, reach] of [[2, 3], [5, 4]]) { f.seek(end(index)); const all = points(f), [a, b] = [all[0], all.at(-1)], rise = (a[1] - b[1]) / 222 * Math.log10(1 / 0.42), run = (b[0] - a[0]) / 628 * reach; close(rise / run, -0.076, 1e-4); all.forEach(([x, y]) => close(y, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]), 0.02)); } });
test('slope: the point lies on the curve and prints its share, for every size that can be chosen', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let e = 0; e <= 4.001; e += 0.4) { drag(f, Number(e.toFixed(1))); assert.equal(print(f, 'share'), pc(share(e))); const [x, y] = attr(mark(f, 'point'), ['cx', 'cy']); close((x - 66) / 628 * 4, e, 1e-3); close(10 ** ((262 - y) / 222 * Math.log10(1 / 0.42) + Math.log10(0.42)), share(e), 1e-3); } });
test('slope: the stairs are equally wide and equally high, one for every factor of ten', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(3)); const sizes = [1, 2, 3].map(k => { const [x, y, h, v] = mark(f, `stair-${k}`).getAttribute('d').match(/[\d.]+/g).map(Number); return [h - x, v - y]; }); sizes.forEach(([w, h]) => { close(w, 628 / 3, 0.01); close(h, sizes[0][1], 0.01); }); assert.equal(print(f, 'cut-1'), `−${pc(1 - TEN)}`); let last = 0; for (let s = scene.beats[3]; s < scene.beats[4]; s += 0.05) { f.seek(s); const n = f.root.querySelectorAll('[data-drawing] .ss-stair').length; assert(n >= last && n <= last + 1); last = n; } assert.equal(last, 3); });
test('slope: half of the loss is reached where the curve meets the red line', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); let e = 0; while (share(e) > 0.5) e += 1e-5; close(Number(f.root.dataset.exponent), e, 1e-3); close(10 ** e / 9100, 1, 0.01); close(Number(mark(f, 'point').getAttribute('cy')), Number(mark(f, 'half').getAttribute('y1')), 0.01); });
test('slope: the stretching moves the points without leaving the picture', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let s = scene.beats[2]; s < scene.beats[5]; s += 0.1) { f.seek(s); for (const [x, y] of points(f)) assert(x > 65.9 && x < 694.1 && y > 39.9 && y < 262.1); } });
test('slope: the question does not show the curve', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(0)); assert.equal(mark(f, 'curve'), null); assert.equal(print(f, 'share'), '84%'); });
test('slope: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent; assert.deepEqual([share(1), share(2), share(3)].map(pc), ['84%', '70%', '59%']); close(Math.log10(2) / 0.095, Math.log10(1500), 0.02); for (const said of ['has 84% of the loss', '100 times the size 70%', 'about 9,100 times larger', 'adds 9 times the first size']) assert(text.includes(said), said); });
test('slope: the check answer', t => { close(2 ** 20, 1e6, 5e4); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /1 ÷ 0\.05 = 20, which is about one million/); });
