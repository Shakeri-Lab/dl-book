#!/usr/bin/env node
// Test-only checks for the Appendix C roofline scene. Nothing here ships. The speed is found
// again from the time that memory and chip need for one and the same piece of work.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'two-roofs', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /2 × 8 = 16 trillion operations a second/, anchors: ['two-roofs-playback-help'], wide: [713, 324], narrow: [330, 414]});
registerDialTests(NAME, {probe: 2.2, read: f => f.root.dataset.exponent});

// A million bytes, used `reuse` times each: both parts work at the same time, and the slower one sets the time.
const run = (reuse, peak = 100e12, width = 2e12) => { const bytes = 1e6, work = bytes * reuse, carry = bytes / width, compute = work / peak, time = Math.max(carry, compute); return {speed: work / time / 1e12, memory: carry / time, chip: compute / time}; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, attr = (node, names) => names.map(n => Number(node.getAttribute(n))), short = v => String(Number(v.toPrecision(2))), drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); };

test('roofs: the machine and the program are the appendix\'s', t => { const d = fixture(t, NAME).root.dataset, source = chapterSource(NAME); assert(source.includes('peak_tflops = 100.0') && source.includes('bandwidth_tbps = 2.0') && source.includes('"reuse growing": 8.0')); assert.deepEqual([d.peak, d.bandwidth, d.reuse], ['100', '2', '8']); });
test('roofs: speed and both bars follow from the time of the slower part', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const look = want => { assert.equal(print(f, 'speed'), short(want.speed)); assert.equal(print(f, 'busy-memory'), `${Math.round(100 * want.memory)}%`); assert.equal(print(f, 'busy-chip'), `${Math.round(100 * want.chip)}%`); for (const id of ['memory', 'chip']) close(Number(f.$(`[data-drawing] [data-mark="bar-${id}"]`).getAttribute('width')), 312 * want[id], 0.05); };
  for (const [index, reuse] of [[2, 8], [3, 50], [4, 200], [5, 200]]) { f.seek(end(index)); close(Number(f.root.dataset.reuse), reuse, 1e-6); look(run(reuse)); } for (const e of [-0.6, 0, 0.9, 1.7, 2.2, 3]) { drag(f, e); look(run(10 ** e)); }
});
test('roofs: the point never leaves the lower roof, in the coordinates of the axes', t => {
  const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); const X = px => 10 ** ((px - 404) / 296 * 4 - 1), Y = py => 10 ** ((268 - py) / 234 * 3.35 - 1); for (let s = scene.beats[2] + 1.1; s < scene.duration; s += 0.25) { f.seek(s); const [px, py] = attr(f.$('[data-drawing] [data-mark="point"]'), ['cx', 'cy']); close(Y(py) / run(X(px)).speed, 1, 2e-3); }
  const ends = id => f.$(`[data-drawing] [data-mark="${id}"]`).getAttribute('d').slice(1).split('L').map(p => p.split(' ').map(Number)), [a, ridge] = ends('slope'), [start, far] = ends('flat'); assert.deepEqual(ridge, start); close(X(ridge[0]), 50, 0.1); close(Y(ridge[1]), 100, 0.2); close(Y(a[1]) / X(a[0]), 2, 5e-3); close(Y(far[1]), 100, 0.2);
});
test('roofs: the point climbs while the memory is the limit and then runs flat', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let last = null; for (let s = scene.beats[3]; s < scene.beats[5]; s += 0.1) { f.seek(s); const now = attr(f.$('[data-drawing] [data-mark="point"]'), ['cx', 'cy']); if (last) { assert(now[0] >= last[0] - 1e-9); if (s > scene.beats[4] + 0.1) close(now[1], last[1], 1e-6); else assert(now[1] <= last[1] + 1e-9); } last = now; } });
test('roofs: the belt is packed when the memory is the limit and thins out when it waits', t => { const f = fixture(t, NAME, {width: 713}), bytes = () => f.root.querySelectorAll('[data-drawing] .tr-byte').length; f.load(); f.open(); drag(f, 0.9); const full = bytes(); drag(f, 1.6); assert.equal(bytes(), full); drag(f, 2.3); const some = bytes(); drag(f, 3); assert(full > some && some >= bytes() && bytes() >= 1, `${full} ${some} ${bytes()}`); });
test('roofs: the question shows neither roofs nor bars', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(0)); for (const id of ['speed', 'busy-chip']) assert.equal(print(f, id), undefined); assert.equal(f.$('[data-drawing] [data-mark="slope"]'), null); });
test('roofs: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent; assert.deepEqual([run(8).speed, run(8).chip, run(200).memory, run(200).speed].map(v => Number(v.toFixed(6))), [16, 0.16, 0.25, 100]); for (const said of ['2 × 8 = 16 trillion', 'only to 16%', 'up to 50 operations per byte', 'only to 25%']) assert(text.includes(said), said); });
test('roofs: the check answer', t => { close(run(10).speed, 20, 1e-9); close(run(10, 200e12).speed, 20, 1e-9); close(run(10, 100e12, 4e12).speed, 40, 1e-9); close(run(20).speed, 40, 1e-9); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^No\. It runs at 2 × 10 = 20 trillion operations a second/); });
