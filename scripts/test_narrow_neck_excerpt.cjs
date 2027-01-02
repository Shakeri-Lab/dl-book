#!/usr/bin/env node
// Test-only checks for the Chapter 9 bottleneck scene. Nothing here ships. The weights are counted
// again one filter at a time.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'narrow-neck', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /25 × 256 × 128 = 819,200 weights/, anchors: ['narrow-neck-playback-help'], wide: [713, 326], narrow: [330, 404]});
registerDialTests(NAME, {probe: 96, read: f => f.root.dataset.neck});

// One filter has a window for every map that it reads.
const filters = (into, out, side) => { let sum = 0; for (let o = 0; o < out; o++) for (let i = 0; i < into; i++) sum += side * side; return sum; }, DIRECT = filters(256, 128, 5), way = n => [filters(256, n, 1), filters(n, 128, 5)], big = n => n.toLocaleString('en-US');
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, attr = (node, names) => names.map(n => Number(node.getAttribute(n))), drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`);

test('neck: the chapter\'s own counts', () => { const source = chapterSource(NAME); assert(source.includes('$5^2 \\times 256 \\times 128 \\approx 819$k') && source.includes('\\approx 111$k, an 86% reduction in weights')); assert.equal(Math.round(DIRECT / 1000), 819); assert.equal(Math.round((way(32)[0] + way(32)[1]) / 1000), 111); });
test('neck: all counts for every width that can be chosen', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (let n = 4; n <= 256; n += 28) { drag(f, n); const [a, b] = way(n); assert.equal(Number(f.root.dataset.first), a); assert.equal(Number(f.root.dataset.second), b); assert.equal(print(f, 'direct'), `${big(DIRECT)} weights`); assert.equal(print(f, 'neck'), `${big(a + b)} weights`); const part = 100 * (1 - (a + b) / DIRECT); assert.equal(print(f, 'saved'), `${Math.abs(part).toFixed(1)}% ${part >= 0 ? 'less' : 'more'}`); } });
test('neck: the bars stand on one scale', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const n of [32, 128, 256]) { drag(f, n); const [a, b] = way(n), [w0, w1, w2] = ['direct', 'first', 'second'].map(id => Number(mark(f, `bar-${id}`).getAttribute('width'))); close(w1 / w0, a / DIRECT, 1e-3); close(w2 / w0, b / DIRECT, 1e-3); const [x1] = attr(mark(f, 'bar-first'), ['x']), [x2] = attr(mark(f, 'bar-second'), ['x']); close(x2 - x1, w1, 0.01); assert(x2 + w2 <= 700.01); } });
test('neck: the stacks are as tall as their maps', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const n of [8, 32, 200]) { drag(f, n); const tall = id => Number(mark(f, id).getAttribute('height')); close(tall('neck') / tall('in-1'), n / 256, 0.02); close(tall('out-1') / tall('in-1'), 0.5, 1e-6); } });
test('neck: the saving ends where the notes say', () => { const costs = n => way(n)[0] + way(n)[1]; assert(costs(237) < DIRECT); assert(costs(238) > DIRECT); });
test('neck: the second way is built piece by piece', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(1)); assert.equal(mark(f, 'neck'), null); f.seek(end(2)); assert.equal(print(f, 'neck'), '8,192 weights'); f.seek(end(3)); assert.equal(print(f, 'neck'), '110,592 weights'); assert.equal(print(f, 'saved'), undefined); f.seek(end(4)); assert.equal(print(f, 'saved'), '86.5% less'); });
test('neck: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent; assert.deepEqual([...way(32), way(32)[0] + way(32)[1]].map(big), ['8,192', '102,400', '110,592']); for (const said of ['256 × 32 = 8,192', '25 × 32 × 128 = 102,400', '110,592 weights, 86.5% less']) assert(text.includes(said), said); });
test('neck: the check answer', t => { const a = filters(64, 64, 3), b = filters(64, 16, 1) + filters(16, 64, 3); assert.deepEqual([a, b], [36864, 10240]); assert.equal(Math.round(100 * (1 - b / a)), 72); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /36,864.*10,240, which is 72% less/); });
