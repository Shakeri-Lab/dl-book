#!/usr/bin/env node
// Test-only checks for the Chapter 4 scene on weight decay. Nothing here ships. The resting points are
// found again by running the chapter's update until it stops.
const assert = require('node:assert/strict');
const test = require('node:test');
const {entry, chapterSource, close, fixture} = require('./html-tests/excerpt-harness.cjs');
const {registerSceneSuite, registerDialTests} = require('./html-tests/scene-suite.cjs');

const NAME = 'gentle-pull', scene = entry(NAME);
registerSceneSuite(NAME, {witness: /Weight 1 keeps 83% of its value and weight 2 only 20%\./, anchors: ['gentle-pull-playback-help'], wide: [713, 326], narrow: [330, 406]});
registerDialTests(NAME, {probe: 0.65, read: f => f.root.dataset.decay});

// The loss itself, and its slope from small differences.
const loss = (a, b) => (a - 1.5) ** 2 + 0.05 * (b - 1.5) ** 2, slope = (a, b) => { const e = 1e-5; return [(loss(a + e, b) - loss(a - e, b)) / (2 * e), (loss(a, b + e) - loss(a, b - e)) / (2 * e)]; };
const train = (decay, steps, rate = 0.2) => { let w = [1.5, 1.5]; for (let t = 0; t < steps; t++) { const g = slope(...w); w = w.map((v, i) => (1 - rate * decay) * v - rate * g[i]); } return w; };
const end = index => (scene.beats[index + 1] ?? scene.duration) - 0.01, print = (f, id) => f.$(`[data-drawing] [data-value="${id}"]`)?.textContent, attr = (node, names) => names.map(n => Number(node.getAttribute(n))), drag = (f, value) => { const input = f.$('[data-dial] input'); input.value = String(value); input.dispatchEvent(new f.w.Event('input', {bubbles: true})); }, mark = (f, id) => f.$(`[data-drawing] [data-mark="${id}"]`), pc = v => `${Math.round(100 * v)}%`, place = f => { const [x, y] = attr(mark(f, 'point'), ['cx', 'cy']); return [(x - 34) / 272 * 2.75 - 0.3, (296 - y) / 272 * 2.75 - 0.3]; };

test('decay: the chapter\'s update', () => { const source = chapterSource(NAME); assert(source.includes('(1-\\eta\\lambda)\\vect{w} - \\eta\\nabla\\loss.')); });
test('decay: training comes to rest where the scene says, for every decay', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const decay of [0, 0.15, 0.25, 0.4, 0.75, 1]) { drag(f, decay); const w = train(decay, 3000); close(Number(f.root.dataset.one), w[0], 2e-5); close(Number(f.root.dataset.other), w[1], 2e-5); assert.equal(print(f, 'kept-1'), pc(w[0] / 1.5)); assert.equal(print(f, 'kept-2'), pc(w[1] / 1.5)); const [a, b] = place(f); close(a, w[0], 1e-3); close(b, w[1], 1e-3); } });
test('decay: the path on the map follows the update step by step', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(scene.beats[3] + 0.72 * (scene.beats[4] - scene.beats[3])); const pts = mark(f, 'trail').getAttribute('d').slice(1).split('L').map(p => p.split(' ').map(Number)); assert(pts.length > 40); pts.slice(0, -1).forEach(([x, y], k) => { if (k % 9) return; const w = train(0.4, k); close((x - 34) / 272 * 2.75 - 0.3, w[0], 1e-3); close((296 - y) / 272 * 2.75 - 0.3, w[1], 1e-3); }); });
test('decay: after the last step of the path the point has arrived', () => { const w = train(0.4, 80), rest = train(0.4, 3000); close(w[0], rest[0], 1e-3); close(w[1], rest[1], 1e-3); });
test('decay: at rest the two pulls are equal and opposite', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); for (const decay of [0.3, 0.4, 0.8]) { drag(f, decay); const w = [Number(f.root.dataset.one), Number(f.root.dataset.other)], g = slope(...w); w.forEach((v, i) => close(decay * v, -g[i], 1e-4)); } });
test('decay: the needed weight always keeps more, and both keep less as the decay grows', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); let last = [2, 2]; for (let k = 1; k <= 20; k++) { drag(f, k / 20); const now = [Number(f.root.dataset.one), Number(f.root.dataset.other)]; assert(now[0] > now[1]); assert(now[0] < last[0] && now[1] < last[1]); last = now; } });
test('decay: what one step on the map costs', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(1)); assert.equal(print(f, 'rise-1'), `adds ${loss(2.3, 1.5).toFixed(2)} to the loss`); assert.equal(print(f, 'rise-2'), `adds ${loss(1.5, 2.3).toFixed(2)} to the loss`); });
test('decay: the bars are as long as the shares', t => { const f = fixture(t, NAME, {width: 713}); f.load(); f.open(); f.seek(end(4)); const w = train(1, 3000); [1, 2].forEach(i => close(Number(mark(f, `bar-${i}`).getAttribute('width')) / 306, w[i - 1] / 1.5, 1e-3)); });
test('decay: numbers in the text', t => { const text = fixture(t, NAME).$('.mechanism-transcript').textContent; assert.deepEqual([...train(0.4, 3000), ...train(1, 3000)].map(v => pc(v / 1.5)), ['83%', '20%', '67%', '9%']); for (const said of ['adds 0.64 to the loss', 'adds only 0.03', 'still keeps 67%', 'down to 9%']) assert(text.includes(said), said); });
test('decay: the check answer', t => { let w = 1; for (let k = 0; k < 2000; k++) w = (1 - 0.05 * 1) * w - 0.05 * 3 * (w - 1); close(w, 0.75, 1e-6); assert.match(fixture(t, NAME).$('.mechanism-check p').textContent, /^3 \/ \(3 \+ 1\), which is 75%/); });
